import "server-only";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";
import type { ChurnRiskLevel } from "@/types/admin";

type BusinessSummary = Database["public"]["Views"]["admin_business_summary_v"]["Row"];
type ChurnRisk = Database["public"]["Views"]["admin_churn_risk_v"]["Row"];
type PaymentSummary = Database["public"]["Views"]["admin_payments_summary_v"]["Row"];
type SubscriptionSummary = Database["public"]["Views"]["admin_subscriptions_summary_v"]["Row"];
type AppointmentSummary = Database["public"]["Views"]["admin_appointments_summary_v"]["Row"];
type SessionSummary = Database["public"]["Views"]["admin_sessions_summary_v"]["Row"];
type ProfessionalSummary = Database["public"]["Views"]["admin_professional_summary_v"]["Row"];
type ServiceSummary = Database["public"]["Views"]["admin_service_summary_v"]["Row"];
type InternalNoteRow = Pick<
  Database["public"]["Tables"]["admin_internal_notes"]["Row"],
  "id" | "note" | "created_at" | "created_by"
>;
type CustomerLookup = Pick<Database["public"]["Tables"]["customers"]["Row"], "id" | "name" | "email" | "phone">;
type CustomerBusinessLink = Pick<
  Database["public"]["Tables"]["customer_businesses"]["Row"],
  "customer_id" | "first_visit_at" | "last_visit_at" | "visit_count" | "total_spent_cents"
>;
type RecurringBusinessRow = Pick<
  Database["public"]["Tables"]["recurring_appointments"]["Row"],
  "id" | "customer_id" | "service_id" | "weekday" | "preferred_time" | "frequency" | "is_active" | "created_by" | "notes" | "created_at"
>;
type AnamneseBusinessRow = Pick<
  Database["public"]["Tables"]["anamnese_versions"]["Row"],
  "id" | "customer_id" | "version" | "is_current" | "created_at" | "updated_at"
>;
type BillingEmailEventRow = Pick<
  Database["public"]["Tables"]["billing_email_events"]["Row"],
  "id" | "event_type" | "recipient_email" | "status" | "sent_at" | "created_at"
>;
type WebhookEventRow = Pick<
  Database["public"]["Tables"]["webhook_events"]["Row"],
  "id" | "gateway" | "event_id" | "type" | "received_at"
>;
type AuditLogRow = Database["public"]["Tables"]["admin_audit_logs"]["Row"];
type BusinessMetricRow = Database["public"]["Functions"]["admin_business_detail_metrics"]["Returns"][number];
type PlanUsageRow = Database["public"]["Functions"]["admin_plan_usage"]["Returns"][number];
type BusinessListItem = BusinessSummary & {
  churn_risk_level: ChurnRiskLevel;
  churn_risk_score: number;
};
type BusinessCustomerDetail = CustomerBusinessLink & { customer: CustomerLookup | null };
type BusinessDetailResult = {
  business: BusinessSummary;
  churn: ChurnRisk | null;
  metrics: BusinessMetricRow | null;
  planUsage: PlanUsageRow | null;
  payments: PaymentSummary[];
  subscriptions: SubscriptionSummary[];
  appointments: AppointmentSummary[];
  sessions: SessionSummary[];
  notes: InternalNoteRow[];
  customers: BusinessCustomerDetail[];
  professionals: ProfessionalSummary[];
  services: ServiceSummary[];
  recurring: RecurringBusinessRow[];
  anamnese: AnamneseBusinessRow[];
  emailEvents: BillingEmailEventRow[];
  webhookEvents: WebhookEventRow[];
  auditLogs: AuditLogRow[];
};

type BusinessListParams = {
  page?: string;
  pageSize?: string;
  q?: string;
  billing_status?: string;
  billing_mode?: string;
  plan?: string;
  sort?: string;
  order?: string;
};

const SORT_FIELDS = new Set([
  "business_name",
  "created_at",
  "appointments_this_month",
  "total_customers",
  "total_revenue_received_cents",
  "revenue_received_this_month_cents",
]);

export async function getBusinessesPage(searchParams: BusinessListParams): Promise<{
  data: BusinessListItem[];
  count: number;
  page: number;
  pageSize: number;
}> {
  const admin = createAdminSupabaseClient();
  const page = Number(searchParams.page ?? 1);
  const pageSize = Number(searchParams.pageSize ?? 20);
  const sort = SORT_FIELDS.has(searchParams.sort ?? "") ? searchParams.sort! : "created_at";
  const ascending = searchParams.order === "asc";
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = admin
    .from("admin_business_summary_v")
    .select("*", { count: "exact" })
    .order(sort, { ascending })
    .range(from, to);

  if (searchParams.q) {
    const q = searchParams.q.replaceAll(",", " ");
    query = query.or(`business_name.ilike.%${q}%,business_slug.ilike.%${q}%,phone.ilike.%${q}%`);
  }

  if (searchParams.billing_status) {
    query = query.eq("billing_status", searchParams.billing_status);
  }

  if (searchParams.billing_mode) {
    query = query.eq("billing_mode", searchParams.billing_mode);
  }

  if (searchParams.plan) {
    query = query.eq("plan_slug", searchParams.plan);
  }

  const { data, count, error } = await query;

  if (error) {
    throw error;
  }

  const rows = (data ?? []) as BusinessSummary[];
  const businessIds = rows.map((item: BusinessSummary) => item.business_id);
  const { data: churnRiskData } = businessIds.length
    ? await admin.from("admin_churn_risk_v").select("*").in("business_id", businessIds)
    : { data: [] };

  const churnRisks = (churnRiskData ?? []) as ChurnRisk[];
  const riskMap = new Map(churnRisks.map((item: ChurnRisk) => [item.business_id, item]));

  return {
    data: rows.map((item: BusinessSummary) => ({
      ...item,
      churn_risk_level: (riskMap.get(item.business_id)?.risk_level ?? "baixo") as ChurnRiskLevel,
      churn_risk_score: riskMap.get(item.business_id)?.risk_score ?? 0,
    })),
    count: count ?? 0,
    page,
    pageSize,
  };
}

