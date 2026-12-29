-- Convites: o banco guarda só o hash do token; o token aparece uma única vez, na criação.

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  token_hash bytea not null unique,
  role text not null default 'member' check (role in ('member', 'admin')),
  note text not null default '' check (char_length(note) <= 80),
  max_uses integer not null default 1 check (max_uses between 1 and 50),
  use_count integer not null default 0 check (use_count between 0 and max_uses),
  created_by uuid references public.members (user_id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz
);
create index invitations_created_by_idx on public.invitations (created_by);

create table public.invitation_redemptions (
  user_id uuid primary key references public.members (user_id) on delete cascade,
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  redeemed_at timestamptz not null default now()
);
create index invitation_redemptions_invitation_idx on public.invitation_redemptions (invitation_id);

alter table public.invitations enable row level security;
alter table public.invitation_redemptions enable row level security;
revoke all on public.invitations, public.invitation_redemptions from anon, authenticated;

-- O hash fica fora da permissão de leitura, até para o admin.
grant select (id, role, note, max_uses, use_count, created_by, created_at, expires_at, revoked_at)
on public.invitations to authenticated;
grant select on public.invitation_redemptions to authenticated;

create policy invitations_select on public.invitations for select to authenticated
using ((select private.is_admin()));
create policy redemptions_select on public.invitation_redemptions for select to authenticated
using ((select private.is_admin()));

create function private.hash_token(token text) returns bytea
language sql immutable set search_path = '' as $$
  select extensions.digest(token, 'sha256');
$$;

create function private.issue_invitation(p_role text, p_note text, p_max_uses integer, p_expires_at timestamptz, p_created_by uuid)
returns table (id uuid, token text)
language plpgsql set search_path = '' as $$
declare
  v_token text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  return query
    insert into public.invitations as i (token_hash, role, note, max_uses, expires_at, created_by)
    values (private.hash_token(v_token), p_role, btrim(p_note), p_max_uses, p_expires_at, p_created_by)
    returning i.id, v_token;
end;
$$;

-- Primeiro admin: executada uma vez no SQL Editor. Recusa se já houver admin.
create function private.create_first_admin_invitation() returns text
language plpgsql set search_path = '' as $$
declare
  v_token text;
begin
  if exists (select 1 from public.members where role = 'admin') then
    raise exception 'Já existe um admin. Use a tela de convites.';
  end if;
  select i.token into v_token
    from private.issue_invitation('admin', 'Primeiro admin', 1, now() + interval '1 day', null) i;
  return v_token;
end;
$$;

create function public.create_invitation(p_note text, p_max_uses integer, p_valid_days integer)
returns table (id uuid, token text)
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if p_valid_days is null or p_valid_days not between 1 and 90 then
    raise exception 'invalid_validity' using errcode = '22023';
  end if;
  return query
    select * from private.issue_invitation(
      'member', coalesce(p_note, ''), p_max_uses, now() + make_interval(days => p_valid_days), auth.uid());
end;
$$;

create function public.revoke_invitation(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  update public.invitations set revoked_at = now() where id = p_id and revoked_at is null;
end;
$$;

-- Cria membro e perfil na mesma transação. O bloqueio da linha impede usar o convite além do limite.
create function public.redeem_invitation(p_token text, p_username text, p_display_name text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_inv public.invitations;
begin
  if v_user is null then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if exists (select 1 from public.members where user_id = v_user) then
    raise exception 'already_member' using errcode = 'P0001';
  end if;

  select * into v_inv from public.invitations where token_hash = private.hash_token(btrim(p_token)) for update;
  if not found then
    raise exception 'invite_not_found' using errcode = 'P0001';
  elsif v_inv.revoked_at is not null then
    raise exception 'invite_revoked' using errcode = 'P0001';
  elsif v_inv.expires_at <= now() then
    raise exception 'invite_expired' using errcode = 'P0001';
  elsif v_inv.use_count >= v_inv.max_uses then
    raise exception 'invite_used_up' using errcode = 'P0001';
  end if;

  insert into public.members (user_id, role) values (v_user, v_inv.role);
  begin
    insert into public.profiles (user_id, username, display_name)
    values (v_user, lower(btrim(p_username)), btrim(p_display_name));
  exception
    when unique_violation then raise exception 'username_taken' using errcode = 'P0001';
    when check_violation or not_null_violation then raise exception 'invalid_profile' using errcode = 'P0001';
  end;
  insert into public.invitation_redemptions (user_id, invitation_id) values (v_user, v_inv.id);
  update public.invitations set use_count = use_count + 1 where id = v_inv.id;
end;
$$;

revoke execute on all functions in schema private from public, anon;
revoke execute on function private.hash_token(text), private.issue_invitation(text, text, integer, timestamptz, uuid),
  private.create_first_admin_invitation() from authenticated;
revoke execute on function public.create_invitation(text, integer, integer), public.revoke_invitation(uuid),
  public.redeem_invitation(text, text, text) from public, anon;
grant execute on function public.create_invitation(text, integer, integer), public.revoke_invitation(uuid),
  public.redeem_invitation(text, text, text) to authenticated;
