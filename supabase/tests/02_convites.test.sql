begin;
select plan(24);

-- Parte de um banco sem membros; o rollback no fim devolve tudo.
delete from public.members;
delete from public.invitations;


-- Assume a identidade de uma pessoa, como a API faz.
create schema testes;
create function testes.entrar(u uuid) returns void language plpgsql as $$
begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
end $$;
grant usage on schema testes to authenticated;
grant execute on function testes.entrar(uuid) to authenticated;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'admin@teste.local'),
  ('00000000-0000-0000-0000-00000000000b', 'bia@teste.local'),
  ('00000000-0000-0000-0000-00000000000c', 'caio@teste.local');
create table testes.t (nome text primary key, token text, id uuid);
grant all on testes.t to authenticated;

-- Primeiro admin
insert into testes.t (nome, token) values ('admin', private.create_first_admin_invitation());
select is((select count(*) from public.invitations i join testes.t t on i.token_hash::text like '%' || t.token || '%'), 0::bigint, 'o token não é gravado em claro');

select testes.entrar('00000000-0000-0000-0000-00000000000a');
select throws_ok($$ select private.create_first_admin_invitation() $$, '42501', null, 'a API não gera convite de admin');
select throws_ok($$ select * from public.create_invitation('x', 1, 7) $$, '42501', 'not_allowed', 'não membro não cria convite');
select lives_ok($$ select public.redeem_invitation((select token from testes.t where nome = 'admin'), 'Luiza', 'Luiza') $$, 'primeiro admin resgata o convite');
select results_eq($$ select role from public.members where user_id = auth.uid() $$, array['admin'], 'vira admin');
select results_eq($$ select username from public.profiles where user_id = auth.uid() $$, array['luiza'], 'o username é normalizado');
select throws_ok($$ select public.redeem_invitation((select token from testes.t where nome = 'admin'), 'outra', 'Outra') $$, 'P0001', 'already_member', 'membro não resgata de novo');

insert into testes.t (nome, id, token) select 'comum', c.id, c.token from public.create_invitation('Bia', 1, 7) c;
insert into testes.t (nome, id, token) select 'revogado', c.id, c.token from public.create_invitation('', 1, 7) c;
insert into testes.t (nome, id, token) select 'vencido', c.id, c.token from public.create_invitation('', 1, 7) c;
select throws_ok($$ select * from public.create_invitation('', 1, 365) $$, '22023', 'invalid_validity', 'a validade tem limite');
select throws_ok($$ select token_hash from public.invitations $$, '42501', null, 'nem o admin lê o hash');
select throws_ok($$ insert into public.invitations (token_hash, expires_at) values ('x', now()) $$, '42501', null, 'não se cria convite direto na tabela');
select lives_ok($$ select public.revoke_invitation((select id from testes.t where nome = 'revogado')) $$, 'admin revoga convite');

reset role;
select throws_ok($$ select private.create_first_admin_invitation() $$, 'P0001', null, 'só existe um primeiro admin');
update public.invitations set expires_at = now() - interval '1 minute' where id = (select id from testes.t where nome = 'vencido');

-- Convidada
select testes.entrar('00000000-0000-0000-0000-00000000000b');
select is_empty($$ select 1 from public.profiles $$, 'sem convite, não vê perfis');
select is_empty($$ select id from public.invitations $$, 'sem convite, não vê convites');
select throws_ok($$ insert into public.members (user_id, role) values (auth.uid(), 'admin') $$, '42501', null, 'ninguém se torna membro sozinho');
select throws_ok($$ select public.redeem_invitation('inexistente', 'bia', 'Bia') $$, 'P0001', 'invite_not_found', 'token inexistente é recusado');
select throws_ok($$ select public.redeem_invitation((select token from testes.t where nome = 'revogado'), 'bia', 'Bia') $$, 'P0001', 'invite_revoked', 'convite revogado é recusado');
select throws_ok($$ select public.redeem_invitation((select token from testes.t where nome = 'vencido'), 'bia', 'Bia') $$, 'P0001', 'invite_expired', 'convite vencido é recusado');
select throws_ok($$ select public.redeem_invitation((select token from testes.t where nome = 'comum'), 'luiza', 'Bia') $$, 'P0001', 'username_taken', 'username repetido é recusado');
select throws_ok($$ select public.redeem_invitation((select token from testes.t where nome = 'comum'), 'a b', 'Bia') $$, 'P0001', 'invalid_profile', 'username inválido é recusado');
select lives_ok($$ select public.redeem_invitation((select token from testes.t where nome = 'comum'), 'bia', 'Bia') $$, 'as tentativas recusadas não gastam o convite');
select throws_ok($$ select public.revoke_invitation((select id from testes.t where nome = 'comum')) $$, '42501', 'not_allowed', 'membro comum não revoga');
select is_empty($$ select id from public.invitations $$, 'membro comum não lista convites');

select testes.entrar('00000000-0000-0000-0000-00000000000c');
select throws_ok($$ select public.redeem_invitation((select token from testes.t where nome = 'comum'), 'caio', 'Caio') $$, 'P0001', 'invite_used_up', 'convite esgotado é recusado');

select * from finish();
rollback;
