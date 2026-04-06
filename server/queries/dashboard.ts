import "server-only";
import { endOfMonth, format, startOfMonth, subMonths } from "date-fns";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";

type DashboardOverview = Database["public"]["Functions"]["admin_dashboard_overview"]["Returns"][number];
type RevenueMonth = Database["public"]["Functions"]["admin_revenue_by_month"]["Returns"][number];
type GrowthMonth = Database["public"]["Functions"]["admin_business_growth"]["Returns"][number];
type TopUsage = Database["public"]["Functions"]["admin_top_businesses_by_usage"]["Returns"][number];
type TopRevenue = Database["public"]["Functions"]["admin_top_businesses_by_revenue"]["Returns"][number];
type RiskCompany = Database["public"]["Functions"]["admin_companies_at_risk"]["Returns"][number];
type BusinessSummary = Database["public"]["Views"]["admin_business_summary_v"]["Row"];
type BusinessUsage = Database["public"]["Views"]["admin_business_usage_v"]["Row"];
type PaymentSummary = Database["public"]["Views"]["admin_payments_summary_v"]["Row"];
type SessionSummary = Database["public"]["Views"]["admin_sessions_summary_v"]["Row"];
type AppointmentStatusRow = Pick<Database["public"]["Tables"]["appointments"]["Row"], "status" | "start_datetime">;
type CustomerCreatedRow = Pick<Database["public"]["Tables"]["customers"]["Row"], "created_at">;
type BillingEmailProcessingRow = Pick<
  Database["public"]["Tables"]["billing_email_events"]["Row"],
  "id" | "company_id" | "event_type" | "recipient_email" | "created_at" | "status"
> & {
  business_name: string;
};
type RecentWebhookRow = Pick<
  Database["public"]["Tables"]["webhook_events"]["Row"],
  "id" | "gateway" | "event_id" | "type" | "received_at"
>;
type NamedValue = {
  name: string;
  value: number;
};
type RankingValue = {
  business_id: string;
  business_name: string;
  value: number | string | null;
};
type CustomerPeriod = {
  period: string;
  total: number;
};

export type DashboardData = {
  totals: {
    overview: DashboardOverview | null;
    usageHealthScore: number;
    averageRevenuePerBusiness: number;
  };
  charts: {
    revenue: RevenueMonth[];
    growth: GrowthMonth[];
    revenueByPlan: NamedValue[];
    billingDistribution: NamedValue[];
    appointmentsByStatus: NamedValue[];
    customersByPeriod: CustomerPeriod[];
    topBusinessesByAppointments: RankingValue[];
  };
  rankings: {
    topByUsage: TopUsage[];
    topByRevenue: TopRevenue[];
    topByCustomers: RankingValue[];
    topByGrowth: RankingValue[];
    highestNoShow: RankingValue[];
    inactiveBusinesses: RankingValue[];
    atRisk: RiskCompany[];
  };
  alerts: {
    overduePayments: PaymentSummary[];
    cancellationRequested: BusinessSummary[];
    cancelAtPeriodEnd: BusinessSummary[];
    abovePlanLimit: BusinessSummary[];
    withoutProfessionals: BusinessSummary[];
    withoutServices: BusinessSummary[];
    longOpenSessions: SessionSummary[];
    billingEmailsProcessing: BillingEmailProcessingRow[];
    recentWebhooks: RecentWebhookRow[];
  };
};

function sumBy<T>(items: T[], selector: (item: T) => number) {
  return items.reduce((total, item) => total + selector(item), 0);
}

function groupByMonth(items: string[]): CustomerPeriod[] {
  const grouped = new Map<string, number>();

  for (const value of items) {
    const key = format(new Date(value), "yyyy-MM");
    grouped.set(key, (grouped.get(key) ?? 0) + 1);
  }

  return Array.from(grouped.entries())
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([period, total]) => ({ period, total }));
}

