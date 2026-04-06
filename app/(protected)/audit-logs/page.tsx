import { PageShell } from "@/components/layout/page-shell";
import { AuditLogsTable } from "@/features/audit-logs/components/audit-logs-table";
import { getAuditLogsPage } from "@/server/queries/audit-logs";
import { requireAdmin } from "@/server/services/admin-context";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AuditLogsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await requireAdmin(["SUPER_ADMIN", "FINANCE", "SUPPORT"]);
  const params = await searchParams;
  const data = await getAuditLogsPage({
    page: typeof params.page === "string" ? params.page : undefined,
    pageSize: typeof params.pageSize === "string" ? params.pageSize : undefined,
    q: typeof params.q === "string" ? params.q : undefined,
    sort: typeof params.sort === "string" ? params.sort : undefined,
    order: typeof params.order === "string" ? params.order : undefined,
  });

  return (
    <PageShell
      title="Audit Logs"
      subtitle="Trilha completa de ações administrativas críticas do backoffice."
    >
      <AuditLogsTable
        rows={data.data}
        count={data.count}
        page={data.page}
        pageSize={data.pageSize}
        searchValue={typeof params.q === "string" ? params.q : undefined}
      />
    </PageShell>
  );
}
