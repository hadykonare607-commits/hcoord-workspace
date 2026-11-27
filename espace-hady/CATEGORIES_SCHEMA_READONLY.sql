-- Espace HC — inspection en lecture seule de public.categories
-- À exécuter dans Supabase Dashboard > SQL Editor.
-- Cette requête ne lit que les catalogues PostgreSQL et ne modifie rien.

WITH target AS (
  SELECT to_regclass('public.categories') AS table_oid
), columns_info AS (
  SELECT jsonb_agg(
    jsonb_build_object(
      'position', a.attnum,
      'colonne', a.attname,
      'type', format_type(a.atttypid, a.atttypmod),
      'nullable', NOT a.attnotnull,
      'valeur_par_defaut', pg_get_expr(d.adbin, d.adrelid),
      'identity', a.attidentity,
      'generated', a.attgenerated
    ) ORDER BY a.attnum
  ) AS columns
  FROM target t
  JOIN pg_attribute a ON a.attrelid = t.table_oid
  LEFT JOIN pg_attrdef d ON d.adrelid = a.attrelid AND d.adnum = a.attnum
  WHERE a.attnum > 0 AND NOT a.attisdropped
), constraints_info AS (
  SELECT jsonb_agg(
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
      'validee', con.convalidated
    ) ORDER BY con.conname
  ) AS constraints
  FROM target t
  JOIN pg_constraint con ON con.conrelid = t.table_oid
)
SELECT
  t.table_oid IS NOT NULL AS table_exists,
  COALESCE(ci.columns, '[]'::jsonb) AS columns,
  COALESCE(coi.constraints, '[]'::jsonb) AS constraints
FROM target t
CROSS JOIN columns_info ci
CROSS JOIN constraints_info coi;
