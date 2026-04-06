import { PageShell } from "@/components/layout/page-shell";
import { RecurringTable } from "@/features/recurring/components/recurring-table";
import { getRecurringPage } from "@/server/queries/recurring";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function RecurringAppointmentsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const data = await getRecurringPage({
    page: typeof params.page === "string" ? params.page : undefined,
    pageSize: typeof params.pageSize === "string" ? params.pageSize : undefined,
    business_id: typeof params.business_id === "string" ? params.business_id : undefined,
    frequency: typeof params.frequency === "string" ? params.frequency : undefined,
    is_active: typeof params.is_active === "string" ? params.is_active : undefined,
    created_by: typeof params.created_by === "string" ? params.created_by : undefined,
  });

  return (
    <PageShell
      title="Recorrências"
      subtitle="Painel global de recurring_appointments com frequência, origem e status."
    >
      <RecurringTable rows={data.data} count={data.count} page={data.page} pageSize={data.pageSize} />
    </PageShell>
  );
}
