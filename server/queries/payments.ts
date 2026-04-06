import "server-only";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";

type PaymentSummary = Database["public"]["Views"]["admin_payments_summary_v"]["Row"];

type PaymentListParams = {
  page?: string;
  pageSize?: string;
  q?: string;
  status?: string;
  payment_method?: string;
  billing_mode?: string;
  plan?: string;
  business_id?: string;
  sort?: string;
  order?: string;
};

const SORT_FIELDS = new Set(["created_at", "due_at", "paid_at", "amount_cents", "business_name"]);

export async function getPaymentsPage(searchParams: PaymentListParams) {
  const admin = createAdminSupabaseClient();
  const page = Number(searchParams.page ?? 1);
  const pageSize = Number(searchParams.pageSize ?? 20);
  const sort = SORT_FIELDS.has(searchParams.sort ?? "") ? searchParams.sort! : "created_at";
  const ascending = searchParams.order === "asc";
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = admin
    .from("admin_payments_summary_v")
    .select("*", { count: "exact" })
    .order(sort, { ascending })
    .range(from, to);

  if (searchParams.q) {
    const q = searchParams.q.replaceAll(",", " ");
    query = query.or(`business_name.ilike.%${q}%,gateway_payment_id.ilike.%${q}%`);
  }

  if (searchParams.status) query = query.eq("status", searchParams.status);
  if (searchParams.payment_method) query = query.eq("payment_method", searchParams.payment_method);
  if (searchParams.billing_mode) query = query.eq("billing_mode", searchParams.billing_mode);
  if (searchParams.plan) query = query.eq("plan_slug", searchParams.plan);
  if (searchParams.business_id) query = query.eq("business_id", searchParams.business_id);

  const { data, count, error } = await query;
  if (error) throw error;

  return {
    data: (data ?? []) as PaymentSummary[],
    count: count ?? 0,
    page,
    pageSize,
  };
}
