begin;
select plan(30);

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

-- a: aberto, b: privado, c: comum, d: suspenso, e: autenticado sem convite
insert into auth.users (id, email)
select ('00000000-0000-0000-0000-00000000000' || x)::uuid, x || '@teste.local' from unnest(array['a','b','c','d','e']) x;
insert into public.members (user_id, status)
select ('00000000-0000-0000-0000-00000000000' || x)::uuid, case when x = 'd' then 'suspended' else 'active' end from unnest(array['a','b','c','d']) x;
insert into public.profiles (user_id, username, display_name, is_private)
select ('00000000-0000-0000-0000-00000000000' || x)::uuid, 'pessoa_' || x, x, x = 'b' from unnest(array['a','b','c','d']) x;

-- Quem não é membro ativo
select testes.entrar('00000000-0000-0000-0000-00000000000e');
select is_empty($$ select 1 from public.profiles $$, 'sem convite não lê perfis');
select is_empty($$ select 1 from public.members $$, 'sem convite não lê membros');
select ok(not private.can_view('00000000-0000-0000-0000-00000000000a', 'members'), 'sem convite não vê conteúdo');
select testes.entrar('00000000-0000-0000-0000-00000000000d');
select is_empty($$ select 1 from public.profiles $$, 'membro suspenso não lê perfis, nem o próprio');
select results_eq($$ select status from public.members $$, array['suspended'], 'membro suspenso lê só a própria situação');
select throws_ok($$ insert into public.follows (follower_id, followee_id) values (auth.uid(), '00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'membro suspenso não segue');

-- Edição de perfil
select testes.entrar('00000000-0000-0000-0000-00000000000c');
select results_eq($$ select username from public.profiles order by 1 $$, array['pessoa_a', 'pessoa_b', 'pessoa_c'], 'membro vê os perfis ativos');
select lives_ok($$ update public.profiles set bio = 'oi' where user_id = auth.uid() $$, 'edita o próprio perfil');
select is_empty($$ update public.profiles set bio = 'invasão' where user_id <> auth.uid() returning 1 $$, 'não edita perfil alheio');
select throws_ok($$ update public.profiles set user_id = '00000000-0000-0000-0000-00000000000a' where user_id = auth.uid() $$, '42501', null, 'não troca o dono do perfil');
select throws_ok($$ update public.profiles set avatar_path = '00000000-0000-0000-0000-00000000000a/x.webp' where user_id = auth.uid() $$, '23514', null, 'não usa foto da pasta de outra pessoa');
select throws_ok($$ update public.members set role = 'admin' where user_id = auth.uid() $$, '42501', null, 'não muda o próprio papel');
select throws_ok($$ delete from public.profiles where user_id = auth.uid() $$, '42501', null, 'não apaga o perfil direto');

-- Seguir
select lives_ok($$ insert into public.follows (follower_id, followee_id) values (auth.uid(), '00000000-0000-0000-0000-00000000000a') $$, 'segue perfil aberto');
select lives_ok($$ insert into public.follows (follower_id, followee_id) values (auth.uid(), '00000000-0000-0000-0000-00000000000b') $$, 'pede para seguir perfil privado');
select results_eq($$ select status from public.follows order by followee_id $$, array['accepted', 'pending'], 'perfil aberto aceita na hora; privado deixa pendente');
select throws_ok($$ insert into public.follows (follower_id, followee_id, status) values (auth.uid(), '00000000-0000-0000-0000-00000000000b', 'accepted') $$, '42501', null, 'não escolhe o estado do pedido');
select is_empty($$ update public.follows set status = 'accepted' where followee_id = '00000000-0000-0000-0000-00000000000b' returning 1 $$, 'não aprova o próprio pedido');
select throws_ok($$ insert into public.follows (follower_id, followee_id) values ('00000000-0000-0000-0000-00000000000a', auth.uid()) $$, '42501', null, 'não segue em nome de outra pessoa');

-- Visibilidade
select ok(private.can_view('00000000-0000-0000-0000-00000000000a', 'members') and private.can_view('00000000-0000-0000-0000-00000000000a', 'followers') and not private.can_view('00000000-0000-0000-0000-00000000000a', 'private'), 'seguidor vê membros e seguidores, nunca o que é só do dono');
select ok(not private.can_view('00000000-0000-0000-0000-00000000000b', 'members') and not private.can_view('00000000-0000-0000-0000-00000000000b', 'followers'), 'pedido pendente não vê nada de perfil privado');
select testes.entrar('00000000-0000-0000-0000-00000000000b');
select ok(private.can_view('00000000-0000-0000-0000-00000000000a', 'members') and not private.can_view('00000000-0000-0000-0000-00000000000a', 'followers'), 'não seguidor vê só o que é para membros');
select isnt_empty($$ update public.follows set status = 'accepted' where followee_id = auth.uid() returning 1 $$, 'dono do perfil privado aprova');
select ok(private.can_view(auth.uid(), 'private'), 'o dono vê tudo que é seu');
select testes.entrar('00000000-0000-0000-0000-00000000000c');
select ok(private.can_view('00000000-0000-0000-0000-00000000000b', 'followers'), 'depois de aprovado, vê o perfil privado');

-- Bloquear
select testes.entrar('00000000-0000-0000-0000-00000000000b');
select lives_ok($$ insert into public.blocks (blocker_id, blocked_id) values (auth.uid(), '00000000-0000-0000-0000-00000000000c') $$, 'bloqueia');
select testes.entrar('00000000-0000-0000-0000-00000000000c');
select is_empty($$ select 1 from public.profiles where username = 'pessoa_b' $$, 'bloqueado não encontra o perfil');
select is_empty($$ select 1 from public.follows where followee_id = '00000000-0000-0000-0000-00000000000b' $$, 'o bloqueio desfaz o seguir');
select is_empty($$ select 1 from public.blocks $$, 'bloqueado não sabe que foi bloqueado');
select throws_ok($$ insert into public.follows (follower_id, followee_id) values (auth.uid(), '00000000-0000-0000-0000-00000000000b') $$, '42501', null, 'bloqueado não volta a seguir');

select * from finish();
rollback;
