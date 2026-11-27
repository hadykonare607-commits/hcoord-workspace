-- DURCISSEMENT MINIMAL — RETIRER LA LECTURE PUBLIQUE (anon)
-- À exécuter avant d'exposer une vitrine publique.
-- Réversible : voir le bloc « rollback » en fin de fichier.
--
-- Effet :
--   * le back-office continue de fonctionner (session authentifiée) ;
--   * la clé publishable utilisée SANS session ne peut plus lire ni écrire
--     boutiques, produits et categories (donc plus de notes_internes exposées) ;
--   * les images du bucket public « produits » restent accessibles par URL
--     (le stockage est indépendant de ces GRANTs).
--
-- Phase 2 (vitrine) : ne pas réouvrir ces tables à anon. Créer une vue
-- dédiée qui n'expose que les colonnes publiques et les produits publiés,
-- puis accorder SELECT sur cette vue uniquement. Exemple :
--
--   CREATE OR REPLACE VIEW public.vitrine_produits
--   WITH (security_invoker = true) AS
--   SELECT p.id, p.boutique_id, p.nom, p.slug, p.description,
--          p.prix, p.prix_promotionnel, p.image_url, p.stock,
--          p.categorie_id, p.created_at
--   FROM public.produits AS p
--   WHERE p.statut = 'publie';
--
--   GRANT SELECT ON public.vitrine_produits TO anon;
--
-- La vue ci-dessus lit public.produits avec les droits de l'appelant : anon
-- n'ayant plus de GRANT sur la table, il faut soit passer la vue en
-- security_definer (et l'auditer), soit exposer les données par une fonction
-- RPC dédiée. À trancher au moment de la vitrine.

BEGIN;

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

-- Le back-office authentifié garde ses droits ; les politiques RLS existantes
-- continuent de filtrer les lignes.
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.boutiques, public.produits, public.categories
TO authenticated;

COMMIT;

-- ---------------------------------------------------------------------------
-- ROLLBACK (à n'exécuter que si nécessaire)
-- ---------------------------------------------------------------------------
-- BEGIN;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
--   public.boutiques, public.produits, public.categories TO anon;
-- COMMIT;
