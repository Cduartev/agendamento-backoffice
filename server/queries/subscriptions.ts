import "server-only";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";

type SubscriptionSummary = Database["public"]["Views"]["admin_subscriptions_summary_v"]["Row"];

type SubscriptionListParams = {
  page?: string;
  pageSize?: string;
  q?: string;
  status?: string;
  gateway?: string;
  business_id?: string;
  sort?: string;
  order?: string;
};

const SORT_FIELDS = new Set(["created_at", "started_at", "cancel_requested_at", "current_period_end_at", "business_name"]);

export async function getSubscriptionsPage(searchParams: SubscriptionListParams) {
  const admin = createAdminSupabaseClient();
  const page = Number(searchParams.page ?? 1);
  const pageSize = Number(searchParams.pageSize ?? 20);
  const sort = SORT_FIELDS.has(searchParams.sort ?? "") ? searchParams.sort! : "created_at";
  const ascending = searchParams.order === "asc";
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = admin
    .from("admin_subscriptions_summary_v")
    .select("*", { count: "exact" })
    .order(sort, { ascending })
    .range(from, to);

  if (searchParams.q) {
    const q = searchParams.q.replaceAll(",", " ");
    query = query.or(`business_name.ilike.%${q}%,preapproval_id.ilike.%${q}%`);
  }

  if (searchParams.status) query = query.eq("status", searchParams.status);
  if (searchParams.gateway) query = query.eq("gateway", searchParams.gateway);
  if (searchParams.business_id) query = query.eq("business_id", searchParams.business_id);

  const { data, count, error } = await query;
  if (error) throw error;

  return {
    data: (data ?? []) as SubscriptionSummary[],
    count: count ?? 0,
    page,
    pageSize,
  };
}
