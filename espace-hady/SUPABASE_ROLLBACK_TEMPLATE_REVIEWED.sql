-- Modèle uniquement — staging exclusivement — nécessite le snapshot pré-migration.
-- Ce fichier échoue volontairement tant qu'il n'a pas été complété et relu.
DO $guard$
BEGIN
  RAISE EXCEPTION 'ARRÊT : compléter une copie depuis le snapshot pré-migration.';
END;
$guard$;

-- Dans une COPIE dédiée, après revue du snapshot et suppression du garde-fou :
-- BEGIN;
-- 1. Retirer toutes les policies présentes après migration sur ces trois tables.
-- DO $drop_policies$
-- DECLARE p record;
-- BEGIN
--   FOR p IN SELECT schemaname,tablename,policyname FROM pg_policies
--     WHERE schemaname='public' AND tablename IN ('boutiques','produits','categories')
--   LOOP
--     EXECUTE format('DROP POLICY %I ON %I.%I',p.policyname,p.schemaname,p.tablename);
--   END LOOP;
-- END;
-- $drop_policies$;
-- 2. Révoquer les grants table-level ajoutés/écrasés, puis rejouer les restore_sql
--    directs capturés (PUBLIC, anon, authenticated, service_role).
-- REVOKE ALL PRIVILEGES ON TABLE public.boutiques,public.produits,public.categories
--   FROM PUBLIC,anon,authenticated;
-- 3. Révoquer aussi les grants par colonne avant de rejouer leurs restore_sql.
--    Rejouer revoke_column_acl_for_rollback pour chaque colonne capturée.
-- 4. Supprimer les objets de la migration seulement si le snapshot confirme que
--    private était absent avant et qu'aucun objet staging n'y a été ajouté.
-- DROP SCHEMA private CASCADE;
-- 5. Rejouer les CREATE POLICY capturés puis restore_rls_sql par table.
-- 6. Relancer l'audit, comparer au snapshot, puis seulement COMMIT.
-- Les GRANT rejoués peuvent avoir un grantor différent. Ne jamais employer en prod.
