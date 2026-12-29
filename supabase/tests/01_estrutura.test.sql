begin;
select plan(5);

select is_empty(
  $$ select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relrowsecurity $$,
  'toda tabela em public tem RLS');

select is_empty(
  $$ select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'public' and c.relkind in ('r', 'p', 'v', 'm')
       and (has_table_privilege('anon', c.oid, 'select, insert, update, delete')
         or has_any_column_privilege('anon', c.oid, 'select, insert, update')) $$,
  'anônimo não tem permissão em nenhuma tabela');

select is_empty(
  $$ select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname in ('public', 'private') and has_function_privilege('anon', p.oid, 'execute') $$,
  'anônimo não executa nenhuma função');

select is_empty(
  $$ select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname in ('public', 'private') and p.prosecdef
       and not coalesce(array_to_string(p.proconfig, ','), '') like '%search_path=%' $$,
  'toda função security definer fixa o search_path');

select results_eq(
  $$ select p.proname::text collate "default" from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'private' and has_function_privilege('authenticated', p.oid, 'execute') order by 1 $$,
  array['can_see_profile', 'can_view', 'is_admin', 'is_member']::text[],
  'usuário autenticado só executa as funções de autorização do esquema private');

select * from finish();
rollback;
