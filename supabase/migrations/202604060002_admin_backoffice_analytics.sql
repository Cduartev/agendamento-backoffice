-- ============================================================================
-- Views e RPCs analíticas do backoffice global
-- Pensadas para listagens server-side, dashboard e páginas de detalhe.
-- ============================================================================

create index if not exists idx_businesses_name_search
  on public.businesses(lower(name));

create index if not exists idx_businesses_slug_search
  on public.businesses(lower(slug));

create index if not exists idx_customers_name_search
  on public.customers(lower(name));

create index if not exists idx_customers_email_search
  on public.customers(lower(email));

create index if not exists idx_professionals_name_search
  on public.professionals(lower(name));

create index if not exists idx_services_name_search
  on public.services(lower(name));

create index if not exists idx_billing_payments_status_due
  on public.billing_payments(status, due_at);

create index if not exists idx_billing_subscriptions_status_cancel
  on public.billing_subscriptions(status, cancel_requested_at, current_period_end_at);

create index if not exists idx_billing_email_events_status_type
  on public.billing_email_events(status, event_type, created_at desc);

create index if not exists idx_webhook_events_received_type
  on public.webhook_events(received_at desc, type);

create or replace view public.admin_appointment_service_lines_v as
select distinct appointment_id, service_id
from (
  select appointment_id, service_id
  from public.appointment_services

  union

  select id as appointment_id, service_id
  from public.appointments
  where service_id is not null
) source_lines
where service_id is not null;

create or replace view public.admin_payments_summary_v as
select
  p.id as payment_id,
  b.id as business_id,
  b.name as business_name,
  b.slug as business_slug,
  p.gateway,
  p.gateway_payment_id,
  p.status,
  p.amount_cents,
  p.currency,
  p.payment_method,
  p.due_at,
  p.paid_at,
  p.billing_mode,
  p.plan_id,
  pl.name as plan_name,
  pl.slug as plan_slug,
  p.created_at,
  (
    p.paid_at is null
    and p.due_at is not null
    and p.due_at < timezone('utc', now())
    and lower(coalesce(p.status, '')) not in ('paid', 'approved', 'cancelled', 'canceled', 'refunded')
  ) as is_overdue,
  case
    when p.paid_at is null and p.due_at is not null and p.due_at < timezone('utc', now())
      then greatest((current_date - p.due_at::date), 0)
    else null
  end as days_overdue
from public.billing_payments p
join public.businesses b on b.id = p.company_id
left join public.billing_plans pl on pl.id = coalesce(p.plan_id, b.plan_id);

create or replace view public.admin_subscriptions_summary_v as
select
  s.id as subscription_id,
  b.id as business_id,
  b.name as business_name,
  b.slug as business_slug,
  s.gateway,
  s.preapproval_id,
  s.status,
  s.started_at,
  s.cancelled_at,
  s.cancel_at_period_end,
  s.cancel_requested_at,
  s.current_period_end_at,
  s.last_synced_at,
  s.cancel_reason,
  s.cancel_reason_details,
  b.plan_id,
  pl.name as plan_name,
  s.raw_json,
  s.created_at
from public.billing_subscriptions s
join public.businesses b on b.id = s.company_id
left join public.billing_plans pl on pl.id = b.plan_id;

create or replace view public.admin_sessions_summary_v as
with notes as (
  select session_id, count(*)::bigint as notes_count
  from public.session_notes
  group by session_id
)
select
  s.id as session_id,
  a.business_id,
  b.name as business_name,
  c.id as customer_id,
  c.name as customer_name,
  s.appointment_id,
  s.status,
  s.started_at,
  s.closed_at,
  s.summary,
  coalesce(n.notes_count, 0) as notes_count,
  s.updated_at
from public.sessions s
join public.appointments a on a.id = s.appointment_id
join public.businesses b on b.id = a.business_id
join public.customers c on c.id = s.customer_id
left join notes n on n.session_id = s.id;

