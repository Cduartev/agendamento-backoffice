import { PageShell } from "@/components/layout/page-shell";
import { CustomersTable } from "@/features/customers/components/customers-table";
import { getCustomersPage } from "@/server/queries/customers";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const data = await getCustomersPage({
    page: typeof params.page === "string" ? params.page : undefined,
    pageSize: typeof params.pageSize === "string" ? params.pageSize : undefined,
    q: typeof params.q === "string" ? params.q : undefined,
    business_id: typeof params.business_id === "string" ? params.business_id : undefined,
    sort: typeof params.sort === "string" ? params.sort : undefined,
    order: typeof params.order === "string" ? params.order : undefined,
  });

  return (
    <PageShell
      title="Clientes"
      subtitle="Base global de clientes com histórico de visitas, gasto, recorrências e sessões."
    >
      <CustomersTable
        rows={data.data}
        count={data.count}
        page={data.page}
        pageSize={data.pageSize}
        searchValue={typeof params.q === "string" ? params.q : undefined}
      />
    </PageShell>
  );
}
