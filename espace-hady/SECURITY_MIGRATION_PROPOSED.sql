-- PROPOSITION UNIQUEMENT — NE PAS EXÉCUTER AVANT REVUE ET APPROBATION.
-- Espace HC : isolation boutiques et autorisations RLS.
-- Ce fichier est volontairement hors de supabase/migrations.
--
-- Hypothèses bloquantes vérifiées avant toute écriture :
--   * public.boutiques, public.produits et public.categories existent ;
--   * boutiques.id, produits.boutique_id et categories.boutique_id sont UUID ;
--   * produits.boutique_id et categories.boutique_id ont une FK vers boutiques.id ;
--   * le compte administrateur existe dans auth.users.
-- Si une hypothèse échoue, le DO de précontrôle lève une exception.
--
-- Les tables métier et leurs colonnes, contraintes, relations et données ne sont
-- pas modifiées. Le script ajoute uniquement des tables privées de sécurité,
-- remplace les politiques RLS des trois tables métier et ajuste leurs GRANTs.
-- Le statut boutique n'est pas modifié.

BEGIN;

-- Précontrôle : ne pas commencer une migration sur un schéma inattendu.
DO $preflight$
DECLARE
  v_table text;
  v_uuid_type oid := 'uuid'::regtype;
  v_id_attnum smallint;
  v_child_attnum smallint;
BEGIN
  IF current_user <> 'postgres' THEN
    RAISE EXCEPTION 'Précontrôle : exécuter la migration comme rôle postgres.';
  END IF;

  IF to_regnamespace('private') IS NOT NULL THEN
    RAISE EXCEPTION 'Preflight: schema private already exists; inspect its objects and grants first.';
  END IF;

  IF to_regclass('public.boutiques') IS NULL
     OR to_regclass('public.produits') IS NULL
     OR to_regclass('public.categories') IS NULL THEN
    RAISE EXCEPTION 'Précontrôle : une ou plusieurs tables public.boutiques, public.produits, public.categories sont absentes.';
  END IF;

  SELECT attnum INTO v_id_attnum
  FROM pg_attribute
  WHERE attrelid = to_regclass('public.boutiques')
    AND attname = 'id' AND attnum > 0 AND NOT attisdropped
    AND atttypid = v_uuid_type;

  IF v_id_attnum IS NULL THEN
    RAISE EXCEPTION 'Précontrôle : public.boutiques.id doit exister et être UUID.';
  END IF;

  FOREACH v_table IN ARRAY ARRAY['produits', 'categories'] LOOP
    SELECT attnum INTO v_child_attnum
    FROM pg_attribute
    WHERE attrelid = to_regclass(format('public.%I', v_table))
      AND attname = 'boutique_id' AND attnum > 0 AND NOT attisdropped
      AND atttypid = v_uuid_type;

    IF v_child_attnum IS NULL THEN
      RAISE EXCEPTION 'Précontrôle : public.%.boutique_id doit exister et être UUID.', v_table;
    END IF;

    IF NOT EXISTS (
      SELECT 1
      FROM pg_constraint AS con
      WHERE con.contype = 'f'
        AND con.conrelid = to_regclass(format('public.%I', v_table))
        AND con.confrelid = to_regclass('public.boutiques')
        AND EXISTS (
          SELECT 1
          FROM unnest(con.conkey) WITH ORDINALITY AS child_key(attnum, position)
          JOIN unnest(con.confkey) WITH ORDINALITY AS parent_key(attnum, position)
            USING (position)
          WHERE child_key.attnum = v_child_attnum
            AND parent_key.attnum = v_id_attnum
        )
    ) THEN
      RAISE EXCEPTION 'Précontrôle : public.% doit avoir une FK boutique_id vers public.boutiques.id.', v_table;
    END IF;
  END LOOP;

  IF NOT EXISTS (
    SELECT 1 FROM auth.users
    WHERE id = '32d7bf89-89af-4c7b-b2a4-c23aff6cf200'::uuid
  ) THEN
    RAISE EXCEPTION 'Précontrôle : le UUID super administrateur est absent de auth.users ; arrêt pour éviter un verrouillage.';
  END IF;
END;
$preflight$;

-- Schéma non exposé par la Data API. Les tables de sécurité ne sont pas
-- accordées directement à anon/authenticated ; l'application les lit via
-- des fonctions SECURITY DEFINER étroitement contrôlées.
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private TO authenticated;

