import "server-only";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getCurrentAdmin, getRequestMeta } from "@/server/services/admin-context";

type AuditInput = {
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
};

export async function logAdminAction({
  action,
  entityType,
  entityId = null,
  metadata = {},
}: AuditInput) {
  const admin = await getCurrentAdmin();
  const requestMeta = await getRequestMeta();

  const adminClient = createAdminSupabaseClient();
  await adminClient.from("admin_audit_logs").insert({
    admin_user_id: admin?.userId ?? null,
    action,
    entity_type: entityType,
    entity_id: entityId,
    metadata,
    ip: requestMeta.ip,
    user_agent: requestMeta.userAgent,
  });
}
