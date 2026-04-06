import "server-only";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";
import type { PaginatedResult } from "@/types/shared";

type RecurringRow = Database["public"]["Tables"]["recurring_appointments"]["Row"];
type BusinessLookup = Pick<Database["public"]["Tables"]["businesses"]["Row"], "id" | "name">;
type CustomerLookup = Pick<Database["public"]["Tables"]["customers"]["Row"], "id" | "name">;
type ServiceLookup = Pick<Database["public"]["Tables"]["services"]["Row"], "id" | "name">;
type RecurringListItem = RecurringRow & {
  business_name: string;
  customer_name: string;
  service_name: string;
};

type RecurringListParams = {
  page?: string;
  pageSize?: string;
  business_id?: string;
  frequency?: string;
  is_active?: string;
  created_by?: string;
};

export async function getRecurringPage(
  searchParams: RecurringListParams,
): Promise<PaginatedResult<RecurringListItem>> {
  const admin = createAdminSupabaseClient();
  const page = Number(searchParams.page ?? 1);
  const pageSize = Number(searchParams.pageSize ?? 20);
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = admin
    .from("recurring_appointments")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (searchParams.business_id) query = query.eq("business_id", searchParams.business_id);
  if (searchParams.frequency) query = query.eq("frequency", searchParams.frequency);
  if (searchParams.is_active) query = query.eq("is_active", searchParams.is_active === "true");
  if (searchParams.created_by) query = query.eq("created_by", searchParams.created_by);

  const { data, count, error } = await query;
  if (error) throw error;

  const rows = (data ?? []) as RecurringRow[];
  const businessIds = [...new Set(rows.map((item: RecurringRow) => item.business_id))];
  const customerIds = [...new Set(rows.map((item: RecurringRow) => item.customer_id))];
  const serviceIds = [...new Set(rows.map((item: RecurringRow) => item.service_id))];

  const [{ data: businessesData }, { data: customersData }, { data: servicesData }] = await Promise.all([
    businessIds.length ? admin.from("businesses").select("id, name").in("id", businessIds) : { data: [] },
    customerIds.length ? admin.from("customers").select("id, name").in("id", customerIds) : { data: [] },
    serviceIds.length ? admin.from("services").select("id, name").in("id", serviceIds) : { data: [] },
  ]);

  const businesses = (businessesData ?? []) as BusinessLookup[];
  const customers = (customersData ?? []) as CustomerLookup[];
  const services = (servicesData ?? []) as ServiceLookup[];
  const businessMap = new Map(businesses.map((item: BusinessLookup) => [item.id, item.name]));
  const customerMap = new Map(customers.map((item: CustomerLookup) => [item.id, item.name]));
  const serviceMap = new Map(services.map((item: ServiceLookup) => [item.id, item.name]));

  return {
    data: rows.map((item: RecurringRow) => ({
      ...item,
      business_name: businessMap.get(item.business_id) ?? "-",
      customer_name: customerMap.get(item.customer_id) ?? "-",
      service_name: serviceMap.get(item.service_id) ?? "-",
    })),
    count: count ?? 0,
    page,
    pageSize,
  };
}