create or replace view public.admin_customer_summary_v as
with business_rollup as (
  select
    cb.customer_id,
    min(cb.first_visit_at) as first_visit_at,
    max(cb.last_visit_at) as last_visit_at,
    sum(cb.visit_count)::bigint as visit_count,
    sum(cb.total_spent_cents)::bigint as total_spent_cents,
    string_agg(distinct b.name, ', ' order by b.name) as business_names
  from public.customer_businesses cb
  join public.businesses b on b.id = cb.business_id
  group by cb.customer_id
),
primary_business as (
  select distinct on (cb.customer_id)
    cb.customer_id,
    cb.business_id as primary_business_id,
    b.name as primary_business_name
  from public.customer_businesses cb
  join public.businesses b on b.id = cb.business_id
  order by cb.customer_id, cb.last_visit_at desc nulls last
),
appointment_rollup as (
  select customer_id, count(*)::bigint as total_appointments
  from public.appointments
  where customer_id is not null
  group by customer_id
),
session_rollup as (
  select customer_id, count(*)::bigint as total_sessions
  from public.sessions
  group by customer_id
),
recurring_rollup as (
  select customer_id, bool_or(is_active) as has_active_recurring
  from public.recurring_appointments
  group by customer_id
)
select
  c.id as customer_id,
  c.name as customer_name,
  c.phone,
  c.email,
  c.birthday,
  pb.primary_business_id,
  pb.primary_business_name,
  br.business_names,
  br.first_visit_at,
  br.last_visit_at,
  coalesce(br.visit_count, 0) as visit_count,
  coalesce(br.total_spent_cents, 0) as total_spent_cents,
  coalesce(ar.total_appointments, 0) as total_appointments,
  coalesce(sr.total_sessions, 0) as total_sessions,
  coalesce(rr.has_active_recurring, false) as has_active_recurring,
  c.created_at
from public.customers c
left join business_rollup br on br.customer_id = c.id
left join primary_business pb on pb.customer_id = c.id
left join appointment_rollup ar on ar.customer_id = c.id
left join session_rollup sr on sr.customer_id = c.id
left join recurring_rollup rr on rr.customer_id = c.id;

create or replace view public.admin_professional_summary_v as
with availability_rollup as (
  select
    professional_id,
    sum(
      case
        when is_open then
          (extract(epoch from (close_time - open_time)) / 60)
          - case
              when lunch_start is not null and lunch_end is not null
                then extract(epoch from (lunch_end - lunch_start)) / 60
              else 0
            end
        else 0
      end
    ) as weekly_available_minutes
  from public.professional_availability
  group by professional_id
),
appointment_rollup as (
  select
    professional_id,
    count(*) filter (
      where start_datetime >= date_trunc('month', timezone('utc', now()))
    )::bigint as appointments_this_month,
    count(*) filter (
      where start_datetime >= date_trunc('month', timezone('utc', now()))
        and status = 'COMPLETED'
    )::bigint as completed_this_month,
    count(*) filter (
      where start_datetime >= date_trunc('month', timezone('utc', now()))
        and status = 'NO_SHOW'
    )::bigint as no_show_this_month,
    sum(
      extract(epoch from (end_datetime - start_datetime)) / 60
    ) filter (
      where start_datetime >= date_trunc('month', timezone('utc', now()))
        and status in ('PENDING', 'CONFIRMED', 'COMPLETED', 'NO_SHOW')
    ) as booked_minutes_this_month
  from public.appointments
  where professional_id is not null
  group by professional_id
)
select
  p.id as professional_id,
  p.business_id,
  b.name as business_name,
  p.name as professional_name,
  p.email,
  coalesce(p.is_active, false) as is_active,
  coalesce(ar.appointments_this_month, 0) as appointments_this_month,
  coalesce(ar.completed_this_month, 0) as completed_this_month,
  coalesce(ar.no_show_this_month, 0) as no_show_this_month,
  case
    when coalesce(av.weekly_available_minutes, 0) > 0
      then round(coalesce(ar.booked_minutes_this_month, 0) / (av.weekly_available_minutes * 4.345), 4)
    else null
  end as occupancy_rate,
  p.created_at
