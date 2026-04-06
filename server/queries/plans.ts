import "server-only";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";

type PlanRow = Database["public"]["Tables"]["billing_plans"]["Row"] & {
  businesses_count: number;
  estimated_revenue_cents: number;
};
type BusinessPlanSummary = Pick<
  Database["public"]["Views"]["admin_business_summary_v"]["Row"],
  "plan_id" | "plan_price_cents"
>;

export async function getPlansPage() {
  const admin = createAdminSupabaseClient();
  const [{ data: plans, error: plansError }, { data: businesses, error: businessesError }] =
    await Promise.all([
      admin.from("billing_plans").select("*").order("price_cents", { ascending: true }),
      admin.from("admin_business_summary_v").select("plan_id, plan_price_cents"),
    ]);

  if (plansError) throw plansError;
  if (businessesError) throw businessesError;

  const grouped = new Map<string, { businesses_count: number; estimated_revenue_cents: number }>();
  const businessRows = (businesses ?? []) as BusinessPlanSummary[];
  const planRows = (plans ?? []) as Database["public"]["Tables"]["billing_plans"]["Row"][];

  for (const business of businessRows) {
    if (!business.plan_id) continue;
    const current = grouped.get(business.plan_id) ?? {
      businesses_count: 0,
      estimated_revenue_cents: 0,
    };
    current.businesses_count += 1;
    current.estimated_revenue_cents += business.plan_price_cents ?? 0;
    grouped.set(business.plan_id, current);
  }

  return planRows.map((plan: Database["public"]["Tables"]["billing_plans"]["Row"]) => ({
    ...plan,
    businesses_count: grouped.get(plan.id)?.businesses_count ?? 0,
    estimated_revenue_cents: grouped.get(plan.id)?.estimated_revenue_cents ?? 0,
  })) as PlanRow[];
}
