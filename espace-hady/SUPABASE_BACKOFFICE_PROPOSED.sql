-- ============================================================================
-- ESPACE HADY / CABINET HC — SOCLE BACK-OFFICE (PROPOSITION)
-- ============================================================================
-- PROPOSITION UNIQUEMENT — NE PAS EXÉCUTER AVANT REVUE ET APPROBATION.
-- Ce fichier est volontairement hors de supabase/migrations, comme les autres
-- scripts du dossier.
--
-- Objet : ajouter les tables et colonnes nécessaires au back-office :
--   * paramètres de boutique (contact, livraison, réseaux, notes) ;
--   * clients ;
--   * commandes et lignes de commande ;
--   * numérotation des commandes, recalcul des totaux, mouvement de stock.
--
-- Modèle retenu : AGENCE MONO-ADMINISTRATEUR.
--   Les policies RLS de ce script autorisent uniquement les utilisateurs
--   authentifiés (le compte admin de l'agence). Elles sont volontairement
--   simples et devront être remplacées par le modèle
--   private.hc_has_boutique_permission lors de l'application de
--   SECURITY_MIGRATION_PROPOSED.sql.
--
-- Prérequis vérifiés par le précontrôle :
--   * public.boutiques, public.produits, public.categories existent ;
--   * leurs clés primaires sont de type uuid ;
--   * public.produits possède bien les colonnes prix, prix_promotionnel,
--     stock, nom et boutique_id (utilisées par la fonction creer_commande).
--
-- Le script est idempotent (IF NOT EXISTS / DROP POLICY IF EXISTS) : il peut
-- être relancé sans casser l'existant. Aucune donnée métier n'est supprimée.
-- ============================================================================

BEGIN;

-- ---------------------------------------------------------------------------
-- 0. PRÉCONTRÔLE
-- ---------------------------------------------------------------------------
DO $preflight$
DECLARE
  v_manquant text;
BEGIN
  IF current_user <> 'postgres' THEN
    RAISE EXCEPTION 'Précontrôle : exécuter le script comme rôle postgres.';
  END IF;

  SELECT string_agg(t, ', ')
    INTO v_manquant
  FROM unnest(ARRAY['public.boutiques', 'public.produits', 'public.categories']) AS t
  WHERE to_regclass(t) IS NULL;

  IF v_manquant IS NOT NULL THEN
    RAISE EXCEPTION 'Précontrôle : table(s) absente(s) : %.', v_manquant;
  END IF;

  IF (SELECT data_type
        FROM information_schema.columns
       WHERE table_schema = 'public'
         AND table_name = 'boutiques'
         AND column_name = 'id') <> 'uuid' THEN
    RAISE EXCEPTION 'Précontrôle : public.boutiques.id doit être de type uuid.';
  END IF;

  IF (SELECT data_type
        FROM information_schema.columns
       WHERE table_schema = 'public'
         AND table_name = 'produits'
         AND column_name = 'id') <> 'uuid' THEN
    RAISE EXCEPTION 'Précontrôle : public.produits.id doit être de type uuid.';
  END IF;

  IF NOT EXISTS (
    SELECT 1
      FROM information_schema.columns
     WHERE table_schema = 'public'
       AND table_name = 'produits'
       AND column_name = 'boutique_id'
  ) THEN
    RAISE EXCEPTION 'Précontrôle : public.produits.boutique_id est absente.';
  END IF;

  SELECT string_agg(colonne, ', ')
    INTO v_manquant
  FROM unnest(ARRAY['nom', 'prix', 'prix_promotionnel', 'stock']) AS colonne
  WHERE NOT EXISTS (
    SELECT 1
      FROM information_schema.columns
     WHERE table_schema = 'public'
       AND table_name = 'produits'
       AND column_name = colonne
  );

  IF v_manquant IS NOT NULL THEN
    RAISE EXCEPTION 'Précontrôle : colonne(s) absente(s) dans public.produits : %.', v_manquant;
  END IF;
END
$preflight$;

-- ---------------------------------------------------------------------------
-- 1. PARAMÈTRES DE BOUTIQUE
-- ---------------------------------------------------------------------------
ALTER TABLE public.boutiques
  ADD COLUMN IF NOT EXISTS description      text,
  ADD COLUMN IF NOT EXISTS telephone        text,
  ADD COLUMN IF NOT EXISTS whatsapp         text,
  ADD COLUMN IF NOT EXISTS email            text,
  ADD COLUMN IF NOT EXISTS adresse          text,
  ADD COLUMN IF NOT EXISTS ville            text,
  ADD COLUMN IF NOT EXISTS pays             text,
  ADD COLUMN IF NOT EXISTS logo_url         text,
  ADD COLUMN IF NOT EXISTS livraison_frais  numeric(12, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS livraison_texte  text,
  ADD COLUMN IF NOT EXISTS instagram        text,
  ADD COLUMN IF NOT EXISTS tiktok           text,
  ADD COLUMN IF NOT EXISTS facebook         text,
  ADD COLUMN IF NOT EXISTS notes_internes   text,
  ADD COLUMN IF NOT EXISTS updated_at       timestamptz NOT NULL DEFAULT now();

DO $contraintes$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
     WHERE conname = 'boutiques_livraison_frais_check'
       AND conrelid = 'public.boutiques'::regclass
  ) THEN
    ALTER TABLE public.boutiques
      ADD CONSTRAINT boutiques_livraison_frais_check
      CHECK (livraison_frais >= 0);
  END IF;
END
$contraintes$;

-- ---------------------------------------------------------------------------
-- 2. CLIENTS
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.clients (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  boutique_id uuid NOT NULL REFERENCES public.boutiques(id) ON DELETE CASCADE,
  nom         text NOT NULL CHECK (length(btrim(nom)) > 0),
  telephone   text,
  email       text,
  adresse     text,
  note        text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- Un même numéro ne peut pas être enregistré deux fois pour une boutique.
-- L'index est partiel pour autoriser plusieurs clients sans téléphone.
CREATE UNIQUE INDEX IF NOT EXISTS clients_boutique_telephone_key
  ON public.clients (boutique_id, btrim(telephone))
  WHERE telephone IS NOT NULL AND length(btrim(telephone)) > 0;

CREATE INDEX IF NOT EXISTS clients_boutique_created_idx
  ON public.clients (boutique_id, created_at DESC);

-- ---------------------------------------------------------------------------
-- 3. COMMANDES
-- ---------------------------------------------------------------------------
CREATE SEQUENCE IF NOT EXISTS public.commande_numero_seq;

CREATE TABLE IF NOT EXISTS public.commandes (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  boutique_id       uuid NOT NULL REFERENCES public.boutiques(id) ON DELETE CASCADE,
  client_id         uuid REFERENCES public.clients(id) ON DELETE SET NULL,
  numero            text NOT NULL,
  statut            text NOT NULL DEFAULT 'en_attente'
                    CHECK (statut IN ('en_attente', 'confirmee', 'preparee', 'expediee', 'livree', 'annulee')),
  paiement_statut   text NOT NULL DEFAULT 'impaye'
                    CHECK (paiement_statut IN ('impaye', 'partiel', 'paye', 'rembourse')),
  paiement_methode  text
                    CHECK (paiement_methode IS NULL OR paiement_methode IN
                           ('especes_livraison', 'mobile_money', 'virement', 'autre')),
  sous_total        numeric(12, 2) NOT NULL DEFAULT 0 CHECK (sous_total >= 0),
  livraison         numeric(12, 2) NOT NULL DEFAULT 0 CHECK (livraison >= 0),
  remise            numeric(12, 2) NOT NULL DEFAULT 0 CHECK (remise >= 0),
  total             numeric(12, 2) NOT NULL DEFAULT 0 CHECK (total >= 0),
  note              text,
  -- Drapeau interne : vrai si le stock a déjà été décrémenté pour cette
  -- commande. Il permet de restaurer le stock à l'annulation sans jamais
  -- toucher aux commandes saisies hors de creer_commande().
  stock_decremente  boolean NOT NULL DEFAULT false,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT commandes_numero_key UNIQUE (numero)
);

CREATE INDEX IF NOT EXISTS commandes_boutique_created_idx
  ON public.commandes (boutique_id, created_at DESC);

CREATE INDEX IF NOT EXISTS commandes_boutique_statut_idx
  ON public.commandes (boutique_id, statut);

CREATE INDEX IF NOT EXISTS commandes_client_idx
  ON public.commandes (client_id);

-- ---------------------------------------------------------------------------
-- 4. LIGNES DE COMMANDE
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.commande_lignes (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  commande_id    uuid NOT NULL REFERENCES public.commandes(id) ON DELETE CASCADE,
  produit_id     uuid REFERENCES public.produits(id) ON DELETE SET NULL,
  -- Instantané du nom au moment de la vente : la ligne reste lisible même si
  -- le produit est renommé ou supprimé plus tard.
  nom_produit    text NOT NULL,
  prix_unitaire  numeric(12, 2) NOT NULL CHECK (prix_unitaire >= 0),
  quantite       integer NOT NULL CHECK (quantite > 0),
  total_ligne    numeric(12, 2) GENERATED ALWAYS AS (prix_unitaire * quantite) STORED,
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS commande_lignes_commande_idx
  ON public.commande_lignes (commande_id);

CREATE INDEX IF NOT EXISTS commande_lignes_produit_idx
  ON public.commande_lignes (produit_id);

-- ---------------------------------------------------------------------------
-- 5. TRIGGERS
-- ---------------------------------------------------------------------------

-- 5.1 Numérotation : CMD-2026-0001 (séquence globale, donc jamais de collision
--     entre boutiques).
CREATE OR REPLACE FUNCTION public.hc_commande_numero()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  IF NEW.numero IS NULL OR length(btrim(NEW.numero)) = 0 THEN
    NEW.numero := 'CMD-' || to_char(now(), 'YYYY') || '-' ||
                  lpad(nextval('public.commande_numero_seq')::text, 4, '0');
  END IF;
  RETURN NEW;
END
$function$;

DROP TRIGGER IF EXISTS trg_commandes_numero ON public.commandes;
CREATE TRIGGER trg_commandes_numero
  BEFORE INSERT ON public.commandes
  FOR EACH ROW
  EXECUTE FUNCTION public.hc_commande_numero();

-- 5.2 Totaux : le total est toujours dérivé (sous_total - remise + livraison).
CREATE OR REPLACE FUNCTION public.hc_commande_totaux()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  NEW.total := GREATEST(
    COALESCE(NEW.sous_total, 0) - COALESCE(NEW.remise, 0) + COALESCE(NEW.livraison, 0),
    0
  );
  NEW.updated_at := now();
  RETURN NEW;
END
$function$;

DROP TRIGGER IF EXISTS trg_commandes_totaux ON public.commandes;
CREATE TRIGGER trg_commandes_totaux
  BEFORE INSERT OR UPDATE ON public.commandes
  FOR EACH ROW
  EXECUTE FUNCTION public.hc_commande_totaux();

-- 5.3 Recalcul du sous-total depuis les lignes.
CREATE OR REPLACE FUNCTION public.hc_recalculer_sous_total(p_commande_id uuid)
RETURNS void
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  UPDATE public.commandes c
     SET sous_total = COALESCE((
           SELECT sum(l.total_ligne)
             FROM public.commande_lignes l
            WHERE l.commande_id = p_commande_id
         ), 0)
   WHERE c.id = p_commande_id;
END
$function$;

CREATE OR REPLACE FUNCTION public.hc_lignes_totaux()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  IF TG_OP = 'UPDATE' AND OLD.commande_id IS DISTINCT FROM NEW.commande_id THEN
    PERFORM public.hc_recalculer_sous_total(OLD.commande_id);
    PERFORM public.hc_recalculer_sous_total(NEW.commande_id);
  ELSIF TG_OP = 'DELETE' THEN
    PERFORM public.hc_recalculer_sous_total(OLD.commande_id);
  ELSE
    PERFORM public.hc_recalculer_sous_total(NEW.commande_id);
  END IF;
  RETURN NULL;
END
$function$;

DROP TRIGGER IF EXISTS trg_commande_lignes_totaux ON public.commande_lignes;
CREATE TRIGGER trg_commande_lignes_totaux
  AFTER INSERT OR UPDATE OR DELETE ON public.commande_lignes
  FOR EACH ROW
  EXECUTE FUNCTION public.hc_lignes_totaux();

-- 5.4 Cohérence client / boutique.
CREATE OR REPLACE FUNCTION public.hc_commande_client_boutique()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  IF NEW.client_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.clients c
     WHERE c.id = NEW.client_id
       AND c.boutique_id = NEW.boutique_id
  ) THEN
    RAISE EXCEPTION 'Le client sélectionné n''appartient pas à cette boutique.';
  END IF;
  RETURN NEW;
END
$function$;

DROP TRIGGER IF EXISTS trg_commandes_client_boutique ON public.commandes;
CREATE TRIGGER trg_commandes_client_boutique
  BEFORE INSERT OR UPDATE OF client_id, boutique_id ON public.commandes
  FOR EACH ROW
  EXECUTE FUNCTION public.hc_commande_client_boutique();

-- 5.5 Mouvement de stock à l'annulation / réactivation.
--     Le stock n'est touché que si la commande a été créée par
--     public.creer_commande() (stock_decremente = true).
CREATE OR REPLACE FUNCTION public.hc_commande_stock()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
DECLARE
  r record;
BEGIN
  IF TG_OP <> 'UPDATE' OR OLD.statut IS NOT DISTINCT FROM NEW.statut THEN
    RETURN NEW;
  END IF;

  IF NEW.statut = 'annulee' AND OLD.statut <> 'annulee' AND NEW.stock_decremente THEN
    FOR r IN
      SELECT produit_id, quantite
        FROM public.commande_lignes
       WHERE commande_id = NEW.id AND produit_id IS NOT NULL
    LOOP
      UPDATE public.produits
         SET stock = stock + r.quantite
       WHERE id = r.produit_id;
    END LOOP;
    NEW.stock_decremente := false;

  ELSIF OLD.statut = 'annulee' AND NEW.statut <> 'annulee' AND NOT NEW.stock_decremente THEN
    FOR r IN
      SELECT produit_id, quantite
        FROM public.commande_lignes
       WHERE commande_id = NEW.id AND produit_id IS NOT NULL
    LOOP
      UPDATE public.produits
         SET stock = GREATEST(stock - r.quantite, 0)
       WHERE id = r.produit_id;
    END LOOP;
    NEW.stock_decremente := true;
  END IF;

  RETURN NEW;
END
$function$;

DROP TRIGGER IF EXISTS trg_commandes_stock ON public.commandes;
CREATE TRIGGER trg_commandes_stock
  BEFORE UPDATE OF statut ON public.commandes
  FOR EACH ROW
  EXECUTE FUNCTION public.hc_commande_stock();

-- 5.6 updated_at pour les clients.
CREATE OR REPLACE FUNCTION public.hc_toucher_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END
$function$;

DROP TRIGGER IF EXISTS trg_clients_updated_at ON public.clients;
CREATE TRIGGER trg_clients_updated_at
  BEFORE UPDATE ON public.clients
  FOR EACH ROW
  EXECUTE FUNCTION public.hc_toucher_updated_at();

DROP TRIGGER IF EXISTS trg_boutiques_updated_at ON public.boutiques;
CREATE TRIGGER trg_boutiques_updated_at
  BEFORE UPDATE ON public.boutiques
  FOR EACH ROW
  EXECUTE FUNCTION public.hc_toucher_updated_at();

-- ---------------------------------------------------------------------------
-- 6. CRÉATION ATOMIQUE D'UNE COMMANDE
-- ---------------------------------------------------------------------------
-- Une seule transaction : création de l'en-tête, des lignes, décrément du
-- stock et calcul des totaux. En cas d'erreur, tout est annulé.
--
-- p_lignes = [{"produit_id": "<uuid>", "quantite": 2, "prix_unitaire": 15000}]
--   prix_unitaire est optionnel : par défaut, prix promotionnel puis prix.
CREATE OR REPLACE FUNCTION public.creer_commande(
  p_boutique_id      uuid,
  p_client_id        uuid DEFAULT NULL,
  p_lignes           jsonb DEFAULT '[]'::jsonb,
  p_livraison        numeric DEFAULT 0,
  p_remise           numeric DEFAULT 0,
  p_paiement_methode text DEFAULT NULL,
  p_note             text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $function$
DECLARE
  v_commande_id uuid;
  v_ligne       jsonb;
  v_produit     public.produits%ROWTYPE;
  v_quantite    integer;
  v_prix        numeric(12, 2);
BEGIN
  IF p_boutique_id IS NULL THEN
    RAISE EXCEPTION 'Boutique obligatoire.';
  END IF;

  IF jsonb_typeof(p_lignes) <> 'array' OR jsonb_array_length(p_lignes) = 0 THEN
    RAISE EXCEPTION 'Ajoute au moins un produit à la commande.';
  END IF;

  IF p_client_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.clients
     WHERE id = p_client_id AND boutique_id = p_boutique_id
  ) THEN
    RAISE EXCEPTION 'Le client sélectionné n''appartient pas à cette boutique.';
  END IF;

  INSERT INTO public.commandes
    (boutique_id, client_id, livraison, remise, paiement_methode, note)
  VALUES
    (p_boutique_id, p_client_id, COALESCE(p_livraison, 0),
     COALESCE(p_remise, 0), p_paiement_methode, p_note)
  RETURNING id INTO v_commande_id;

  FOR v_ligne IN SELECT * FROM jsonb_array_elements(p_lignes)
  LOOP
    v_quantite := COALESCE((v_ligne ->> 'quantite')::integer, 0);
    IF v_quantite <= 0 THEN
      RAISE EXCEPTION 'Quantité invalide dans la commande.';
    END IF;

    SELECT *
      INTO v_produit
      FROM public.produits
     WHERE id = (v_ligne ->> 'produit_id')::uuid
       AND boutique_id = p_boutique_id
       FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Produit introuvable dans cette boutique.';
    END IF;

    v_prix := COALESCE(
      NULLIF(v_ligne ->> 'prix_unitaire', '')::numeric,
      v_produit.prix_promotionnel,
      v_produit.prix,
      0
    );

    IF COALESCE(v_produit.stock, 0) < v_quantite THEN
      RAISE EXCEPTION 'Stock insuffisant pour « % » (disponible : %).',
        v_produit.nom, COALESCE(v_produit.stock, 0);
    END IF;

    INSERT INTO public.commande_lignes
      (commande_id, produit_id, nom_produit, prix_unitaire, quantite)
    VALUES
      (v_commande_id, v_produit.id, v_produit.nom, v_prix, v_quantite);

    UPDATE public.produits
       SET stock = stock - v_quantite
     WHERE id = v_produit.id;
  END LOOP;

  UPDATE public.commandes
     SET stock_decremente = true
   WHERE id = v_commande_id;

  RETURN v_commande_id;
END
$function$;

REVOKE ALL ON FUNCTION public.creer_commande(uuid, uuid, jsonb, numeric, numeric, text, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.creer_commande(uuid, uuid, jsonb, numeric, numeric, text, text)
  TO authenticated;

-- ---------------------------------------------------------------------------
-- 7. SÉCURITÉ (RLS) — ÉTAPE ADMIN-ONLY
-- ---------------------------------------------------------------------------
ALTER TABLE public.clients          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commandes        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commande_lignes  ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS clients_admin_all         ON public.clients;
DROP POLICY IF EXISTS commandes_admin_all       ON public.commandes;
DROP POLICY IF EXISTS commande_lignes_admin_all ON public.commande_lignes;

CREATE POLICY clients_admin_all
  ON public.clients FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

CREATE POLICY commandes_admin_all
  ON public.commandes FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

CREATE POLICY commande_lignes_admin_all
  ON public.commande_lignes FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

REVOKE ALL ON TABLE public.clients, public.commandes, public.commande_lignes FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE
  ON TABLE public.clients, public.commandes, public.commande_lignes
  TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.commande_numero_seq TO authenticated;

-- Le schéma doit être rechargé par PostgREST après ces changements.
NOTIFY pgrst, 'reload schema';

COMMIT;

-- ============================================================================
-- CONTRÔLES POST-EXÉCUTION (à lancer séparément si besoin)
-- ============================================================================
-- 1) Colonnes ajoutées à boutiques
--    select column_name, data_type
--      from information_schema.columns
--     where table_schema = 'public' and table_name = 'boutiques'
--     order by ordinal_position;
--
-- 2) Tables créées
--    select table_name from information_schema.tables
--     where table_schema = 'public'
--       and table_name in ('clients', 'commandes', 'commande_lignes');
--
-- 3) Policies
--    select tablename, policyname, roles, cmd
--      from pg_policies
--     where schemaname = 'public'
--       and tablename in ('clients', 'commandes', 'commande_lignes');
--
-- 4) Test de bout en bout (dans une transaction annulée)
--    begin;
--    select public.creer_commande(
--      (select id from public.boutiques limit 1),
--      null,
--      (select jsonb_agg(jsonb_build_object(
--                'produit_id', id,
--                'quantite', 1))
--         from public.produits
--        where boutique_id = (select id from public.boutiques limit 1)
--          and stock > 0
--        limit 1),
--      0, 0, 'mobile_money', 'Commande de test'
--    );
--    select numero, statut, sous_total, total from public.commandes order by created_at desc limit 1;
--    rollback;
-- ============================================================================
