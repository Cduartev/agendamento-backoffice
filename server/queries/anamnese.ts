import "server-only";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";
import type { PaginatedResult } from "@/types/shared";

type AnamneseRow = Database["public"]["Tables"]["anamnese_versions"]["Row"];
type BusinessLookup = Pick<Database["public"]["Tables"]["businesses"]["Row"], "id" | "name">;
type CustomerLookup = Pick<Database["public"]["Tables"]["customers"]["Row"], "id" | "name">;
type AnamneseListItem = AnamneseRow & {
  business_name: string;
  customer_name: string;
};

type AnamneseListParams = {
  page?: string;
  pageSize?: string;
  business_id?: string;
  customer_id?: string;
  is_current?: string;
};

export async function getAnamnesePage(
  searchParams: AnamneseListParams,
): Promise<PaginatedResult<AnamneseListItem>> {
  const admin = createAdminSupabaseClient();
  const page = Number(searchParams.page ?? 1);
  const pageSize = Number(searchParams.pageSize ?? 20);
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = admin
    .from("anamnese_versions")
    .select("*", { count: "exact" })
    .order("updated_at", { ascending: false })
    .range(from, to);

  if (searchParams.business_id) query = query.eq("business_id", searchParams.business_id);
  if (searchParams.customer_id) query = query.eq("customer_id", searchParams.customer_id);
  if (searchParams.is_current) query = query.eq("is_current", searchParams.is_current === "true");

  const { data, count, error } = await query;
  if (error) throw error;

  const rows = (data ?? []) as AnamneseRow[];
  const businessIds = [...new Set(rows.map((item: AnamneseRow) => item.business_id))];
  const customerIds = [...new Set(rows.map((item: AnamneseRow) => item.customer_id))];

  const [{ data: businessesData }, { data: customersData }] = await Promise.all([
    businessIds.length ? admin.from("businesses").select("id, name").in("id", businessIds) : { data: [] },
    customerIds.length ? admin.from("customers").select("id, name").in("id", customerIds) : { data: [] },
  ]);

  const businesses = (businessesData ?? []) as BusinessLookup[];
  const customers = (customersData ?? []) as CustomerLookup[];
  const businessMap = new Map(businesses.map((item: BusinessLookup) => [item.id, item.name]));
  const customerMap = new Map(customers.map((item: CustomerLookup) => [item.id, item.name]));

  return {
    data: rows.map((item: AnamneseRow) => ({
      ...item,
      business_name: businessMap.get(item.business_id) ?? "-",
      customer_name: customerMap.get(item.customer_id) ?? "-",
    })),
    count: count ?? 0,
    page,
    pageSize,
  };
}
