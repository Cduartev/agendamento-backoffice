-- ============================================================================
-- Backoffice administrativo global
-- Camada administrativa separada do sistema principal das empresas.
-- Usa auth.users + public.admin_profiles e políticas próprias.
-- ============================================================================

create extension if not exists pgcrypto;

-- Trigger genérico para updated_at em tabelas do backoffice.
create or replace function public.admin_set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- Identidade administrativa separada do public.users do sistema principal.
create table if not exists public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null unique,
  role text not null check (role in ('SUPER_ADMIN', 'FINANCE', 'SUPPORT', 'VIEWER')),
  is_active boolean not null default true,
  avatar_url text,
  last_login_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid references public.admin_profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  ip text,
  user_agent text,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.admin_internal_notes (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references public.businesses(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete cascade,
  payment_id uuid references public.billing_payments(id) on delete cascade,
  subscription_id uuid references public.billing_subscriptions(id) on delete cascade,
  created_by uuid references public.admin_profiles(id) on delete set null,
  note text not null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.admin_feature_flags (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value jsonb not null default '{}'::jsonb,
  description text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.admin_profiles is 'Perfis administrativos do backoffice global.';
comment on table public.admin_audit_logs is 'Registro de ações críticas executadas por admins.';
comment on table public.admin_internal_notes is 'Observações internas vinculadas a entidades do core.';
comment on table public.admin_feature_flags is 'Flags internas para recursos administrativos.';

create index if not exists idx_admin_profiles_role_active
  on public.admin_profiles(role, is_active);

create index if not exists idx_admin_profiles_email_lower
  on public.admin_profiles(lower(email));

create index if not exists idx_admin_audit_logs_admin_created_at
  on public.admin_audit_logs(admin_user_id, created_at desc);

create index if not exists idx_admin_audit_logs_entity
  on public.admin_audit_logs(entity_type, entity_id, created_at desc);

create index if not exists idx_admin_internal_notes_business_created_at
  on public.admin_internal_notes(business_id, created_at desc);

create index if not exists idx_admin_internal_notes_customer_created_at
  on public.admin_internal_notes(customer_id, created_at desc);

create index if not exists idx_admin_internal_notes_payment_created_at
  on public.admin_internal_notes(payment_id, created_at desc);

create trigger trg_admin_profiles_updated_at
  before update on public.admin_profiles
  for each row
  execute function public.admin_set_updated_at();

create trigger trg_admin_feature_flags_updated_at
  before update on public.admin_feature_flags
  for each row
  execute function public.admin_set_updated_at();

-- Helpers para policies.
create or replace function public.is_authenticated_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_profiles ap
    where ap.id = auth.uid()
      and ap.is_active = true
  );
$$;

create or replace function public.current_admin_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select ap.role
  from public.admin_profiles ap
  where ap.id = auth.uid()
    and ap.is_active = true
  limit 1;
$$;

create or replace function public.has_admin_role(allowed_roles text[] default null)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_role text;
begin
  select ap.role
    into v_role
  from public.admin_profiles ap
  where ap.id = auth.uid()
    and ap.is_active = true
  limit 1;

  if v_role is null then
    return false;
  end if;

  if allowed_roles is null or array_length(allowed_roles, 1) is null then
    return true;
  end if;

  return v_role = any(allowed_roles);
end;
$$;

revoke all on function public.is_authenticated_admin() from public;
revoke all on function public.current_admin_role() from public;
revoke all on function public.has_admin_role(text[]) from public;

grant execute on function public.is_authenticated_admin() to authenticated;
grant execute on function public.current_admin_role() to authenticated;
grant execute on function public.has_admin_role(text[]) to authenticated;

-- Mantém o e-mail do perfil administrativo sincronizado com auth.users.
create or replace function public.sync_admin_profile_email()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.admin_profiles
     set email = new.email,
         updated_at = timezone('utc', now())
   where id = new.id
     and email is distinct from new.email;

  return new;
end;
$$;

drop trigger if exists trg_sync_admin_profile_email on auth.users;

create trigger trg_sync_admin_profile_email
  after insert or update of email on auth.users
  for each row
  execute function public.sync_admin_profile_email();

alter table public.admin_profiles enable row level security;
alter table public.admin_audit_logs enable row level security;
alter table public.admin_internal_notes enable row level security;
alter table public.admin_feature_flags enable row level security;

drop policy if exists "Admins can view own profile or super admin can view all" on public.admin_profiles;
create policy "Admins can view own profile or super admin can view all"
  on public.admin_profiles
  for select
  using (
    auth.uid() = id
    or public.has_admin_role(array['SUPER_ADMIN'])
  );

drop policy if exists "Admins can update own profile or super admin can update all" on public.admin_profiles;
create policy "Admins can update own profile or super admin can update all"
  on public.admin_profiles
  for update
  using (
    auth.uid() = id
    or public.has_admin_role(array['SUPER_ADMIN'])
  )
  with check (
    auth.uid() = id
    or public.has_admin_role(array['SUPER_ADMIN'])
  );

drop policy if exists "Authorized admins can read audit logs" on public.admin_audit_logs;
create policy "Authorized admins can read audit logs"
  on public.admin_audit_logs
  for select
  using (
    public.has_admin_role(array['SUPER_ADMIN', 'FINANCE', 'SUPPORT'])
  );

drop policy if exists "Authenticated admins can insert audit logs" on public.admin_audit_logs;
create policy "Authenticated admins can insert audit logs"
  on public.admin_audit_logs
  for insert
  with check (
    public.is_authenticated_admin()
  );

drop policy if exists "Authorized admins can read internal notes" on public.admin_internal_notes;
create policy "Authorized admins can read internal notes"
  on public.admin_internal_notes
  for select
  using (
    public.has_admin_role(array['SUPER_ADMIN', 'FINANCE', 'SUPPORT'])
  );

drop policy if exists "Authorized admins can create internal notes" on public.admin_internal_notes;
create policy "Authorized admins can create internal notes"
  on public.admin_internal_notes
  for insert
  with check (
    public.has_admin_role(array['SUPER_ADMIN', 'FINANCE', 'SUPPORT'])
    and created_by = auth.uid()
  );

drop policy if exists "Creators or super admins can update internal notes" on public.admin_internal_notes;
create policy "Creators or super admins can update internal notes"
  on public.admin_internal_notes
  for update
  using (
    created_by = auth.uid()
    or public.has_admin_role(array['SUPER_ADMIN'])
  )
  with check (
    created_by = auth.uid()
    or public.has_admin_role(array['SUPER_ADMIN'])
  );

drop policy if exists "Creators or super admins can delete internal notes" on public.admin_internal_notes;
create policy "Creators or super admins can delete internal notes"
  on public.admin_internal_notes
  for delete
  using (
    created_by = auth.uid()
    or public.has_admin_role(array['SUPER_ADMIN'])
  );

drop policy if exists "Authenticated admins can read feature flags" on public.admin_feature_flags;
create policy "Authenticated admins can read feature flags"
  on public.admin_feature_flags
  for select
  using (
    public.is_authenticated_admin()
  );

drop policy if exists "Super admins manage feature flags" on public.admin_feature_flags;
create policy "Super admins manage feature flags"
  on public.admin_feature_flags
  for all
  using (
    public.has_admin_role(array['SUPER_ADMIN'])
  )
  with check (
    public.has_admin_role(array['SUPER_ADMIN'])
  );