export async function getBusinessDetail(id: string): Promise<BusinessDetailResult> {
  const admin = createAdminSupabaseClient();

  const [
    businessResult,
    churnResult,
    metricsResult,
    planUsageResult,
    paymentsResult,
    subscriptionsResult,
    appointmentsResult,
    sessionsResult,
    notesResult,
    customersLinkResult,
    professionalsResult,
    servicesResult,
    recurringResult,
    anamneseResult,
    emailEventsResult,
    webhookEventsResult,
    auditLogsResult,
  ] = await Promise.all([
    admin.from("admin_business_summary_v").select("*").eq("business_id", id).maybeSingle(),
    admin.from("admin_churn_risk_v").select("*").eq("business_id", id).maybeSingle(),
    admin.rpc("admin_business_detail_metrics", { p_business_id: id }),
    admin.rpc("admin_plan_usage", { p_business_id: id }),
    admin
      .from("admin_payments_summary_v")
      .select("*")
      .eq("business_id", id)
      .order("created_at", { ascending: false })
      .limit(10),
    admin
      .from("admin_subscriptions_summary_v")
      .select("*")
      .eq("business_id", id)
      .order("created_at", { ascending: false })
      .limit(5),
    admin
      .from("admin_appointments_summary_v")
      .select("*")
      .eq("business_id", id)
      .order("start_datetime", { ascending: false })
      .limit(10),
    admin
      .from("admin_sessions_summary_v")
      .select("*")
      .eq("business_id", id)
      .order("updated_at", { ascending: false })
      .limit(10),
    admin
      .from("admin_internal_notes")
      .select("id, note, created_at, created_by")
      .eq("business_id", id)
      .order("created_at", { ascending: false }),
    admin
      .from("customer_businesses")
      .select("customer_id, first_visit_at, last_visit_at, visit_count, total_spent_cents")
      .eq("business_id", id)
      .order("last_visit_at", { ascending: false })
      .limit(10),
    admin
      .from("admin_professional_summary_v")
      .select("*")
      .eq("business_id", id)
      .order("appointments_this_month", { ascending: false })
      .limit(10),
    admin
      .from("admin_service_summary_v")
      .select("*")
      .eq("business_id", id)
      .order("total_appointments", { ascending: false })
      .limit(10),
    admin
      .from("recurring_appointments")
      .select("id, customer_id, service_id, weekday, preferred_time, frequency, is_active, created_by, notes, created_at")
      .eq("business_id", id)
      .order("created_at", { ascending: false })
      .limit(10),
    admin
      .from("anamnese_versions")
      .select("id, customer_id, version, is_current, created_at, updated_at")
      .eq("business_id", id)
      .order("updated_at", { ascending: false })
      .limit(10),
    admin
      .from("billing_email_events")
      .select("id, event_type, recipient_email, status, sent_at, created_at")
      .eq("company_id", id)
      .order("created_at", { ascending: false })
      .limit(10),
    admin
      .from("webhook_events")
      .select("id, gateway, event_id, type, received_at")
      .order("received_at", { ascending: false })
      .limit(10),
    admin
      .from("admin_audit_logs")
      .select("*")
      .eq("entity_id", id)
      .eq("entity_type", "business")
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  if (businessResult.error) throw businessResult.error;
  if (!businessResult.data) throw new Error("Empresa nÃ£o encontrada.");

  const customerLinks = (customersLinkResult.data ?? []) as CustomerBusinessLink[];
  const customerIds = customerLinks.map((item: CustomerBusinessLink) => item.customer_id);
  const { data: customerData } = customerIds.length
    ? await admin.from("customers").select("id, name, email, phone").in("id", customerIds)
    : { data: [] };

  const customers = (customerData ?? []) as CustomerLookup[];
  const customerMap = new Map(customers.map((item: CustomerLookup) => [item.id, item]));
  const metricsRows = (metricsResult.data ?? []) as BusinessMetricRow[];
  const planUsageRows = (planUsageResult.data ?? []) as PlanUsageRow[];

  return {
    business: businessResult.data as BusinessSummary,
    churn: (churnResult.data ?? null) as ChurnRisk | null,
    metrics: metricsRows[0] ?? null,
    planUsage: planUsageRows[0] ?? null,
    payments: (paymentsResult.data ?? []) as PaymentSummary[],
    subscriptions: (subscriptionsResult.data ?? []) as SubscriptionSummary[],
    appointments: (appointmentsResult.data ?? []) as AppointmentSummary[],
    sessions: (sessionsResult.data ?? []) as SessionSummary[],
    notes: (notesResult.data ?? []) as InternalNoteRow[],
    customers: customerLinks.map((item: CustomerBusinessLink) => ({
      ...item,
      customer: customerMap.get(item.customer_id) ?? null,
    })),
    professionals: (professionalsResult.data ?? []) as ProfessionalSummary[],
    services: (servicesResult.data ?? []) as ServiceSummary[],
    recurring: (recurringResult.data ?? []) as RecurringBusinessRow[],
    anamnese: (anamneseResult.data ?? []) as AnamneseBusinessRow[],
    emailEvents: (emailEventsResult.data ?? []) as BillingEmailEventRow[],
    webhookEvents: (webhookEventsResult.data ?? []) as WebhookEventRow[],
    auditLogs: (auditLogsResult.data ?? []) as AuditLogRow[],
  };
}
