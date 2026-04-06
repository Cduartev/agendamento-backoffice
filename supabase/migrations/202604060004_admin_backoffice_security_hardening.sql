-- ============================================================================
-- Hardening de seguranca do backoffice administrativo
-- Fecha exposicoes acidentais deixadas nas migrations iniciais:
-- 1. reforca RLS nas tabelas admin_*
-- 2. restringe grants para browser roles
-- 3. fecha views e RPCs analiticas para uso server-side/service_role
-- 4. endurece funcoes SECURITY DEFINER com search_path explicito
-- ============================================================================

-- Trigger functions nao devem ficar executaveis por roles expostas.
create or replace function public.admin_set_updated_at()
returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

revoke all on function public.admin_set_updated_at() from public, anon, authenticated;

create or replace function public.is_authenticated_admin()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public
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
set search_path = pg_catalog, public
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
set search_path = pg_catalog, public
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

revoke all on function public.is_authenticated_admin() from public, anon, authenticated;
revoke all on function public.current_admin_role() from public, anon, authenticated;
revoke all on function public.has_admin_role(text[]) from public, anon, authenticated;

grant execute on function public.is_authenticated_admin() to authenticated, service_role;
grant execute on function public.current_admin_role() to authenticated, service_role;
grant execute on function public.has_admin_role(text[]) to authenticated, service_role;

create or replace function public.sync_admin_profile_email()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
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

revoke all on function public.sync_admin_profile_email() from public, anon, authenticated;

alter table public.admin_profiles enable row level security;
alter table public.admin_audit_logs enable row level security;
alter table public.admin_internal_notes enable row level security;
alter table public.admin_feature_flags enable row level security;

alter table public.admin_profiles force row level security;
alter table public.admin_audit_logs force row level security;
alter table public.admin_internal_notes force row level security;
alter table public.admin_feature_flags force row level security;

-- Tabelas administrativas continuam acessiveis para sessoes autenticadas,
-- mas so com os verbos minimos necessarios. O service_role fica com acesso
-- total explicito para queries server-side seguras.
revoke all privileges on table public.admin_profiles from public, anon, authenticated;
revoke all privileges on table public.admin_audit_logs from public, anon, authenticated;
revoke all privileges on table public.admin_internal_notes from public, anon, authenticated;
revoke all privileges on table public.admin_feature_flags from public, anon, authenticated;

grant all privileges on table public.admin_profiles to service_role;
grant all privileges on table public.admin_audit_logs to service_role;
grant all privileges on table public.admin_internal_notes to service_role;
grant all privileges on table public.admin_feature_flags to service_role;

grant select on table public.admin_profiles to authenticated;
grant update (name, avatar_url) on table public.admin_profiles to authenticated;

grant select, insert on table public.admin_audit_logs to authenticated;
grant select, insert, update, delete on table public.admin_internal_notes to authenticated;
grant select, insert, update, delete on table public.admin_feature_flags to authenticated;

drop policy if exists "Admins can update own profile or super admin can update all" on public.admin_profiles;
drop policy if exists "Admins can update own safe profile fields" on public.admin_profiles;
drop policy if exists "Super admins can update any admin profile" on public.admin_profiles;

create policy "Admins can update own safe profile fields"
  on public.admin_profiles
  for update
  using (
    auth.uid() = id
    and public.is_authenticated_admin()
  )
  with check (
    auth.uid() = id
    and public.is_authenticated_admin()
  );

create policy "Super admins can update any admin profile"
  on public.admin_profiles
  for update
  using (
    public.has_admin_role(array['SUPER_ADMIN'])
  )
  with check (
    public.has_admin_role(array['SUPER_ADMIN'])
  );

drop policy if exists "Authenticated admins can insert audit logs" on public.admin_audit_logs;
drop policy if exists "Authenticated admins can insert own audit logs" on public.admin_audit_logs;

create policy "Authenticated admins can insert own audit logs"
  on public.admin_audit_logs
  for insert
  with check (
    public.is_authenticated_admin()
    and admin_user_id = auth.uid()
  );

drop policy if exists "Authenticated admins can read feature flags" on public.admin_feature_flags;
drop policy if exists "Super admins can read feature flags" on public.admin_feature_flags;

create policy "Super admins can read feature flags"
  on public.admin_feature_flags
  for select
  using (
    public.has_admin_role(array['SUPER_ADMIN'])
  );

-- Views analiticas do backoffice devem ser usadas apenas no servidor com
-- service_role. Nao ficam expostas para browser roles do produto principal.
revoke all privileges on table
  public.admin_appointment_service_lines_v,
  public.admin_payments_summary_v,
  public.admin_subscriptions_summary_v,
  public.admin_sessions_summary_v,
  public.admin_customer_summary_v,
  public.admin_professional_summary_v,
  public.admin_service_summary_v,
  public.admin_appointments_summary_v,
  public.admin_business_usage_v,
  public.admin_business_summary_v,
  public.admin_churn_risk_v
from public, anon, authenticated;

grant select on table
  public.admin_appointment_service_lines_v,
  public.admin_payments_summary_v,
  public.admin_subscriptions_summary_v,
  public.admin_sessions_summary_v,
  public.admin_customer_summary_v,
  public.admin_professional_summary_v,
  public.admin_service_summary_v,
  public.admin_appointments_summary_v,
  public.admin_business_usage_v,
  public.admin_business_summary_v,
  public.admin_churn_risk_v
to service_role;

-- RPCs administrativas tambem ficam server-only.
revoke all on function public.admin_dashboard_overview() from public, anon, authenticated;
revoke all on function public.admin_revenue_by_month(date, date) from public, anon, authenticated;
revoke all on function public.admin_business_growth(date, date) from public, anon, authenticated;
revoke all on function public.admin_top_businesses_by_usage(integer) from public, anon, authenticated;
revoke all on function public.admin_top_businesses_by_revenue(integer) from public, anon, authenticated;
revoke all on function public.admin_companies_at_risk() from public, anon, authenticated;
revoke all on function public.admin_plan_usage(uuid) from public, anon, authenticated;
revoke all on function public.admin_business_detail_metrics(uuid) from public, anon, authenticated;

grant execute on function public.admin_dashboard_overview() to service_role;
grant execute on function public.admin_revenue_by_month(date, date) to service_role;
grant execute on function public.admin_business_growth(date, date) to service_role;
grant execute on function public.admin_top_businesses_by_usage(integer) to service_role;
grant execute on function public.admin_top_businesses_by_revenue(integer) to service_role;
grant execute on function public.admin_companies_at_risk() to service_role;
grant execute on function public.admin_plan_usage(uuid) to service_role;
grant execute on function public.admin_business_detail_metrics(uuid) to service_role;