from public.professionals p
join public.businesses b on b.id = p.business_id
left join availability_rollup av on av.professional_id = p.id
left join appointment_rollup ar on ar.professional_id = p.id;

create or replace view public.admin_service_summary_v as
with service_rollup as (
  select
    sl.service_id,
    count(distinct sl.appointment_id)::bigint as total_appointments,
    sum(s.price_cents) filter (where a.status = 'COMPLETED')::bigint as revenue_generated_cents
  from public.admin_appointment_service_lines_v sl
  join public.appointments a on a.id = sl.appointment_id
  join public.services s on s.id = sl.service_id
  group by sl.service_id
)
select
  s.id as service_id,
  s.business_id,
  b.name as business_name,
  s.name as service_name,
  s.duration_minutes,
  s.price_cents,
  s.is_active,
  coalesce(sr.total_appointments, 0) as total_appointments,
  coalesce(sr.revenue_generated_cents, 0) as revenue_generated_cents,
  s.created_at
from public.services s
join public.businesses b on b.id = s.business_id
left join service_rollup sr on sr.service_id = s.id;

create or replace view public.admin_appointments_summary_v as
with service_labels as (
  select
    sl.appointment_id,
    string_agg(distinct s.name, ', ' order by s.name) as service_names
  from public.admin_appointment_service_lines_v sl
  join public.services s on s.id = sl.service_id
  group by sl.appointment_id
)
select
  a.id as appointment_id,
  a.business_id,
  b.name as business_name,
  b.slug as business_slug,
  a.customer_id,
  coalesce(c.name, a.customer_name) as customer_name,
  coalesce(c.phone, a.customer_phone) as customer_phone,
  coalesce(c.email, a.customer_email) as customer_email,
  a.professional_id,
  p.name as professional_name,
  sl.service_names,
  a.start_datetime,
  a.end_datetime,
  a.status,
  a.denied_reason,
  (a.email_sent_reminder_at is not null) as reminder_sent,
  a.created_at,
  s.id as session_id
from public.appointments a
join public.businesses b on b.id = a.business_id
left join public.customers c on c.id = a.customer_id
left join public.professionals p on p.id = a.professional_id
left join service_labels sl on sl.appointment_id = a.id
left join public.sessions s on s.appointment_id = a.id;

create or replace view public.admin_business_usage_v as
with appointment_rollup as (
  select
    a.business_id,
    count(*) filter (
      where a.start_datetime >= timezone('utc', now()) - interval '30 days'
    )::bigint as appointments_30d,
    count(*) filter (
      where a.start_datetime >= timezone('utc', now()) - interval '60 days'
        and a.start_datetime < timezone('utc', now()) - interval '30 days'
    )::bigint as appointments_previous_30d,
    count(distinct coalesce(a.customer_id::text, a.customer_email)) filter (
      where a.start_datetime >= timezone('utc', now()) - interval '30 days'
    )::bigint as customers_30d,
    count(*) filter (
      where a.start_datetime >= timezone('utc', now()) - interval '30 days'
        and a.status = 'COMPLETED'
    )::bigint as completed_appointments_30d,
    count(*) filter (
      where a.start_datetime >= timezone('utc', now()) - interval '30 days'
        and a.status = 'NO_SHOW'
    )::bigint as no_show_30d
  from public.appointments a
  group by a.business_id
),
professional_rollup as (
  select business_id, count(*) filter (where coalesce(is_active, false))::bigint as active_professionals
  from public.professionals
  group by business_id
),
service_rollup as (
  select business_id, count(*) filter (where is_active = true)::bigint as active_services
  from public.services
  group by business_id
)
select
  b.id as business_id,
  b.name as business_name,
  b.slug as business_slug,
  coalesce(ar.appointments_30d, 0) as appointments_30d,
  coalesce(ar.appointments_previous_30d, 0) as appointments_previous_30d,
  coalesce(ar.customers_30d, 0) as customers_30d,
  coalesce(pr.active_professionals, 0) as active_professionals,
  coalesce(sr.active_services, 0) as active_services,
  coalesce(ar.completed_appointments_30d, 0) as completed_appointments_30d,
  coalesce(ar.no_show_30d, 0) as no_show_30d,
  case
    when coalesce(ar.appointments_previous_30d, 0) > 0
      then round(
        (coalesce(ar.appointments_30d, 0) - ar.appointments_previous_30d)::numeric
        / ar.appointments_previous_30d::numeric,
        4
      )
    else null
  end as usage_growth_ratio
