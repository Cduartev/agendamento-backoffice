import "server-only";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";

type AdminProfile = Database["public"]["Tables"]["admin_profiles"]["Row"];
type AdminAuditLog = Database["public"]["Tables"]["admin_audit_logs"]["Row"];
type AdminDetailResult = {
  admin: AdminProfile;
  auditLogs: AdminAuditLog[];
};

type AdminListParams = {
  page?: string;
  pageSize?: string;
  q?: string;
  role?: string;
  is_active?: string;
  sort?: string;
  order?: string;
};

const SORT_FIELDS = new Set(["created_at", "updated_at", "last_login_at", "name", "email"]);

export async function getAdminsPage(searchParams: AdminListParams) {
  const admin = createAdminSupabaseClient();
  const page = Number(searchParams.page ?? 1);
  const pageSize = Number(searchParams.pageSize ?? 20);
  const sort = SORT_FIELDS.has(searchParams.sort ?? "") ? searchParams.sort! : "created_at";
  const ascending = searchParams.order === "asc";
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = admin
    .from("admin_profiles")
    .select("*", { count: "exact" })
    .order(sort, { ascending })
    .range(from, to);

  if (searchParams.q) {
    const q = searchParams.q.replaceAll(",", " ");
    query = query.or(`name.ilike.%${q}%,email.ilike.%${q}%`);
  }

  if (searchParams.role) query = query.eq("role", searchParams.role);
  if (searchParams.is_active) query = query.eq("is_active", searchParams.is_active === "true");

  const { data, count, error } = await query;
  if (error) throw error;

  return {
    data: (data ?? []) as AdminProfile[],
    count: count ?? 0,
    page,
    pageSize,
  };
}

export async function getAdminDetail(id: string): Promise<AdminDetailResult> {
  const admin = createAdminSupabaseClient();

  const [profileResult, auditLogsResult] = await Promise.all([
    admin.from("admin_profiles").select("*").eq("id", id).maybeSingle(),
    admin
      .from("admin_audit_logs")
      .select("*")
      .eq("admin_user_id", id)
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  if (profileResult.error) throw profileResult.error;
  if (!profileResult.data) throw new Error("Admin não encontrado.");

  return {
    admin: profileResult.data as AdminProfile,
    auditLogs: (auditLogsResult.data ?? []) as AdminAuditLog[],
  };
}
