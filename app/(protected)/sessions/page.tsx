import { PageShell } from "@/components/layout/page-shell";
import { SessionsTable } from "@/features/sessions/components/sessions-table";
import { getSessionsPage } from "@/server/queries/sessions";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function SessionsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const data = await getSessionsPage({
    page: typeof params.page === "string" ? params.page : undefined,
    pageSize: typeof params.pageSize === "string" ? params.pageSize : undefined,
    q: typeof params.q === "string" ? params.q : undefined,
    business_id: typeof params.business_id === "string" ? params.business_id : undefined,
    status: typeof params.status === "string" ? params.status : undefined,
    sort: typeof params.sort === "string" ? params.sort : undefined,
    order: typeof params.order === "string" ? params.order : undefined,
  });

  return (
    <PageShell
      title="Sessões"
      subtitle="Painel global de sessões abertas e fechadas com resumo, notas e última atualização."
    >
      <SessionsTable
        rows={data.data}
        count={data.count}
        page={data.page}
        pageSize={data.pageSize}
        searchValue={typeof params.q === "string" ? params.q : undefined}
        status={typeof params.status === "string" ? params.status : undefined}
      />
    </PageShell>
  );
}