from public.businesses b
left join appointment_rollup ar on ar.business_id = b.id
left join professional_rollup pr on pr.business_id = b.id
left join service_rollup sr on sr.business_id = b.id;

create or replace view public.admin_business_summary_v as
with customer_rollup as (
  select
    business_id,
    count(*)::bigint as total_customers,
    sum(total_spent_cents)::bigint as total_spent_cents
  from public.customer_businesses
  group by business_id
),
professional_rollup as (
  select business_id, count(*) filter (where coalesce(is_active, false))::bigint as total_professionals_active
  from public.professionals
  group by business_id
),
service_rollup as (
  select business_id, count(*) filter (where is_active = true)::bigint as total_services_active
  from public.services
  group by business_id
),
appointment_rollup as (
  select
    business_id,
    count(*) filter (
      where start_datetime >= date_trunc('month', timezone('utc', now()))
    )::bigint as appointments_this_month,
    count(*) filter (
      where start_datetime >= timezone('utc', now()) - interval '30 days'
    )::bigint as appointments_30d,
    count(*) filter (
      where start_datetime >= timezone('utc', now()) - interval '30 days'
        and status = 'COMPLETED'
    )::bigint as completed_appointments_30d,
    count(*) filter (
      where start_datetime >= timezone('utc', now()) - interval '30 days'
        and status = 'NO_SHOW'
    )::bigint as no_show_30d,
    max(start_datetime) as last_appointment_at
  from public.appointments
  group by business_id
),
recurring_rollup as (
  select business_id, count(*) filter (where is_active = true)::bigint as active_recurring_count
  from public.recurring_appointments
  group by business_id
),
session_rollup as (
  select a.business_id, count(*) filter (where s.status = 'OPEN')::bigint as sessions_open_count
  from public.sessions s
  join public.appointments a on a.id = s.appointment_id
  group by a.business_id
),
payment_rollup as (
  select
    company_id as business_id,
    sum(amount_cents) filter (
      where paid_at is not null
        or lower(coalesce(status, '')) in ('paid', 'approved')
    )::bigint as total_revenue_received_cents,
    sum(amount_cents) filter (
      where (paid_at is not null or lower(coalesce(status, '')) in ('paid', 'approved'))
        and date_trunc('month', coalesce(paid_at, created_at)) = date_trunc('month', timezone('utc', now()))
    )::bigint as revenue_received_this_month_cents,
    sum(amount_cents) filter (
      where paid_at is null
        and (due_at is null or due_at >= timezone('utc', now()))
        and lower(coalesce(status, '')) not in ('paid', 'approved', 'cancelled', 'canceled', 'refunded')
    )::bigint as revenue_pending_cents,
    sum(amount_cents) filter (
      where paid_at is null
        and due_at is not null
        and due_at < timezone('utc', now())
        and lower(coalesce(status, '')) not in ('paid', 'approved', 'cancelled', 'canceled', 'refunded')
    )::bigint as revenue_overdue_cents
  from public.billing_payments
  group by company_id
),
latest_subscription as (
  select distinct on (company_id)
    company_id as business_id,
    status as latest_subscription_status,
    cancel_at_period_end,
    cancel_requested_at,
    current_period_end_at,
    cancel_reason,
    cancel_reason_details
  from public.billing_subscriptions
  order by company_id, coalesce(last_synced_at, updated_at, created_at) desc nulls last
),
email_rollup as (
  select company_id as business_id, count(*) filter (where status = 'processing')::bigint as billing_email_processing_count
  from public.billing_email_events
  group by company_id
),
webhook_map as (
  select distinct p.company_id as business_id, w.id, w.received_at
  from public.webhook_events w
  join public.billing_payments p
    on p.gateway = w.gateway
   and p.gateway_payment_id = w.event_id

  union

  select distinct s.company_id as business_id, w.id, w.received_at
  from public.webhook_events w
  join public.billing_subscriptions s
    on s.gateway = w.gateway
   and s.preapproval_id = w.event_id
),
webhook_rollup as (
  select business_id, count(*) filter (where received_at >= timezone('utc', now()) - interval '7 days')::bigint as webhook_events_7d
  from webhook_map
  group by business_id
)
select
  b.id as business_id,
  b.name as business_name,
  b.slug as business_slug,
  b.phone,
  b.timezone,
  b.billing_status,
  b.billing_mode,
  b.billing_day,
  b.next_due_at,
  b.grace_until,
  b.last_paid_at,
  b.plan_id,
  pl.name as plan_name,
  pl.slug as plan_slug,
  pl.price_cents as plan_price_cents,
  pl.max_customers,
  pl.max_professionals,
  pl.max_appointments_per_month,
  coalesce(cr.total_customers, 0) as total_customers,
  coalesce(pr.total_professionals_active, 0) as total_professionals_active,
  coalesce(sr.total_services_active, 0) as total_services_active,
  coalesce(ar.appointments_this_month, 0) as appointments_this_month,
  coalesce(ar.appointments_30d, 0) as appointments_30d,
  coalesce(ar.completed_appointments_30d, 0) as completed_appointments_30d,
  coalesce(ar.no_show_30d, 0) as no_show_30d,
  coalesce(rr.active_recurring_count, 0) as active_recurring_count,
  coalesce(ss.sessions_open_count, 0) as sessions_open_count,
  coalesce(py.total_revenue_received_cents, 0) as total_revenue_received_cents,
  coalesce(py.revenue_received_this_month_cents, 0) as revenue_received_this_month_cents,
  coalesce(py.revenue_pending_cents, 0) as revenue_pending_cents,
  coalesce(py.revenue_overdue_cents, 0) as revenue_overdue_cents,
  ar.last_appointment_at,
  ls.latest_subscription_status,
  ls.cancel_at_period_end,
  ls.cancel_requested_at,
  ls.current_period_end_at,
  ls.cancel_reason,
  ls.cancel_reason_details,
  coalesce(er.billing_email_processing_count, 0) as billing_email_processing_count,
  coalesce(wr.webhook_events_7d, 0) as webhook_events_7d,
  b.created_at
