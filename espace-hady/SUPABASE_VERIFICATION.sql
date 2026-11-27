-- Espace HC — audit Supabase en lecture seule pour les trois tables métier
-- Copier-coller cette requête unique dans Supabase Dashboard > SQL Editor.
-- Elle lit les catalogues PostgreSQL et retourne une ligne récapitulative par table.
-- Aucun changement de données, schéma, contrainte ou politique n'est effectué.

WITH targets(table_name, table_oid) AS (
  VALUES
    ('boutiques'::text, to_regclass('public.boutiques')),
    ('produits'::text, to_regclass('public.produits')),
    ('categories'::text, to_regclass('public.categories'))
),
policy_info AS (
  SELECT
    p.tablename AS table_name,
    jsonb_agg(
      jsonb_build_object(
        'nom', p.policyname,
        'commande', p.cmd,
        'roles', p.roles,
        'permissive', p.permissive,
        'using', p.qual,
        'with_check', p.with_check
      )
      ORDER BY p.policyname
    ) AS policies
  FROM pg_policies AS p
  WHERE p.schemaname = 'public'
    AND p.tablename IN ('boutiques', 'produits', 'categories')
  GROUP BY p.tablename
),
table_privilege_info AS (
  SELECT
    t.table_name,
    jsonb_agg(
      jsonb_build_object(
        'role', r.rolname,
        'select', CASE WHEN t.table_oid IS NULL THEN NULL ELSE has_table_privilege(r.oid, t.table_oid, 'SELECT') END,
        'insert', CASE WHEN t.table_oid IS NULL THEN NULL ELSE has_table_privilege(r.oid, t.table_oid, 'INSERT') END,
        'update', CASE WHEN t.table_oid IS NULL THEN NULL ELSE has_table_privilege(r.oid, t.table_oid, 'UPDATE') END,
        'delete', CASE WHEN t.table_oid IS NULL THEN NULL ELSE has_table_privilege(r.oid, t.table_oid, 'DELETE') END,
        'bypass_rls', r.rolbypassrls
      )
      ORDER BY r.rolname
    ) AS privileges
  FROM targets AS t
  CROSS JOIN pg_roles AS r
  WHERE r.rolname IN ('anon', 'authenticated', 'service_role')
  GROUP BY t.table_name
),
column_privilege_info AS (
  SELECT
    t.table_name,
    jsonb_agg(
      jsonb_build_object(
        'colonne', a.attname,
        'role', r.rolname,
        'select', has_column_privilege(r.oid, c.oid, a.attnum, 'SELECT'),
        'insert', has_column_privilege(r.oid, c.oid, a.attnum, 'INSERT'),
        'update', has_column_privilege(r.oid, c.oid, a.attnum, 'UPDATE')
      )
      ORDER BY a.attnum, r.rolname
    ) AS privileges
  FROM targets AS t
  JOIN pg_class AS c ON c.oid = t.table_oid
  JOIN pg_namespace AS n ON n.oid = c.relnamespace AND n.nspname = 'public'
  JOIN pg_attribute AS a ON a.attrelid = c.oid AND a.attnum > 0 AND NOT a.attisdropped
  CROSS JOIN pg_roles AS r
  WHERE r.rolname IN ('anon', 'authenticated', 'service_role')
  GROUP BY t.table_name
),
constraint_info AS (
  SELECT
    t.table_name,
    jsonb_agg(
      jsonb_build_object(
        'nom', con.conname,
        'type', CASE con.contype
          WHEN 'p' THEN 'PRIMARY KEY'
          WHEN 'f' THEN 'FOREIGN KEY'
          WHEN 'u' THEN 'UNIQUE'
          WHEN 'c' THEN 'CHECK'
          WHEN 'x' THEN 'EXCLUDE'
          ELSE con.contype::text
        END,
        'definition', pg_get_constraintdef(con.oid, true),
        'validee', con.convalidated,
        'table_referencee', CASE
          WHEN con.contype = 'f' THEN con.confrelid::regclass::text
          ELSE NULL
        END
      )
      ORDER BY con.conname
    ) AS constraints
  FROM targets AS t
  JOIN pg_constraint AS con ON con.conrelid = t.table_oid
  GROUP BY t.table_name
)
SELECT
  t.table_name,
  COALESCE(c.relkind IN ('r', 'p'), false) AS table_exists,
  c.relkind::text AS relation_kind,
  c.relrowsecurity AS rls_enabled,
  c.relforcerowsecurity AS rls_forced,
  pg_get_userbyid(c.relowner) AS owner,
  COALESCE(pi.policies, '[]'::jsonb) AS rls_policies,
  COALESCE(tpi.privileges, '[]'::jsonb) AS table_privileges_by_role,
  COALESCE(cpi.privileges, '[]'::jsonb) AS column_privileges_by_role,
  COALESCE(ci.constraints, '[]'::jsonb) AS constraints_and_foreign_keys
FROM targets AS t
LEFT JOIN pg_class AS c ON c.oid = t.table_oid
LEFT JOIN policy_info AS pi ON pi.table_name = t.table_name
LEFT JOIN table_privilege_info AS tpi ON tpi.table_name = t.table_name
LEFT JOIN column_privilege_info AS cpi ON cpi.table_name = t.table_name
LEFT JOIN constraint_info AS ci ON ci.table_name = t.table_name
ORDER BY t.table_name;
