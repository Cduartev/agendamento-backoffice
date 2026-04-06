import "server-only";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";

type AuditLog = Database["public"]["Tables"]["admin_audit_logs"]["Row"];

type AuditLogParams = {
  page?: string;
  pageSize?: string;
  q?: string;
  sort?: string;
  order?: string;
};

const SORT_FIELDS = new Set(["created_at", "action", "entity_type"]);

export async function getAuditLogsPage(searchParams: AuditLogParams) {
  const admin = createAdminSupabaseClient();
  const page = Number(searchParams.page ?? 1);
  const pageSize = Number(searchParams.pageSize ?? 20);
  const sort = SORT_FIELDS.has(searchParams.sort ?? "") ? searchParams.sort! : "created_at";
  const ascending = searchParams.order === "asc";
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = admin
    .from("admin_audit_logs")
    .select("*", { count: "exact" })
    .order(sort, { ascending })
    .range(from, to);

  if (searchParams.q) {
    const q = searchParams.q.replaceAll(",", " ");
    query = query.or(`action.ilike.%${q}%,entity_type.ilike.%${q}%,ip.ilike.%${q}%`);
  }

  const { data, count, error } = await query;
  if (error) throw error;

  return {
    data: (data ?? []) as AuditLog[],
    count: count ?? 0,
    page,
    pageSize,
  };
}