export async function getDashboardData(): Promise<DashboardData> {
  const admin = createAdminSupabaseClient();
  const rangeStart = startOfMonth(subMonths(new Date(), 11));
  const rangeEnd = endOfMonth(new Date());
  const startDate = format(rangeStart, "yyyy-MM-dd");
  const endDate = format(rangeEnd, "yyyy-MM-dd");

  const [
    overviewResult,
    revenueResult,
    growthResult,
    topUsageResult,
    topRevenueResult,
    riskResult,
    businessSummaryResult,
    businessUsageResult,
    appointmentsResult,
    customersResult,
    overduePaymentsResult,
    longOpenSessionsResult,
    emailProcessingResult,
    webhooksResult,
  ] = await Promise.all([
    admin.rpc("admin_dashboard_overview"),
    admin.rpc("admin_revenue_by_month", { p_start: startDate, p_end: endDate }),
    admin.rpc("admin_business_growth", { p_start: startDate, p_end: endDate }),
    admin.rpc("admin_top_businesses_by_usage", { p_limit: 5 }),
    admin.rpc("admin_top_businesses_by_revenue", { p_limit: 5 }),
    admin.rpc("admin_companies_at_risk"),
    admin.from("admin_business_summary_v").select("*"),
    admin
      .from("admin_business_usage_v")
      .select("*")
      .order("usage_growth_ratio", { ascending: false, nullsFirst: false })
      .limit(5),
    admin
      .from("appointments")
      .select("status, start_datetime")
      .gte("start_datetime", startOfMonth(new Date()).toISOString()),
    admin.from("customers").select("created_at").gte("created_at", rangeStart.toISOString()),
    admin
      .from("admin_payments_summary_v")
      .select("*")
      .eq("is_overdue", true)
      .order("due_at", { ascending: true })
      .limit(5),
    admin
      .from("admin_sessions_summary_v")
      .select("*")
      .eq("status", "OPEN")
      .order("updated_at", { ascending: true })
      .limit(5),
    admin
      .from("billing_email_events")
      .select("id, company_id, event_type, recipient_email, created_at, status")
      .eq("status", "processing")
      .order("created_at", { ascending: true })
      .limit(5),
    admin
      .from("webhook_events")
      .select("id, gateway, event_id, type, received_at")
      .order("received_at", { ascending: false })
      .limit(5),
  ]);

  if (overviewResult.error) throw overviewResult.error;
  if (revenueResult.error) throw revenueResult.error;
  if (growthResult.error) throw growthResult.error;
  if (topUsageResult.error) throw topUsageResult.error;
  if (topRevenueResult.error) throw topRevenueResult.error;
  if (riskResult.error) throw riskResult.error;
  if (businessSummaryResult.error) throw businessSummaryResult.error;
  if (businessUsageResult.error) throw businessUsageResult.error;
  if (appointmentsResult.error) throw appointmentsResult.error;
  if (customersResult.error) throw customersResult.error;
  if (overduePaymentsResult.error) throw overduePaymentsResult.error;
  if (longOpenSessionsResult.error) throw longOpenSessionsResult.error;
  if (emailProcessingResult.error) throw emailProcessingResult.error;
  if (webhooksResult.error) throw webhooksResult.error;

  const overviewRows = (overviewResult.data ?? []) as DashboardOverview[];
  const overview = overviewRows[0] ?? null;
  const businesses = (businessSummaryResult.data ?? []) as BusinessSummary[];
  const growth = (growthResult.data ?? []) as GrowthMonth[];
  const revenue = (revenueResult.data ?? []) as RevenueMonth[];
  const topUsage = (topUsageResult.data ?? []) as TopUsage[];
  const topRevenue = (topRevenueResult.data ?? []) as TopRevenue[];
  const riskCompanies = (riskResult.data ?? []) as RiskCompany[];
  const businessGrowth = (businessUsageResult.data ?? []) as BusinessUsage[];
  const appointments = (appointmentsResult.data ?? []) as AppointmentStatusRow[];
  const customerCreated = (customersResult.data ?? []) as CustomerCreatedRow[];
  const overduePayments = (overduePaymentsResult.data ?? []) as PaymentSummary[];
  const longOpenSessions = (longOpenSessionsResult.data ?? []) as SessionSummary[];
  const emailProcessing = (emailProcessingResult.data ?? []) as Omit<BillingEmailProcessingRow, "business_name">[];
  const recentWebhooks = (webhooksResult.data ?? []) as RecentWebhookRow[];
  const businessMap = new Map(
    businesses.map((item: BusinessSummary) => [item.business_id, item.business_name]),
  );

  const revenueByPlanMap = businesses.reduce((map, item: BusinessSummary) => {
    const label = item.plan_name ?? "Sem plano";
    map.set(label, (map.get(label) ?? 0) + (item.revenue_received_this_month_cents ?? 0));
    return map;
  }, new Map<string, number>());
  const revenueByPlan = Array.from(revenueByPlanMap.entries()).map(([name, value]) => ({ name, value }));

  const billingDistributionMap = businesses.reduce((map, item: BusinessSummary) => {
    const label = item.billing_status ?? "unknown";
    map.set(label, (map.get(label) ?? 0) + 1);
    return map;
  }, new Map<string, number>());
  const billingDistribution = Array.from(billingDistributionMap.entries()).map(([name, value]) => ({
    name,
    value,
  }));

  const appointmentsByStatusMap = appointments.reduce((map, item: AppointmentStatusRow) => {
    map.set(item.status, (map.get(item.status) ?? 0) + 1);
    return map;
  }, new Map<string, number>());
  const appointmentsByStatus = Array.from(appointmentsByStatusMap.entries()).map(([name, value]) => ({
    name,
    value,
  }));

  const customersByPeriod = groupByMonth(
    customerCreated.map((item: CustomerCreatedRow) => item.created_at),
  );

  const rankings = {
    topByUsage: topUsage,
    topByRevenue: topRevenue,
    topByCustomers: [...businesses]
      .sort((a, b) => (b.total_customers ?? 0) - (a.total_customers ?? 0))
      .slice(0, 5)
      .map((item: BusinessSummary) => ({
        business_id: item.business_id,
        business_name: item.business_name,
        value: item.total_customers,
      })),
    topByGrowth: businessGrowth
      .filter((item: BusinessUsage) => item.usage_growth_ratio !== null)
      .slice(0, 5)
      .map((item: BusinessUsage) => ({
        business_id: item.business_id,
        business_name: item.business_name,
        value: item.usage_growth_ratio,
      })),
    highestNoShow: [...businesses]
      .sort((a, b) => (b.no_show_30d ?? 0) - (a.no_show_30d ?? 0))
      .slice(0, 5)
      .map((item: BusinessSummary) => ({
        business_id: item.business_id,
        business_name: item.business_name,
        value: item.no_show_30d,
      })),
    inactiveBusinesses: [...businesses]
      .sort((a, b) => {
        if (!a.last_appointment_at) return -1;
        if (!b.last_appointment_at) return 1;
        return new Date(a.last_appointment_at).getTime() - new Date(b.last_appointment_at).getTime();
      })
      .slice(0, 5)
      .map((item: BusinessSummary) => ({
        business_id: item.business_id,
        business_name: item.business_name,
        value: item.last_appointment_at,
      })),
    atRisk: riskCompanies.slice(0, 5),
  };

  const alerts = {
    overduePayments,
    cancellationRequested: businesses.filter((item: BusinessSummary) => item.cancel_requested_at).slice(0, 5),
    cancelAtPeriodEnd: businesses.filter((item: BusinessSummary) => item.cancel_at_period_end).slice(0, 5),
    abovePlanLimit: businesses
      .filter(
        (item: BusinessSummary) =>
          (item.max_customers && item.total_customers > item.max_customers) ||
          (item.max_professionals && item.total_professionals_active > item.max_professionals) ||
          (item.max_appointments_per_month &&
            item.appointments_this_month > item.max_appointments_per_month),
      )
      .slice(0, 5),
    withoutProfessionals: businesses
      .filter((item: BusinessSummary) => item.total_professionals_active === 0)
      .slice(0, 5),
    withoutServices: businesses.filter((item: BusinessSummary) => item.total_services_active === 0).slice(0, 5),
    longOpenSessions,
    billingEmailsProcessing: emailProcessing.map((item) => ({
      ...item,
      business_name: businessMap.get(item.company_id) ?? "Empresa nÃ£o identificada",
    })),
    recentWebhooks,
  };

  const topBusinessesByAppointments = [...businesses]
    .sort((a, b) => (b.appointments_this_month ?? 0) - (a.appointments_this_month ?? 0))
    .slice(0, 5)
    .map((item: BusinessSummary) => ({
      business_id: item.business_id,
      business_name: item.business_name,
      value: item.appointments_this_month,
    }));

  const totals = {
    overview,
    usageHealthScore:
      businesses.length > 0
        ? Math.round(
            sumBy(businesses, (item: BusinessSummary) => Math.max(0, 100 - (item.no_show_30d ?? 0) * 5)) /
              businesses.length,
          )
        : 0,
    averageRevenuePerBusiness:
      businesses.length > 0
        ? Math.round(
            sumBy(businesses, (item: BusinessSummary) => item.total_revenue_received_cents ?? 0) /
              businesses.length,
          )
        : 0,
  };

  return {
    totals,
    charts: {
      revenue,
      growth,
      revenueByPlan,
      billingDistribution,
      appointmentsByStatus,
      customersByPeriod,
      topBusinessesByAppointments,
    },
    rankings,
    alerts,
  };
}
