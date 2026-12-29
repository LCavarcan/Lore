begin;
select plan(4);

-- Parte de um banco sem membros; o rollback no fim devolve tudo.
delete from public.members;
delete from public.invitations;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@teste.local'), ('00000000-0000-0000-0000-00000000000e', 'e@teste.local');
insert into public.members (user_id) values ('00000000-0000-0000-0000-00000000000a');

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
select lives_ok($$ insert into storage.objects (bucket_id, name) values ('avatars', '00000000-0000-0000-0000-00000000000a/f.webp') $$, 'envia para a própria pasta');
select throws_ok($$ insert into storage.objects (bucket_id, name) values ('avatars', '00000000-0000-0000-0000-00000000000e/f.webp') $$, '42501', null, 'não envia para a pasta de outra pessoa');

set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000e","role":"authenticated"}';
select throws_ok($$ insert into storage.objects (bucket_id, name) values ('avatars', '00000000-0000-0000-0000-00000000000e/f.webp') $$, '42501', null, 'sem convite não envia foto');
select is_empty($$ select 1 from storage.objects where bucket_id = 'avatars' $$, 'não lista arquivos de outra pessoa');
select * from finish();
rollback;