CREATE TABLE IF NOT EXISTS private.platform_admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS private.permissions (
  code text PRIMARY KEY,
  resource text NOT NULL CHECK (resource IN ('boutiques', 'produits', 'categories')),
  action text NOT NULL CHECK (action IN ('select', 'insert', 'update', 'delete')),
  UNIQUE (resource, action)
);

CREATE TABLE IF NOT EXISTS private.roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  system_key text,
  boutique_id uuid REFERENCES public.boutiques(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT roles_system_or_boutique_scope CHECK (
    (system_key IS NULL) = (boutique_id IS NOT NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS roles_system_key_unique
  ON private.roles (system_key) WHERE system_key IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS roles_custom_name_per_boutique_unique
  ON private.roles (boutique_id, lower(name)) WHERE boutique_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS private.role_permissions (
  role_id uuid NOT NULL REFERENCES private.roles(id) ON DELETE CASCADE,
  permission_code text NOT NULL REFERENCES private.permissions(code) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_code)
);

CREATE TABLE IF NOT EXISTS private.membres_boutiques (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  boutique_id uuid NOT NULL REFERENCES public.boutiques(id) ON DELETE CASCADE,
  role_id uuid NOT NULL REFERENCES private.roles(id) ON DELETE RESTRICT,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, boutique_id)
);
CREATE INDEX IF NOT EXISTS membres_boutiques_boutique_user_idx
  ON private.membres_boutiques (boutique_id, user_id);

-- Tables internes : RLS en défense supplémentaire et aucun accès direct.
ALTER TABLE private.platform_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.membres_boutiques ENABLE ROW LEVEL SECURITY;
REVOKE ALL PRIVILEGES ON TABLE
  private.platform_admins, private.permissions, private.roles,
  private.role_permissions, private.membres_boutiques
FROM PUBLIC, anon, authenticated;

-- Le super administrateur est inscrit avant le remplacement des politiques.
-- ON CONFLICT évite toute duplication ; aucune ligne métier n'est touchée.
INSERT INTO private.platform_admins (user_id)
SELECT '32d7bf89-89af-4c7b-b2a4-c23aff6cf200'::uuid
ON CONFLICT (user_id) DO NOTHING;

-- Référentiel de permissions. Chaque action est distincte.
INSERT INTO private.permissions (code, resource, action)
VALUES
  ('boutiques.select', 'boutiques', 'select'),
  ('boutiques.insert', 'boutiques', 'insert'),
  ('boutiques.update', 'boutiques', 'update'),
  ('boutiques.delete', 'boutiques', 'delete'),
  ('produits.select', 'produits', 'select'),
  ('produits.insert', 'produits', 'insert'),
  ('produits.update', 'produits', 'update'),
  ('produits.delete', 'produits', 'delete'),
  ('categories.select', 'categories', 'select'),
  ('categories.insert', 'categories', 'insert'),
  ('categories.update', 'categories', 'update'),
  ('categories.delete', 'categories', 'delete')
ON CONFLICT (code) DO NOTHING;

-- Rôles système partagés. Les rôles personnalisés auront boutique_id renseigné
-- et system_key NULL. Les permissions sont calculées depuis les tables à chaque
-- requête autorisée : une modification validée s'applique après son commit.
INSERT INTO private.roles (name, system_key, boutique_id)
VALUES
  ('Administrateur', 'administrateur', NULL),
  ('Gestionnaire', 'gestionnaire', NULL),
  ('Opérateur', 'operateur', NULL),
  ('Observateur', 'observateur', NULL)
ON CONFLICT (system_key) WHERE system_key IS NOT NULL DO NOTHING;

-- Matrice par défaut proposée :
-- administrateur : CRUD produits/catégories, lecture et modification boutique ;
-- gestionnaire   : SELECT/INSERT/UPDATE produits/catégories, lecture boutique ;
-- opérateur      : SELECT/INSERT produits/catégories, lecture boutique ;
-- observateur    : SELECT uniquement.
-- La création/suppression de boutiques reste réservée au super administrateur.
INSERT INTO private.role_permissions (role_id, permission_code)
SELECT r.id, x.permission_code
FROM (VALUES
  ('administrateur', 'boutiques.select'),
  ('administrateur', 'boutiques.update'),
  ('administrateur', 'produits.select'),
  ('administrateur', 'produits.insert'),
  ('administrateur', 'produits.update'),
  ('administrateur', 'produits.delete'),
  ('administrateur', 'categories.select'),
  ('administrateur', 'categories.insert'),
  ('administrateur', 'categories.update'),
  ('administrateur', 'categories.delete'),
  ('gestionnaire', 'boutiques.select'),
  ('gestionnaire', 'produits.select'),
  ('gestionnaire', 'produits.insert'),
  ('gestionnaire', 'produits.update'),
  ('gestionnaire', 'categories.select'),
  ('gestionnaire', 'categories.insert'),
  ('gestionnaire', 'categories.update'),
  ('operateur', 'boutiques.select'),
  ('operateur', 'produits.select'),
  ('operateur', 'produits.insert'),
  ('operateur', 'categories.select'),
  ('operateur', 'categories.insert'),
  ('observateur', 'boutiques.select'),
  ('observateur', 'produits.select'),
  ('observateur', 'categories.select')
) AS x(system_key, permission_code)
JOIN private.roles AS r ON r.system_key = x.system_key
JOIN private.permissions AS p ON p.code = x.permission_code
ON CONFLICT DO NOTHING;

-- Validation de portée : une adhésion ne peut pas associer un rôle personnalisé
-- d'une autre boutique. Les rôles système (boutique_id NULL) restent assignables.
CREATE FUNCTION private.hc_validate_membership_role_scope()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, private
AS $function$
DECLARE
  v_role_boutique_id uuid;
BEGIN
  SELECT boutique_id INTO v_role_boutique_id
  FROM private.roles
  WHERE id = NEW.role_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Rôle inexistant.';
  END IF;

  IF v_role_boutique_id IS NOT NULL
     AND v_role_boutique_id <> NEW.boutique_id THEN
    RAISE EXCEPTION 'Un rôle personnalisé ne peut être affecté qu’à sa boutique.';
  END IF;

  RETURN NEW;
END;
$function$;

CREATE TRIGGER membres_boutiques_role_scope_guard
BEFORE INSERT OR UPDATE OF role_id, boutique_id
ON private.membres_boutiques
FOR EACH ROW EXECUTE FUNCTION private.hc_validate_membership_role_scope();

-- Helpers SECURITY DEFINER : évitent la récursion des politiques RLS en lisant
-- les tables privées hors du contexte RLS de l'appelant. search_path durci et
-- références qualifiées ; aucun SQL dynamique.
CREATE FUNCTION private.hc_is_platform_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, private
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM private.platform_admins AS pa
    WHERE pa.user_id = auth.uid()
  );