from public.businesses b
left join public.billing_plans pl on pl.id = b.plan_id
left join customer_rollup cr on cr.business_id = b.id
left join professional_rollup pr on pr.business_id = b.id
left join service_rollup sr on sr.business_id = b.id
left join appointment_rollup ar on ar.business_id = b.id
left join recurring_rollup rr on rr.business_id = b.id
left join session_rollup ss on ss.business_id = b.id
left join payment_rollup py on py.business_id = b.id
left join latest_subscription ls on ls.business_id = b.id
left join email_rollup er on er.business_id = b.id
left join webhook_rollup wr on wr.business_id = b.id;

create or replace view public.admin_churn_risk_v as
with base as (
  select
    bs.business_id,
    bs.business_name,
    bs.billing_status,
    bs.total_professionals_active,
    bs.total_services_active,
    bs.revenue_overdue_cents,
    bs.last_paid_at,
    bs.cancel_requested_at,
    bs.cancel_at_period_end,
    bs.appointments_30d,
    bu.appointments_previous_30d,
    coalesce(
      case when bs.billing_status = 'past_due' then 35 else 0 end, 0
    )
    + case when bs.cancel_requested_at is not null then 25 else 0 end
    + case when coalesce(bs.cancel_at_period_end, false) then 15 else 0 end
    + case when bs.appointments_30d <= 2 then 15 else 0 end
    + case
        when coalesce(bu.appointments_previous_30d, 0) > 0
          and bs.appointments_30d < bu.appointments_previous_30d / 2.0
          then 10
        else 0
      end
    + case when bs.total_professionals_active = 0 then 10 else 0 end
    + case when bs.total_services_active = 0 then 10 else 0 end
    + case when bs.revenue_overdue_cents > 0 then 15 else 0 end
    + case
        when bs.billing_status not in ('trial', 'canceled')
          and (bs.last_paid_at is null or bs.last_paid_at < timezone('utc', now()) - interval '45 days')
          then 10
        else 0
      end as risk_score,
    array_remove(array[
      case when bs.billing_status = 'past_due' then 'billing_status_past_due' end,
      case when bs.cancel_requested_at is not null then 'cancel_requested' end,
      case when coalesce(bs.cancel_at_period_end, false) then 'cancel_at_period_end' end,
      case when bs.appointments_30d <= 2 then 'low_recent_usage' end,
      case
        when coalesce(bu.appointments_previous_30d, 0) > 0
          and bs.appointments_30d < bu.appointments_previous_30d / 2.0
          then 'usage_drop'
      end,
      case when bs.total_professionals_active = 0 then 'no_active_professionals' end,
      case when bs.total_services_active = 0 then 'no_active_services' end,
      case when bs.revenue_overdue_cents > 0 then 'overdue_payment' end,
      case
        when bs.billing_status not in ('trial', 'canceled')
          and (bs.last_paid_at is null or bs.last_paid_at < timezone('utc', now()) - interval '45 days')
          then 'no_recent_payment'
      end
    ], null) as reasons
  from public.admin_business_summary_v bs
  left join public.admin_business_usage_v bu on bu.business_id = bs.business_id
)
select
  business_id,
  business_name,
  billing_status,
  least(risk_score, 100) as risk_score,
  case
    when least(risk_score, 100) >= 75 then 'critico'
    when least(risk_score, 100) >= 50 then 'alto'
    when least(risk_score, 100) >= 25 then 'medio'
    else 'baixo'
  end as risk_level,
  to_jsonb(reasons) as reasons
