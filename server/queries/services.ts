import "server-only";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";

type ServiceSummary = Database["public"]["Views"]["admin_service_summary_v"]["Row"];

type ServiceListParams = {
  page?: string;
  pageSize?: string;
  q?: string;
  business_id?: string;
  is_active?: string;
  sort?: string;
  order?: string;
};

const SORT_FIELDS = new Set(["created_at", "price_cents", "duration_minutes", "total_appointments", "service_name"]);

export async function getServicesPage(searchParams: ServiceListParams) {
  const admin = createAdminSupabaseClient();
  const page = Number(searchParams.page ?? 1);
  const pageSize = Number(searchParams.pageSize ?? 20);
  const sort = SORT_FIELDS.has(searchParams.sort ?? "") ? searchParams.sort! : "created_at";
  const ascending = searchParams.order === "asc";
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = admin
    .from("admin_service_summary_v")
    .select("*", { count: "exact" })
    .order(sort, { ascending })
    .range(from, to);

  if (searchParams.q) {
    const q = searchParams.q.replaceAll(",", " ");
    query = query.or(`service_name.ilike.%${q}%,business_name.ilike.%${q}%`);
  }

  if (searchParams.business_id) query = query.eq("business_id", searchParams.business_id);
  if (searchParams.is_active) query = query.eq("is_active", searchParams.is_active === "true");

  const { data, count, error } = await query;
  if (error) throw error;

  return {
    data: (data ?? []) as ServiceSummary[],
    count: count ?? 0,
    page,
    pageSize,
  };
}
