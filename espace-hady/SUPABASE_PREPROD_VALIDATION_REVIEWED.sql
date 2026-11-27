-- Espace HC — inventaire de préproduction, STRICTEMENT EN LECTURE SEULE.
-- Un seul SELECT final. À exécuter uniquement dans le projet de staging.
-- Les expressions de vues/policies peuvent révéler des constantes : garder le résultat privé.
WITH targets(table_name, table_oid) AS (
  VALUES
    ('boutiques'::text, to_regclass('public.boutiques')),
    ('produits'::text, to_regclass('public.produits')),
    ('categories'::text, to_regclass('public.categories'))
),
columns_audit AS (
  SELECT t.table_name,
    jsonb_agg(jsonb_build_object(
      'position', a.attnum, 'nom', a.attname,
      'type', format_type(a.atttypid, a.atttypmod),
      'nullable', NOT a.attnotnull,
      'default', pg_get_expr(d.adbin, d.adrelid),
      'identity', a.attidentity, 'generated', a.attgenerated,
      'revoke_column_acl_for_rollback', format(
        'REVOKE SELECT (%1$I), INSERT (%1$I), UPDATE (%1$I), REFERENCES (%1$I) ON TABLE %2$I.%3$I FROM PUBLIC, anon, authenticated;',
        a.attname, 'public', t.table_name
      ),
      'privileges_effectifs', (
        SELECT jsonb_agg(jsonb_build_object(
          'role', r.rolname,
          'select', has_column_privilege(r.oid, c.oid, a.attnum, 'SELECT'),
          'insert', has_column_privilege(r.oid, c.oid, a.attnum, 'INSERT'),
          'update', has_column_privilege(r.oid, c.oid, a.attnum, 'UPDATE'),
          'references', has_column_privilege(r.oid, c.oid, a.attnum, 'REFERENCES')
        ) ORDER BY r.rolname)
        FROM pg_roles r
        WHERE r.rolname IN ('anon', 'authenticated', 'service_role')
      ),
      'acl_directe', COALESCE((
        SELECT jsonb_agg(jsonb_build_object(
          'grantee', CASE x.grantee WHEN 0 THEN 'PUBLIC' ELSE gr.rolname END,
          'grantor', go.rolname, 'privilege', x.privilege_type,
          'grantable', x.is_grantable,
          'restore_sql', format(
            'GRANT %s (%I) ON TABLE %I.%I TO %s%s;',
            x.privilege_type, a.attname, 'public', t.table_name,
            CASE WHEN x.grantee = 0 THEN 'PUBLIC' ELSE quote_ident(gr.rolname) END,
            CASE WHEN x.is_grantable THEN ' WITH GRANT OPTION' ELSE '' END
          )
        ) ORDER BY x.privilege_type, gr.rolname)
        FROM aclexplode(a.attacl) x
        LEFT JOIN pg_roles gr ON gr.oid = x.grantee
        LEFT JOIN pg_roles go ON go.oid = x.grantor
        WHERE x.grantee = 0 OR gr.rolname IN ('anon', 'authenticated', 'service_role')
      ), '[]'::jsonb)
    ) ORDER BY a.attnum) AS data
  FROM targets t
  JOIN pg_class c ON c.oid = t.table_oid
  JOIN pg_attribute a ON a.attrelid = c.oid AND a.attnum > 0 AND NOT a.attisdropped
  LEFT JOIN pg_attrdef d ON d.adrelid = c.oid AND d.adnum = a.attnum
  GROUP BY t.table_name
),
constraints_audit AS (
  SELECT t.table_name,
    jsonb_agg(jsonb_build_object(
      'nom', k.conname,
      'type', CASE k.contype WHEN 'p' THEN 'PRIMARY KEY' WHEN 'f' THEN 'FOREIGN KEY'
        WHEN 'u' THEN 'UNIQUE' WHEN 'c' THEN 'CHECK' WHEN 'x' THEN 'EXCLUDE'
        ELSE k.contype::text END,
      'definition', pg_get_constraintdef(k.oid, true),
      'validee', k.convalidated,
      'table_referencee', CASE WHEN k.contype = 'f' THEN k.confrelid::regclass::text END,
      'paires_fk_ordonnees', CASE WHEN k.contype = 'f' THEN (
        SELECT jsonb_agg(jsonb_build_object(
          'position', ck.ord, 'enfant', ca.attname, 'parent', pa.attname
        ) ORDER BY ck.ord)
        FROM unnest(k.conkey) WITH ORDINALITY AS ck(attnum, ord)
        JOIN unnest(k.confkey) WITH ORDINALITY AS pk(attnum, ord) USING (ord)
        JOIN pg_attribute ca ON ca.attrelid = k.conrelid AND ca.attnum = ck.attnum
        JOIN pg_attribute pa ON pa.attrelid = k.confrelid AND pa.attnum = pk.attnum
      ) END
    ) ORDER BY k.conname) AS data
  FROM targets t
  JOIN pg_constraint k ON k.conrelid = t.table_oid
  GROUP BY t.table_name
),
policies_audit AS (
  SELECT p.tablename AS table_name,
    jsonb_agg(jsonb_build_object(
      'nom', p.policyname, 'commande', p.cmd, 'roles', p.roles,
      'permissive', p.permissive, 'using', p.qual, 'with_check', p.with_check,
      'restore_sql', 'CREATE POLICY ' || quote_ident(p.policyname) || ' ON ' ||
        quote_ident(p.schemaname) || '.' || quote_ident(p.tablename) ||
        ' AS ' || p.permissive || ' FOR ' || p.cmd || ' TO ' || (
          SELECT string_agg(
            CASE WHEN r.role_name = 'public' THEN 'PUBLIC'
                 ELSE quote_ident(r.role_name::text) END, ', '
          )
          FROM unnest(p.roles) AS r(role_name)
        ) ||
        CASE WHEN p.qual IS NULL THEN '' ELSE ' USING (' || p.qual || ')' END ||
        CASE WHEN p.with_check IS NULL THEN ''
             ELSE ' WITH CHECK (' || p.with_check || ')' END || ';'
    ) ORDER BY p.policyname) AS data
  FROM pg_policies p
  WHERE p.schemaname = 'public'
    AND p.tablename IN ('boutiques', 'produits', 'categories')
  GROUP BY p.tablename
),
privileges_audit AS (
  SELECT t.table_name, jsonb_build_object(
    'effectifs', (
      SELECT jsonb_agg(jsonb_build_object(
        'role', r.rolname,
        'select', CASE WHEN t.table_oid IS NULL THEN NULL ELSE has_table_privilege(r.oid,t.table_oid,'SELECT') END,
        'insert', CASE WHEN t.table_oid IS NULL THEN NULL ELSE has_table_privilege(r.oid,t.table_oid,'INSERT') END,
        'update', CASE WHEN t.table_oid IS NULL THEN NULL ELSE has_table_privilege(r.oid,t.table_oid,'UPDATE') END,
        'delete', CASE WHEN t.table_oid IS NULL THEN NULL ELSE has_table_privilege(r.oid,t.table_oid,'DELETE') END,
        'truncate', CASE WHEN t.table_oid IS NULL THEN NULL ELSE has_table_privilege(r.oid,t.table_oid,'TRUNCATE') END,
        'bypass_rls', r.rolbypassrls,
        'roles_herites', (
          SELECT COALESCE(jsonb_agg(x.rolname ORDER BY x.rolname), '[]'::jsonb)
          FROM pg_roles x
          WHERE x.oid <> r.oid AND pg_has_role(r.oid, x.oid, 'USAGE')
        )
      ) ORDER BY r.rolname)
      FROM pg_roles r WHERE r.rolname IN ('anon','authenticated','service_role')
    ),
    'acl_directe', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'grantee', CASE a.grantee WHEN 0 THEN 'PUBLIC' ELSE gr.rolname END,
        'grantor', go.rolname, 'privilege', a.privilege_type,
        'grantable', a.is_grantable,
        'restore_sql', format('GRANT %s ON TABLE %I.%I TO %s%s;',
          a.privilege_type, 'public', t.table_name,
          CASE WHEN a.grantee = 0 THEN 'PUBLIC' ELSE quote_ident(gr.rolname) END,
          CASE WHEN a.is_grantable THEN ' WITH GRANT OPTION' ELSE '' END)
      ) ORDER BY a.privilege_type, gr.rolname)
      FROM pg_class c
      CROSS JOIN LATERAL aclexplode(COALESCE(c.relacl, acldefault('r',c.relowner))) a
      LEFT JOIN pg_roles gr ON gr.oid = a.grantee
      LEFT JOIN pg_roles go ON go.oid = a.grantor
      WHERE c.oid = t.table_oid
        AND (a.grantee = 0 OR gr.rolname IN ('anon','authenticated','service_role'))
    ), '[]'::jsonb),
    'appartenances_directes', (
      SELECT COALESCE(jsonb_agg(jsonb_build_object(
        'membre', m.rolname, 'role_recu', p.rolname, 'admin_option', am.admin_option
      ) ORDER BY m.rolname,p.rolname), '[]'::jsonb)
      FROM pg_auth_members am
      JOIN pg_roles m ON m.oid = am.member
      JOIN pg_roles p ON p.oid = am.roleid
      WHERE m.rolname IN ('anon','authenticated','service_role')
         OR p.rolname IN ('anon','authenticated','service_role')
    )
  ) AS data
  FROM targets t
),
triggers_audit AS (
  SELECT t.table_name, jsonb_agg(jsonb_build_object(
    'trigger', g.tgname, 'definition', pg_get_triggerdef(g.oid,true),
    'fonction', ns.nspname || '.' || p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')',
    'owner', ro.rolname, 'security_definer', p.prosecdef, 'configuration', p.proconfig
  ) ORDER BY g.tgname) AS data
  FROM targets t
  JOIN pg_trigger g ON g.tgrelid = t.table_oid AND NOT g.tgisinternal
  JOIN pg_proc p ON p.oid = g.tgfoid
  JOIN pg_namespace ns ON ns.oid = p.pronamespace
  JOIN pg_roles ro ON ro.oid = p.proowner
  GROUP BY t.table_name
),
views_audit AS (
  SELECT t.table_name, jsonb_agg(jsonb_build_object(
    'vue', ns.nspname || '.' || v.relname,
    'type', CASE v.relkind WHEN 'm' THEN 'materialized view' ELSE 'view' END,
    'owner', ro.rolname, 'options', v.reloptions, 'definition', pg_get_viewdef(v.oid,true)
  ) ORDER BY ns.nspname,v.relname) AS data
  FROM targets t
  JOIN pg_depend d ON d.refobjid = t.table_oid AND d.classid = 'pg_rewrite'::regclass
  JOIN pg_rewrite rw ON rw.oid = d.objid
  JOIN pg_class v ON v.oid = rw.ev_class AND v.relkind IN ('v','m')
  JOIN pg_namespace ns ON ns.oid = v.relnamespace
  JOIN pg_roles ro ON ro.oid = v.relowner
  GROUP BY t.table_name
),
functions_audit AS (
  SELECT t.table_name, jsonb_agg(DISTINCT jsonb_build_object(
    'fonction', ns.nspname || '.' || p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')',
    'owner', ro.rolname, 'security_definer', p.prosecdef,
    'configuration', p.proconfig, 'volatilite', p.provolatile,
    'detection', 'dépendance catalogue ou heuristique prosrc'
  )) AS data
  FROM targets t
  JOIN pg_proc p ON
    EXISTS (SELECT 1 FROM pg_depend d WHERE d.classid='pg_proc'::regclass
      AND d.objid=p.oid AND d.refobjid=t.table_oid)
    OR p.prosrc ILIKE '%' || t.table_name || '%'
  JOIN pg_namespace ns ON ns.oid = p.pronamespace
  JOIN pg_roles ro ON ro.oid = p.proowner
  GROUP BY t.table_name
)
SELECT t.table_name, jsonb_build_object(
  'existe', COALESCE(c.relkind IN ('r','p'),false),
  'type_relation', c.relkind, 'rls_active', c.relrowsecurity,
  'rls_force', c.relforcerowsecurity, 'proprietaire', pg_get_userbyid(c.relowner),
    'restore_rls_sql', CASE WHEN c.relrowsecurity THEN
      format('ALTER TABLE %I.%I ENABLE ROW LEVEL SECURITY;', 'public', t.table_name)
      ELSE format('ALTER TABLE %I.%I DISABLE ROW LEVEL SECURITY;', 'public', t.table_name)
    END || ' ' || CASE WHEN c.relforcerowsecurity THEN
      format('ALTER TABLE %I.%I FORCE ROW LEVEL SECURITY;', 'public', t.table_name)
      ELSE format('ALTER TABLE %I.%I NO FORCE ROW LEVEL SECURITY;', 'public', t.table_name)
    END,
  'colonnes_et_acl', COALESCE(cols.data,'[]'::jsonb),
  'contraintes_et_fk_ordonnees', COALESCE(cons.data,'[]'::jsonb),
  'policies_et_restore_sql', COALESCE(pol.data,'[]'::jsonb),
  'privileges', priv.data,
  'triggers', COALESCE(trig.data,'[]'::jsonb),
  'vues_dependantes', COALESCE(views.data,'[]'::jsonb),
  'fonctions_associees', COALESCE(funcs.data,'[]'::jsonb)
) AS audit
FROM targets t
LEFT JOIN pg_class c ON c.oid = t.table_oid
LEFT JOIN columns_audit cols ON cols.table_name = t.table_name
LEFT JOIN constraints_audit cons ON cons.table_name = t.table_name
LEFT JOIN policies_audit pol ON pol.table_name = t.table_name
LEFT JOIN privileges_audit priv ON priv.table_name = t.table_name
LEFT JOIN triggers_audit trig ON trig.table_name = t.table_name
LEFT JOIN views_audit views ON views.table_name = t.table_name
LEFT JOIN functions_audit funcs ON funcs.table_name = t.table_name
ORDER BY t.table_name;
