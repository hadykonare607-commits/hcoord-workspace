-- VITRINE PUBLIQUE — CONFIGURATION PAR BOUTIQUE + LECTURE PUBLIQUE LIMITÉE
-- À exécuter dans l'éditeur SQL Supabase, puis recharger l'application.
--
-- Ce script :
--   1. crée la table public.vitrines (une ligne par boutique) ;
--   2. la protège en RLS : accès complet au back-office authentifié seulement ;
--   3. crée la fonction public.vitrine_publique(slug) exécutable par anon,
--      qui ne renvoie que les champs publics de la boutique, sa configuration,
--      ses catégories et ses produits PUBLIÉS.
--
-- La fonction est SECURITY DEFINER : anon n'a besoin d'aucun GRANT direct sur
-- boutiques / produits / categories. Après ce script, tu peux exécuter
-- SUPABASE_DURCISSEMENT_ANON.sql pour retirer complètement la lecture anon
-- des tables métier (recommandé avant de partager un lien de vitrine).

BEGIN;

CREATE TABLE IF NOT EXISTS public.vitrines (
  boutique_id uuid PRIMARY KEY REFERENCES public.boutiques(id) ON DELETE CASCADE,
  config      jsonb NOT NULL DEFAULT '{}'::jsonb,
  publiee     boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.vitrines ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS vitrines_admin_all ON public.vitrines;
CREATE POLICY vitrines_admin_all
  ON public.vitrines FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

REVOKE ALL PRIVILEGES ON TABLE public.vitrines FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.vitrines TO authenticated;

DROP TRIGGER IF EXISTS trg_vitrines_updated_at ON public.vitrines;
CREATE TRIGGER trg_vitrines_updated_at
  BEFORE UPDATE ON public.vitrines
  FOR EACH ROW
  EXECUTE FUNCTION public.hc_toucher_updated_at();

-- ---------------------------------------------------------------------------
-- Lecture publique : un seul appel renvoie tout ce qu'il faut à la vitrine.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.vitrine_publique(p_slug text)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
  SELECT jsonb_build_object(
    'boutique', jsonb_build_object(
      'id', b.id,
      'nom', b.nom,
      'slug', b.slug,
      'description', b.description,
      'logo_url', b.logo_url,
      'telephone', b.telephone,
      'whatsapp', b.whatsapp,
      'email', b.email,
      'adresse', b.adresse,
      'ville', b.ville,
      'pays', b.pays,
      'devise', b.devise,
      'livraison_frais', b.livraison_frais,
      'livraison_texte', b.livraison_texte,
      'instagram', b.instagram,
      'tiktok', b.tiktok,
      'facebook', b.facebook
    ),
    'config', COALESCE(v.config, '{}'::jsonb),
    'categories', COALESCE((
      SELECT jsonb_agg(
        jsonb_build_object('id', c.id, 'nom', c.nom, 'slug', c.slug)
        ORDER BY c.nom
      )
      FROM public.categories c
      WHERE c.boutique_id = b.id
    ), '[]'::jsonb),
    'produits', COALESCE((
      SELECT jsonb_agg(
        jsonb_build_object(
          'id', p.id,
          'nom', p.nom,
          'slug', p.slug,
          'description', p.description,
          'prix', p.prix,
          'prix_promotionnel', p.prix_promotionnel,
          'image_url', p.image_url,
          'stock', p.stock,
          'categorie_id', p.categorie_id,
          'created_at', p.created_at
        )
        ORDER BY p.created_at DESC
      )
      FROM public.produits p
      WHERE p.boutique_id = b.id
        AND p.statut = 'publie'
    ), '[]'::jsonb)
  )
  FROM public.boutiques b
  JOIN public.vitrines v ON v.boutique_id = b.id
  WHERE (b.slug = p_slug OR b.id::text = p_slug)
    AND v.publiee = true
    AND b.statut = 'active'
  LIMIT 1;
$function$;

REVOKE ALL ON FUNCTION public.vitrine_publique(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.vitrine_publique(text) TO anon, authenticated;

-- PostgREST doit recharger son cache pour exposer la table et la fonction.
NOTIFY pgrst, 'reload schema';

COMMIT;

-- ---------------------------------------------------------------------------
-- CONTRÔLES (à lancer séparément si besoin)
-- ---------------------------------------------------------------------------
-- 1) La table existe :
--    select * from public.vitrines;
--
-- 2) La fonction renvoie bien la vitrine d'une boutique publiée :
--    select public.vitrine_publique('le-slug-de-la-boutique');
--
-- 3) Aucun accès direct anon à la configuration :
--    set role anon;
--    select * from public.vitrines; -- doit échouer
--    reset role;
