-- Fundação: membros, perfis, seguidores e bloqueios.
-- Regra geral: nada em public é legível ou gravável por quem não é membro ativo.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- Tudo que for criado nestes esquemas começa sem acesso; cada permissão é concedida explicitamente.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
alter default privileges in schema private revoke execute on functions from public, anon, authenticated;
alter default privileges revoke execute on functions from public;

-- Tabelas ------------------------------------------------------------------

create table public.members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'member' check (role in ('member', 'admin')),
  status text not null default 'active' check (status in ('active', 'suspended')),
  joined_at timestamptz not null default now()
);
comment on table public.members is 'Quem pode usar o LORE. Separada de profiles para que ninguém edite o próprio papel.';

create table public.profiles (
  user_id uuid primary key references public.members (user_id) on delete cascade,
  username text not null unique
    check (username ~ '^[a-z0-9](?:[a-z0-9_.]{1,22})[a-z0-9]$')
    check (username not in ('admin', 'administrador', 'lore', 'suporte', 'sistema', 'moderacao')),
  display_name text not null check (display_name = btrim(display_name) and char_length(display_name) between 1 and 50),
  bio text not null default '' check (char_length(bio) <= 280),
  avatar_path text check (avatar_path like user_id::text || '/%' and char_length(avatar_path) <= 200),
  is_private boolean not null default false,
  default_visibility text not null default 'members' check (default_visibility in ('members', 'followers', 'private')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.follows (
  follower_id uuid not null references public.profiles (user_id) on delete cascade,
  followee_id uuid not null references public.profiles (user_id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  primary key (follower_id, followee_id),
  check (follower_id <> followee_id)
);
create index follows_followee_idx on public.follows (followee_id, status);

create table public.blocks (
  blocker_id uuid not null references public.profiles (user_id) on delete cascade,
  blocked_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
create index blocks_blocked_idx on public.blocks (blocked_id);

-- Funções de autorização, usadas pelas políticas -----------------------------
-- security definer evita recursão de RLS; search_path vazio evita sequestro de nomes.

create function private.is_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.members where user_id = auth.uid() and status = 'active');
$$;

create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.members where user_id = auth.uid() and status = 'active' and role = 'admin');
$$;

-- Verdadeiro quando quem consulta pode ver que o perfil existe.
create function private.can_see_profile(owner uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.is_member() and (
    owner = auth.uid()
    or (
      exists (select 1 from public.members m where m.user_id = owner and m.status = 'active')
      and not exists (
        select 1 from public.blocks b
        where (b.blocker_id = owner and b.blocked_id = auth.uid())
           or (b.blocker_id = auth.uid() and b.blocked_id = owner)
      )
    )
  );
$$;

-- Regra única de visibilidade de conteúdo. Perfil privado limita tudo a seguidores aprovados.
create function private.can_view(owner uuid, visibility text) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.can_see_profile(owner) and (
    owner = auth.uid()
    or (
      visibility in ('members', 'followers')
      and (
        exists (
          select 1 from public.follows f
          where f.follower_id = auth.uid() and f.followee_id = owner and f.status = 'accepted'
        )
        or (
          visibility = 'members'
          and exists (select 1 from public.profiles p where p.user_id = owner and not p.is_private)
        )
      )
    )
  );
$$;

-- Gatilhos ------------------------------------------------------------------

create function private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_touch before update on public.profiles
for each row execute function private.touch_updated_at();

-- O estado do pedido é decidido pelo perfil seguido, nunca por quem pede.
create function private.set_follow_status() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  select case when p.is_private then 'pending' else 'accepted' end
    into new.status
    from public.profiles p where p.user_id = new.followee_id;
  new.created_at := now();
  return new;
end;
$$;

create trigger follows_set_status before insert on public.follows
for each row execute function private.set_follow_status();

create function private.accept_pending_when_public() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.follows set status = 'accepted' where followee_id = new.user_id and status = 'pending';
  return null;
end;
$$;

create trigger profiles_accept_pending after update of is_private on public.profiles
for each row when (old.is_private and not new.is_private)
execute function private.accept_pending_when_public();

create function private.unfollow_on_block() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.follows
  where (follower_id = new.blocker_id and followee_id = new.blocked_id)
     or (follower_id = new.blocked_id and followee_id = new.blocker_id);
  return null;
end;
$$;

create trigger blocks_unfollow after insert on public.blocks
for each row execute function private.unfollow_on_block();

-- RLS -----------------------------------------------------------------------

alter table public.members enable row level security;
alter table public.profiles enable row level security;
alter table public.follows enable row level security;
alter table public.blocks enable row level security;

revoke all on public.members, public.profiles, public.follows, public.blocks from anon, authenticated;

grant select on public.members to authenticated;
grant select on public.profiles to authenticated;
grant update (username, display_name, bio, avatar_path, is_private, default_visibility) on public.profiles to authenticated;
grant select, delete on public.follows to authenticated;
grant insert (follower_id, followee_id) on public.follows to authenticated;
grant update (status) on public.follows to authenticated;
grant select, delete on public.blocks to authenticated;
grant insert (blocker_id, blocked_id) on public.blocks to authenticated;

-- A própria linha é legível mesmo suspensa, para o app explicar a situação.
create policy members_select on public.members for select to authenticated
using (user_id = (select auth.uid()) or (select private.is_admin()));

create policy profiles_select on public.profiles for select to authenticated
using (private.can_see_profile(user_id));

create policy profiles_update on public.profiles for update to authenticated
using (user_id = (select auth.uid()) and (select private.is_member()))
with check (user_id = (select auth.uid()));

create policy follows_select on public.follows for select to authenticated
using (
  (select private.is_member()) and (
    (select auth.uid()) in (follower_id, followee_id)
    or (status = 'accepted' and private.can_view(followee_id, 'members') and private.can_view(follower_id, 'members'))
  )
);

create policy follows_insert on public.follows for insert to authenticated
with check (follower_id = (select auth.uid()) and private.can_see_profile(followee_id));

create policy follows_accept on public.follows for update to authenticated
using (followee_id = (select auth.uid()) and (select private.is_member()))
with check (followee_id = (select auth.uid()) and status = 'accepted');

create policy follows_delete on public.follows for delete to authenticated
using ((select auth.uid()) in (follower_id, followee_id) and (select private.is_member()));

create policy blocks_select on public.blocks for select to authenticated
using (blocker_id = (select auth.uid()) and (select private.is_member()));

create policy blocks_insert on public.blocks for insert to authenticated
with check (blocker_id = (select auth.uid()) and (select private.is_member()));

create policy blocks_delete on public.blocks for delete to authenticated
using (blocker_id = (select auth.uid()) and (select private.is_member()));

revoke execute on all functions in schema private from public, anon, authenticated;
grant execute on function private.is_member(), private.is_admin(), private.can_see_profile(uuid), private.can_view(uuid, text)
to authenticated;
