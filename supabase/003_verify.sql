-- Read-only deployment checks. Expected: 18 careers, 34 skills, 12 resources,
-- 11 RLS-enabled public app tables, save_workspace security-definer=false.
select 'careers' as check_name,count(*) as actual from public.careers
union all select 'skills',count(*) from public.skills
union all select 'resources',count(*) from public.resources;
select tablename,rowsecurity from pg_tables where schemaname='public' order by tablename;
select proname,prosecdef from pg_proc join pg_namespace n on n.oid=pronamespace where n.nspname='public' and proname='save_workspace';
