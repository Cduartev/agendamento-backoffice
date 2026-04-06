import "server-only";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";

type AppointmentSummary = Database["public"]["Views"]["admin_appointments_summary_v"]["Row"];
type SessionRow = Database["public"]["Tables"]["sessions"]["Row"];
type SessionNoteRow = Database["public"]["Tables"]["session_notes"]["Row"];
type AuditLogRow = Database["public"]["Tables"]["admin_audit_logs"]["Row"];
type AppointmentDetailResult = {
  appointment: AppointmentSummary;
  session: SessionRow | null;
  sessionNotes: SessionNoteRow[];
  auditLogs: AuditLogRow[];
};

type AppointmentListParams = {
  page?: string;
  pageSize?: string;
  q?: string;
  business_id?: string;
  professional_id?: string;
  status?: string;
  sort?: string;
  order?: string;
};

const SORT_FIELDS = new Set(["created_at", "start_datetime", "end_datetime", "customer_name", "business_name"]);

export async function getAppointmentsPage(searchParams: AppointmentListParams) {
  const admin = createAdminSupabaseClient();
  const page = Number(searchParams.page ?? 1);
  const pageSize = Number(searchParams.pageSize ?? 20);
  const sort = SORT_FIELDS.has(searchParams.sort ?? "") ? searchParams.sort! : "start_datetime";
  const ascending = searchParams.order === "asc";
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = admin
    .from("admin_appointments_summary_v")
    .select("*", { count: "exact" })
    .order(sort, { ascending })
    .range(from, to);

  if (searchParams.q) {
    const q = searchParams.q.replaceAll(",", " ");
    query = query.or(`customer_name.ilike.%${q}%,customer_email.ilike.%${q}%,customer_phone.ilike.%${q}%`);
  }

  if (searchParams.business_id) query = query.eq("business_id", searchParams.business_id);
  if (searchParams.professional_id) query = query.eq("professional_id", searchParams.professional_id);
  if (searchParams.status) query = query.eq("status", searchParams.status);

  const { data, count, error } = await query;
  if (error) throw error;

  return {
    data: (data ?? []) as AppointmentSummary[],
    count: count ?? 0,
    page,
    pageSize,
  };
}

export async function getAppointmentDetail(id: string): Promise<AppointmentDetailResult> {
  const admin = createAdminSupabaseClient();

  const [appointmentResult, sessionResult, auditResult] = await Promise.all([
    admin.from("admin_appointments_summary_v").select("*").eq("appointment_id", id).maybeSingle(),
    admin.from("sessions").select("*").eq("appointment_id", id).maybeSingle(),
    admin
      .from("admin_audit_logs")
      .select("*")
      .eq("entity_type", "appointment")
      .eq("entity_id", id)
      .order("created_at", { ascending: false }),
  ]);

  if (appointmentResult.error) throw appointmentResult.error;
  if (!appointmentResult.data) throw new Error("Agendamento não encontrado.");

  const session = (sessionResult.data ?? null) as SessionRow | null;
  const sessionId = session?.id;
  const { data: sessionNotes } = sessionId
    ? await admin
        .from("session_notes")
        .select("*")
        .eq("session_id", sessionId)
        .order("created_at", { ascending: false })
    : { data: [] };

  return {
    appointment: appointmentResult.data as AppointmentSummary,
    session,
    sessionNotes: (sessionNotes ?? []) as SessionNoteRow[],
    auditLogs: (auditResult.data ?? []) as AuditLogRow[],
  };
}