from base;

create or replace function public.admin_dashboard_overview()
returns table (
  total_businesses bigint,
  active_businesses bigint,
  trial_businesses bigint,
  past_due_businesses bigint,
  canceled_businesses bigint,
  cancellation_requested_businesses bigint,
  estimated_mrr_cents bigint,
  revenue_received_this_month_cents bigint,
  revenue_pending_cents bigint,
  revenue_overdue_cents bigint,
  total_customers bigint,
  total_professionals_active bigint,
  total_services_active bigint,
  appointments_today bigint,
  appointments_this_month bigint,
  open_sessions bigint,
  active_recurring bigint
)
language sql
stable
as $$
  select
    count(*)::bigint as total_businesses,
    count(*) filter (where billing_status = 'active')::bigint as active_businesses,
    count(*) filter (where billing_status = 'trial')::bigint as trial_businesses,
    count(*) filter (where billing_status = 'past_due')::bigint as past_due_businesses,
    count(*) filter (where billing_status = 'canceled')::bigint as canceled_businesses,
    count(*) filter (where cancel_requested_at is not null)::bigint as cancellation_requested_businesses,
    coalesce(sum(plan_price_cents) filter (where billing_status in ('active', 'trial', 'past_due')), 0)::bigint as estimated_mrr_cents,
    coalesce(sum(revenue_received_this_month_cents), 0)::bigint as revenue_received_this_month_cents,
    coalesce(sum(revenue_pending_cents), 0)::bigint as revenue_pending_cents,
    coalesce(sum(revenue_overdue_cents), 0)::bigint as revenue_overdue_cents,
    coalesce(sum(total_customers), 0)::bigint as total_customers,
    coalesce(sum(total_professionals_active), 0)::bigint as total_professionals_active,
    coalesce(sum(total_services_active), 0)::bigint as total_services_active,
    (
      select count(*)::bigint
      from public.appointments a
      join public.businesses b on b.id = a.business_id
      where (a.start_datetime at time zone b.timezone)::date = (timezone(b.timezone, now()))::date
    ) as appointments_today,
    coalesce(sum(appointments_this_month), 0)::bigint as appointments_this_month,
    coalesce(sum(sessions_open_count), 0)::bigint as open_sessions,
    coalesce(sum(active_recurring_count), 0)::bigint as active_recurring
  from public.admin_business_summary_v;
