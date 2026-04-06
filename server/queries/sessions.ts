import "server-only";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";

type SessionSummary = Database["public"]["Views"]["admin_sessions_summary_v"]["Row"];
type SessionNoteRow = Database["public"]["Tables"]["session_notes"]["Row"];
type AppointmentSummary = Database["public"]["Views"]["admin_appointments_summary_v"]["Row"];
type SessionDetailResult = {
  session: SessionSummary;
  notes: SessionNoteRow[];
  appointment: AppointmentSummary | null;
};

type SessionListParams = {
  page?: string;
  pageSize?: string;
  q?: string;
  business_id?: string;
  status?: string;
  sort?: string;
  order?: string;
};

const SORT_FIELDS = new Set(["updated_at", "started_at", "closed_at", "customer_name", "business_name"]);

export async function getSessionsPage(searchParams: SessionListParams) {
  const admin = createAdminSupabaseClient();
  const page = Number(searchParams.page ?? 1);
  const pageSize = Number(searchParams.pageSize ?? 20);
  const sort = SORT_FIELDS.has(searchParams.sort ?? "") ? searchParams.sort! : "updated_at";
  const ascending = searchParams.order === "asc";
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = admin
    .from("admin_sessions_summary_v")
    .select("*", { count: "exact" })
    .order(sort, { ascending })
    .range(from, to);

  if (searchParams.q) {
    const q = searchParams.q.replaceAll(",", " ");
    query = query.or(`customer_name.ilike.%${q}%,business_name.ilike.%${q}%`);
  }

  if (searchParams.business_id) query = query.eq("business_id", searchParams.business_id);
  if (searchParams.status) query = query.eq("status", searchParams.status);

  const { data, count, error } = await query;
  if (error) throw error;

  return {
    data: (data ?? []) as SessionSummary[],
    count: count ?? 0,
    page,
    pageSize,
  };
}

export async function getSessionDetail(id: string): Promise<SessionDetailResult> {
  const admin = createAdminSupabaseClient();

  const [sessionResult, notesResult, appointmentResult] = await Promise.all([
    admin.from("admin_sessions_summary_v").select("*").eq("session_id", id).maybeSingle(),
    admin.from("session_notes").select("*").eq("session_id", id).order("created_at", { ascending: false }),
    admin.from("sessions").select("appointment_id").eq("id", id).maybeSingle(),
  ]);

  if (sessionResult.error) throw sessionResult.error;
  if (!sessionResult.data) throw new Error("Sessão não encontrada.");

  const appointmentId = appointmentResult.data?.appointment_id;
  const { data: appointment } = appointmentId
    ? await admin.from("admin_appointments_summary_v").select("*").eq("appointment_id", appointmentId).maybeSingle()
    : { data: null };

  return {
    session: sessionResult.data as SessionSummary,
    notes: (notesResult.data ?? []) as SessionNoteRow[],
    appointment: (appointment ?? null) as AppointmentSummary | null,
  };
}
