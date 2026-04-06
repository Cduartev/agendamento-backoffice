import "server-only";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";

type CustomerSummary = Database["public"]["Views"]["admin_customer_summary_v"]["Row"];
type CustomerBusinessLink = Database["public"]["Tables"]["customer_businesses"]["Row"];
type AppointmentSummary = Database["public"]["Views"]["admin_appointments_summary_v"]["Row"];
type SessionSummary = Database["public"]["Views"]["admin_sessions_summary_v"]["Row"];
type RecurringRow = Database["public"]["Tables"]["recurring_appointments"]["Row"];
type AnamneseRow = Database["public"]["Tables"]["anamnese_versions"]["Row"];
type InternalNoteRow = Database["public"]["Tables"]["admin_internal_notes"]["Row"];
type BusinessLookup = Pick<Database["public"]["Tables"]["businesses"]["Row"], "id" | "name" | "slug">;
type CustomerBusinessDetail = CustomerBusinessLink & { business: BusinessLookup | null };
type CustomerDetailResult = {
  customer: CustomerSummary;
  businesses: CustomerBusinessDetail[];
  appointments: AppointmentSummary[];
  recurring: RecurringRow[];
  sessions: SessionSummary[];
  anamnese: AnamneseRow[];
  internalNotes: InternalNoteRow[];
};

type CustomerListParams = {
  page?: string;
  pageSize?: string;
  q?: string;
  business_id?: string;
  sort?: string;
  order?: string;
};

const SORT_FIELDS = new Set(["created_at", "last_visit_at", "visit_count", "total_spent_cents", "customer_name"]);

export async function getCustomersPage(searchParams: CustomerListParams) {
  const admin = createAdminSupabaseClient();
  const page = Number(searchParams.page ?? 1);
  const pageSize = Number(searchParams.pageSize ?? 20);
  const sort = SORT_FIELDS.has(searchParams.sort ?? "") ? searchParams.sort! : "created_at";
  const ascending = searchParams.order === "asc";
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = admin
    .from("admin_customer_summary_v")
    .select("*", { count: "exact" })
    .order(sort, { ascending, nullsFirst: false })
    .range(from, to);

  if (searchParams.q) {
    const q = searchParams.q.replaceAll(",", " ");
    query = query.or(`customer_name.ilike.%${q}%,phone.ilike.%${q}%,email.ilike.%${q}%`);
  }

  if (searchParams.business_id) {
    query = query.eq("primary_business_id", searchParams.business_id);
  }

  const { data, count, error } = await query;
  if (error) throw error;

  return {
    data: (data ?? []) as CustomerSummary[],
    count: count ?? 0,
    page,
    pageSize,
  };
}

export async function getCustomerDetail(id: string): Promise<CustomerDetailResult> {
  const admin = createAdminSupabaseClient();

  const [
    customerResult,
    businessesResult,
    appointmentsResult,
    recurringResult,
    sessionsResult,
    anamneseResult,
    internalNotesResult,
  ] = await Promise.all([
    admin.from("admin_customer_summary_v").select("*").eq("customer_id", id).maybeSingle(),
    admin
      .from("customer_businesses")
      .select("business_id, first_visit_at, last_visit_at, visit_count, total_spent_cents")
      .eq("customer_id", id)
      .order("last_visit_at", { ascending: false }),
    admin
      .from("admin_appointments_summary_v")
      .select("*")
      .eq("customer_id", id)
      .order("start_datetime", { ascending: false })
      .limit(20),
    admin
      .from("recurring_appointments")
      .select("*")
      .eq("customer_id", id)
      .order("created_at", { ascending: false }),
    admin
      .from("admin_sessions_summary_v")
      .select("*")
      .eq("customer_id", id)
      .order("updated_at", { ascending: false })
      .limit(20),
    admin
      .from("anamnese_versions")
      .select("*")
      .eq("customer_id", id)
      .order("updated_at", { ascending: false }),
    admin
      .from("admin_internal_notes")
      .select("*")
      .eq("customer_id", id)
      .order("created_at", { ascending: false }),
  ]);

  if (customerResult.error) throw customerResult.error;
  if (!customerResult.data) throw new Error("Cliente não encontrado.");

  const businessLinks = (businessesResult.data ?? []) as CustomerBusinessLink[];
  const businessIds = businessLinks.map((item: CustomerBusinessLink) => item.business_id);
  const { data: businessesData } = businessIds.length
    ? await admin.from("businesses").select("id, name, slug").in("id", businessIds)
    : { data: [] };

  const businesses = (businessesData ?? []) as BusinessLookup[];
  const businessMap = new Map(businesses.map((item: BusinessLookup) => [item.id, item]));

  return {
    customer: customerResult.data as CustomerSummary,
    businesses: businessLinks.map((item: CustomerBusinessLink) => ({
      ...item,
      business: businessMap.get(item.business_id) ?? null,
    })),
    appointments: (appointmentsResult.data ?? []) as AppointmentSummary[],
    recurring: (recurringResult.data ?? []) as RecurringRow[],
    sessions: (sessionsResult.data ?? []) as SessionSummary[],
    anamnese: (anamneseResult.data ?? []) as AnamneseRow[],
    internalNotes: (internalNotesResult.data ?? []) as InternalNoteRow[],
  };
}