$function$;

CREATE FUNCTION private.hc_has_boutique_permission(
  p_boutique_id uuid,
  p_permission_code text
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, private
AS $function$
  SELECT private.hc_is_platform_admin()
    OR EXISTS (
      SELECT 1
      FROM private.membres_boutiques AS m
      JOIN private.roles AS r ON r.id = m.role_id
      JOIN private.role_permissions AS rp ON rp.role_id = r.id
      JOIN private.permissions AS p ON p.code = rp.permission_code
      WHERE m.user_id = auth.uid()
        AND m.boutique_id = p_boutique_id
        AND m.is_active
        AND (r.boutique_id IS NULL OR r.boutique_id = p_boutique_id)
        AND p.code = p_permission_code
    );
$function$;

REVOKE ALL ON FUNCTION private.hc_validate_membership_role_scope() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION private.hc_is_platform_admin() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION private.hc_has_boutique_permission(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.hc_is_platform_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION private.hc_has_boutique_permission(uuid, text) TO authenticated;

-- Remplacement explicite des politiques existantes sur ces seules tables.
-- À l'exécution, ce bloc supprimera aussi la politique boutiques réservée à l'UUID
-- et les politiques USING/WITH CHECK true de produits et categories.
DO $replace_policies$
DECLARE
  p record;
BEGIN
  FOR p IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('boutiques', 'produits', 'categories')
  LOOP
    EXECUTE format('DROP POLICY %I ON %I.%I', p.policyname, p.schemaname, p.tablename);
  END LOOP;
END;
$replace_policies$;

ALTER TABLE public.boutiques ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.boutiques FORCE ROW LEVEL SECURITY;
ALTER TABLE public.produits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.produits FORCE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories FORCE ROW LEVEL SECURITY;

-- Least privilege pour la clé publique ; les GRANTs authenticated autorisent
-- l'appel SQL, tandis que chaque politique filtre les lignes par permission.
REVOKE ALL PRIVILEGES ON TABLE public.boutiques, public.produits, public.categories
FROM PUBLIC, anon;
DO $revoke_anon_column_grants$
DECLARE
  col record;
BEGIN
  FOR col IN
    SELECT format('%I.%I', n.nspname, c.relname) AS relation_sql, a.attname AS column_name
    FROM pg_attribute AS a
    JOIN pg_class AS c ON c.oid = a.attrelid
    JOIN pg_namespace AS n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relname IN ('boutiques', 'produits', 'categories')
      AND a.attnum > 0
      AND NOT a.attisdropped
  LOOP
    EXECUTE format(
      'REVOKE SELECT (%1$I), INSERT (%1$I), UPDATE (%1$I), REFERENCES (%1$I) ON TABLE %2$s FROM PUBLIC, anon',
      col.column_name,
      col.relation_sql
    );
  END LOOP;
END;
$revoke_anon_column_grants$;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.boutiques, public.produits, public.categories
TO authenticated;

-- Boutiques : lecture/modification selon rôle et attribution ; création et
-- suppression réservées au super administrateur global.
CREATE POLICY boutiques_select_assigned
ON public.boutiques FOR SELECT TO authenticated
USING (private.hc_has_boutique_permission(id, 'boutiques.select'));
CREATE POLICY boutiques_insert_platform_admin
ON public.boutiques FOR INSERT TO authenticated
WITH CHECK (private.hc_is_platform_admin());
CREATE POLICY boutiques_update_assigned
ON public.boutiques FOR UPDATE TO authenticated
USING (private.hc_has_boutique_permission(id, 'boutiques.update'))
WITH CHECK (private.hc_has_boutique_permission(id, 'boutiques.update'));
CREATE POLICY boutiques_delete_platform_admin
ON public.boutiques FOR DELETE TO authenticated
USING (private.hc_is_platform_admin());

-- Produits : chaque action est bornée à la boutique du produit.
CREATE POLICY produits_select_assigned
ON public.produits FOR SELECT TO authenticated
USING (private.hc_has_boutique_permission(boutique_id, 'produits.select'));
CREATE POLICY produits_insert_assigned
ON public.produits FOR INSERT TO authenticated
WITH CHECK (private.hc_has_boutique_permission(boutique_id, 'produits.insert'));
CREATE POLICY produits_update_assigned
ON public.produits FOR UPDATE TO authenticated
USING (private.hc_has_boutique_permission(boutique_id, 'produits.update'))
WITH CHECK (private.hc_has_boutique_permission(boutique_id, 'produits.update'));
CREATE POLICY produits_delete_assigned
ON public.produits FOR DELETE TO authenticated
USING (private.hc_has_boutique_permission(boutique_id, 'produits.delete'));

-- Catégories : mêmes limites de boutique et actions indépendantes.
CREATE POLICY categories_select_assigned
ON public.categories FOR SELECT TO authenticated
USING (private.hc_has_boutique_permission(boutique_id, 'categories.select'));
CREATE POLICY categories_insert_assigned
ON public.categories FOR INSERT TO authenticated
WITH CHECK (private.hc_has_boutique_permission(boutique_id, 'categories.insert'));
CREATE POLICY categories_update_assigned
ON public.categories FOR UPDATE TO authenticated
USING (private.hc_has_boutique_permission(boutique_id, 'categories.update'))
WITH CHECK (private.hc_has_boutique_permission(boutique_id, 'categories.update'));
CREATE POLICY categories_delete_assigned
ON public.categories FOR DELETE TO authenticated
USING (private.hc_has_boutique_permission(boutique_id, 'categories.delete'));

-- Vérification postérieure incluse dans la migration : l'UUID privilégié doit
-- rester enregistré après le basculement des politiques.
DO $postflight$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM private.platform_admins
    WHERE user_id = '32d7bf89-89af-4c7b-b2a4-c23aff6cf200'::uuid
  ) THEN
    RAISE EXCEPTION 'Postcontrôle : super administrateur non enregistré ; transaction annulée.';
  END IF;
END;
$postflight$;

COMMIT;
