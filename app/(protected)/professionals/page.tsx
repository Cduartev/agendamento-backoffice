import { PageShell } from "@/components/layout/page-shell";
import { ProfessionalsTable } from "@/features/professionals/components/professionals-table";
import { getProfessionalsPage } from "@/server/queries/professionals";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function ProfessionalsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const data = await getProfessionalsPage({
    page: typeof params.page === "string" ? params.page : undefined,
    pageSize: typeof params.pageSize === "string" ? params.pageSize : undefined,
    q: typeof params.q === "string" ? params.q : undefined,
    business_id: typeof params.business_id === "string" ? params.business_id : undefined,
    is_active: typeof params.is_active === "string" ? params.is_active : undefined,
    sort: typeof params.sort === "string" ? params.sort : undefined,
    order: typeof params.order === "string" ? params.order : undefined,
  });

  return (
    <PageShell
      title="Profissionais"
      subtitle="Visão global de ocupação, performance e atividade dos profissionais da plataforma."
    >
      <ProfessionalsTable
        rows={data.data}
        count={data.count}
        page={data.page}
        pageSize={data.pageSize}
        searchValue={typeof params.q === "string" ? params.q : undefined}
        isActive={typeof params.is_active === "string" ? params.is_active : undefined}
      />
    </PageShell>
  );
}
