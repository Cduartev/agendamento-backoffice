import { PageShell } from "@/components/layout/page-shell";
import { AppointmentsTable } from "@/features/appointments/components/appointments-table";
import { getAppointmentsPage } from "@/server/queries/appointments";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AppointmentsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const data = await getAppointmentsPage({
    page: typeof params.page === "string" ? params.page : undefined,
    pageSize: typeof params.pageSize === "string" ? params.pageSize : undefined,
    q: typeof params.q === "string" ? params.q : undefined,
    business_id: typeof params.business_id === "string" ? params.business_id : undefined,
    professional_id: typeof params.professional_id === "string" ? params.professional_id : undefined,
    status: typeof params.status === "string" ? params.status : undefined,
    sort: typeof params.sort === "string" ? params.sort : undefined,
    order: typeof params.order === "string" ? params.order : undefined,
  });

  return (
    <PageShell
      title="Agendamentos"
      subtitle="Visão global em tabela com filtros por empresa, profissional, cliente e status."
    >
      <AppointmentsTable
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