$$;

create or replace function public.admin_revenue_by_month(p_start date, p_end date)
returns table (
  month_start date,
  received_cents bigint,
  pending_cents bigint,
  overdue_cents bigint
)
language sql
stable
as $$
  with months as (
    select generate_series(date_trunc('month', p_start)::date, date_trunc('month', p_end)::date, interval '1 month')::date as month_start
  )
  select
    m.month_start,
    coalesce(sum(p.amount_cents) filter (
      where date_trunc('month', coalesce(p.paid_at, p.created_at))::date = m.month_start
        and (p.paid_at is not null or lower(coalesce(p.status, '')) in ('paid', 'approved'))
    ), 0)::bigint as received_cents,
    coalesce(sum(p.amount_cents) filter (
      where p.due_at is not null
        and date_trunc('month', p.due_at)::date = m.month_start
        and p.paid_at is null
        and p.due_at >= timezone('utc', now())
        and lower(coalesce(p.status, '')) not in ('paid', 'approved', 'cancelled', 'canceled', 'refunded')
    ), 0)::bigint as pending_cents,
    coalesce(sum(p.amount_cents) filter (
      where p.due_at is not null
        and date_trunc('month', p.due_at)::date = m.month_start
        and p.paid_at is null
        and p.due_at < timezone('utc', now())
        and lower(coalesce(p.status, '')) not in ('paid', 'approved', 'cancelled', 'canceled', 'refunded')
    ), 0)::bigint as overdue_cents
  from months m
  left join public.billing_payments p on true
  group by m.month_start
  order by m.month_start;
$$;

create or replace function public.admin_business_growth(p_start date, p_end date)
returns table (
  month_start date,
  businesses_created bigint,
  cumulative_businesses bigint
)
language sql
stable
as $$
  with months as (
    select generate_series(date_trunc('month', p_start)::date, date_trunc('month', p_end)::date, interval '1 month')::date as month_start
  ),
  counts as (
    select
      m.month_start,
      count(b.id)::bigint as businesses_created
    from months m
    left join public.businesses b
      on date_trunc('month', b.created_at)::date = m.month_start
    group by m.month_start
  )
  select
    month_start,
    businesses_created,
    sum(businesses_created) over (order by month_start)::bigint as cumulative_businesses
  from counts
  order by month_start;
$$;

create or replace function public.admin_top_businesses_by_usage(p_limit int default 10)
returns table (
  business_id uuid,
  business_name text,
  appointments_30d bigint,
  customers_30d bigint,
  active_professionals bigint,
  usage_growth_ratio numeric
)
language sql
stable
as $$
  select
    business_id,
    business_name,
    appointments_30d,
    customers_30d,
    active_professionals,
    usage_growth_ratio
  from public.admin_business_usage_v
  order by appointments_30d desc, customers_30d desc, business_name asc
  limit greatest(coalesce(p_limit, 10), 1);
