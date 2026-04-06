import "server-only";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";
import type { PaginatedResult } from "@/types/shared";

type BillingEmailEvent = Database["public"]["Tables"]["billing_email_events"]["Row"];
type BillingEmailEventListItem = BillingEmailEvent & { business_name: string };
type WebhookEvent = Database["public"]["Tables"]["webhook_events"]["Row"];
type BusinessLookup = Pick<Database["public"]["Tables"]["businesses"]["Row"], "id" | "name">;

type EventListParams = {
  page?: string;
  pageSize?: string;
  q?: string;
  status?: string;
  event_type?: string;
  gateway?: string;
};

export async function getBillingEmailEventsPage(
  searchParams: EventListParams,
): Promise<PaginatedResult<BillingEmailEventListItem>> {
  const admin = createAdminSupabaseClient();
  const page = Number(searchParams.page ?? 1);
  const pageSize = Number(searchParams.pageSize ?? 20);
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = admin
    .from("billing_email_events")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (searchParams.q) {
    const q = searchParams.q.replaceAll(",", " ");
    query = query.or(`recipient_email.ilike.%${q}%,event_key.ilike.%${q}%`);
  }
  if (searchParams.status) query = query.eq("status", searchParams.status);
  if (searchParams.event_type) query = query.eq("event_type", searchParams.event_type);

  const { data, count, error } = await query;
  if (error) throw error;

  const rows = (data ?? []) as BillingEmailEvent[];
  const businessIds = [...new Set(rows.map((item: BillingEmailEvent) => item.company_id))];
  const { data: businessesData } = businessIds.length
    ? await admin.from("businesses").select("id, name").in("id", businessIds)
    : { data: [] };
  const businesses = (businessesData ?? []) as BusinessLookup[];
  const businessMap = new Map(businesses.map((item: BusinessLookup) => [item.id, item.name]));

  return {
    data: rows.map((item: BillingEmailEvent) => ({
      ...item,
      business_name: businessMap.get(item.company_id) ?? "-",
    })),
    count: count ?? 0,
    page,
    pageSize,
  };
}

export async function getWebhookEventsPage(
  searchParams: EventListParams,
): Promise<PaginatedResult<WebhookEvent>> {
  const admin = createAdminSupabaseClient();
  const page = Number(searchParams.page ?? 1);
  const pageSize = Number(searchParams.pageSize ?? 20);
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = admin
    .from("webhook_events")
    .select("*", { count: "exact" })
    .order("received_at", { ascending: false })
    .range(from, to);

  if (searchParams.q) {
    const q = searchParams.q.replaceAll(",", " ");
    query = query.or(`event_id.ilike.%${q}%,type.ilike.%${q}%`);
  }
  if (searchParams.gateway) query = query.eq("gateway", searchParams.gateway);
  if (searchParams.event_type) query = query.eq("type", searchParams.event_type);

  const { data, count, error } = await query;
  if (error) throw error;

  return {
    data: (data ?? []) as WebhookEvent[],
    count: count ?? 0,
    page,
    pageSize,
  };
}
