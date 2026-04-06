import "server-only";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";

type ProfessionalSummary = Database["public"]["Views"]["admin_professional_summary_v"]["Row"];
type AvailabilityRow = Database["public"]["Tables"]["professional_availability"]["Row"];
type ProfileRow = Pick<Database["public"]["Tables"]["professionals"]["Row"], "bio" | "photo_url" | "business_id">;
type BusinessLookup = Pick<Database["public"]["Tables"]["businesses"]["Row"], "id" | "name">;
type AppointmentSummary = Database["public"]["Views"]["admin_appointments_summary_v"]["Row"];
type ProfessionalDetailResult = {
  professional: ProfessionalSummary;
  business: BusinessLookup | null;
  profile: ProfileRow | null;
  appointments: AppointmentSummary[];
  availability: AvailabilityRow[];
};

type ProfessionalListParams = {
  page?: string;
  pageSize?: string;
  q?: string;
  business_id?: string;
  is_active?: string;
  sort?: string;
  order?: string;
};

const SORT_FIELDS = new Set(["created_at", "appointments_this_month", "completed_this_month", "professional_name"]);

export async function getProfessionalsPage(searchParams: ProfessionalListParams) {
  const admin = createAdminSupabaseClient();
  const page = Number(searchParams.page ?? 1);
  const pageSize = Number(searchParams.pageSize ?? 20);
  const sort = SORT_FIELDS.has(searchParams.sort ?? "") ? searchParams.sort! : "created_at";
  const ascending = searchParams.order === "asc";
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = admin
    .from("admin_professional_summary_v")
    .select("*", { count: "exact" })
    .order(sort, { ascending })
    .range(from, to);

  if (searchParams.q) {
    const q = searchParams.q.replaceAll(",", " ");
    query = query.or(`professional_name.ilike.%${q}%,email.ilike.%${q}%`);
  }

  if (searchParams.business_id) query = query.eq("business_id", searchParams.business_id);
  if (searchParams.is_active) query = query.eq("is_active", searchParams.is_active === "true");

  const { data, count, error } = await query;
  if (error) throw error;

  return {
    data: (data ?? []) as ProfessionalSummary[],
    count: count ?? 0,
    page,
    pageSize,
  };
}

export async function getProfessionalDetail(id: string): Promise<ProfessionalDetailResult> {
  const admin = createAdminSupabaseClient();

  const [professionalResult, appointmentsResult, availabilityResult, profileResult] = await Promise.all([
    admin.from("admin_professional_summary_v").select("*").eq("professional_id", id).maybeSingle(),
    admin
      .from("admin_appointments_summary_v")
      .select("*")
      .eq("professional_id", id)
      .order("start_datetime", { ascending: false })
      .limit(20),
    admin
      .from("professional_availability")
      .select("*")
      .eq("professional_id", id)
      .order("weekday", { ascending: true }),
    admin.from("professionals").select("bio, photo_url, business_id").eq("id", id).maybeSingle(),
  ]);

  if (professionalResult.error) throw professionalResult.error;
  if (!professionalResult.data) throw new Error("Profissional não encontrado.");

  const profile = (profileResult.data ?? null) as ProfileRow | null;
  const { data: businessData } = profile?.business_id
    ? await admin.from("businesses").select("id, name").eq("id", profile.business_id).maybeSingle()
    : { data: null };

  return {
    professional: professionalResult.data as ProfessionalSummary,
    business: (businessData ?? null) as BusinessLookup | null,
    profile,
    appointments: (appointmentsResult.data ?? []) as AppointmentSummary[],
    availability: (availabilityResult.data ?? []) as AvailabilityRow[],
  };
}