$$;

create or replace function public.admin_top_businesses_by_revenue(p_limit int default 10)
returns table (
  business_id uuid,
  business_name text,
  revenue_received_this_month_cents bigint,
  total_revenue_received_cents bigint
)
language sql
stable
as $$
  select
    business_id,
    business_name,
    revenue_received_this_month_cents,
    total_revenue_received_cents
  from public.admin_business_summary_v
  order by revenue_received_this_month_cents desc, total_revenue_received_cents desc, business_name asc
  limit greatest(coalesce(p_limit, 10), 1);
$$;

create or replace function public.admin_companies_at_risk()
returns table (
  business_id uuid,
  business_name text,
  risk_level text,
  risk_score integer,
  reasons jsonb
)
language sql
stable
as $$
  select
    business_id,
    business_name,
    risk_level,
    risk_score,
    reasons
  from public.admin_churn_risk_v
  where risk_level in ('alto', 'critico')
  order by risk_score desc, business_name asc;
$$;

create or replace function public.admin_plan_usage(p_business_id uuid)
returns table (
  business_id uuid,
  plan_name text,
  max_customers integer,
  max_professionals integer,
  max_appointments_per_month integer,
  total_customers bigint,
  total_professionals_active bigint,
  appointments_this_month bigint,
  customers_usage_pct numeric,
  professionals_usage_pct numeric,
  appointments_usage_pct numeric,
  is_over_customer_limit boolean,
  is_over_professional_limit boolean,
  is_over_appointment_limit boolean
)
language sql
stable
as $$
  select
    business_id,
    plan_name,
    max_customers,
    max_professionals,
    max_appointments_per_month,
    total_customers,
    total_professionals_active,
    appointments_this_month,
    case when max_customers is not null and max_customers > 0 then round(total_customers::numeric / max_customers::numeric, 4) else null end as customers_usage_pct,
    case when max_professionals is not null and max_professionals > 0 then round(total_professionals_active::numeric / max_professionals::numeric, 4) else null end as professionals_usage_pct,
    case when max_appointments_per_month is not null and max_appointments_per_month > 0 then round(appointments_this_month::numeric / max_appointments_per_month::numeric, 4) else null end as appointments_usage_pct,
    case when max_customers is not null and total_customers > max_customers then true else false end as is_over_customer_limit,
    case when max_professionals is not null and total_professionals_active > max_professionals then true else false end as is_over_professional_limit,
    case when max_appointments_per_month is not null and appointments_this_month > max_appointments_per_month then true else false end as is_over_appointment_limit
  from public.admin_business_summary_v
  where business_id = p_business_id;
$$;

create or replace function public.admin_business_detail_metrics(p_business_id uuid)
returns table (
  business_id uuid,
  total_customers bigint,
  total_professionals_active bigint,
  total_services_active bigint,
  appointments_30d bigint,
  completed_appointments_30d bigint,
  no_show_30d bigint,
  revenue_received_this_month_cents bigint,
  revenue_overdue_cents bigint,
  sessions_open_count bigint,
  active_recurring_count bigint,
  churn_risk_level text,
  churn_score integer
)
language sql
stable
as $$
  select
    bs.business_id,
    bs.total_customers,
    bs.total_professionals_active,
    bs.total_services_active,
    bs.appointments_30d,
    bs.completed_appointments_30d,
    bs.no_show_30d,
    bs.revenue_received_this_month_cents,
    bs.revenue_overdue_cents,
    bs.sessions_open_count,
    bs.active_recurring_count,
    cr.risk_level as churn_risk_level,
    cr.risk_score as churn_score
  from public.admin_business_summary_v bs
  left join public.admin_churn_risk_v cr on cr.business_id = bs.business_id
  where bs.business_id = p_business_id;
$$;
