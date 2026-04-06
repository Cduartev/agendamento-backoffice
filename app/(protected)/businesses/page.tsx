import { PageShell } from "@/components/layout/page-shell";
import { BusinessesTable } from "@/features/businesses/components/businesses-table";
import { getBusinessesPage } from "@/server/queries/businesses";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function BusinessesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const data = await getBusinessesPage({
    page: typeof params.page === "string" ? params.page : undefined,
    pageSize: typeof params.pageSize === "string" ? params.pageSize : undefined,
    q: typeof params.q === "string" ? params.q : undefined,
    billing_status: typeof params.billing_status === "string" ? params.billing_status : undefined,
    billing_mode: typeof params.billing_mode === "string" ? params.billing_mode : undefined,
    plan: typeof params.plan === "string" ? params.plan : undefined,
    sort: typeof params.sort === "string" ? params.sort : undefined,
    order: typeof params.order === "string" ? params.order : undefined,
  });

  return (
    <PageShell
      title="Empresas"
      subtitle="Listagem global com status de billing, uso, receita e risco de churn."
    >
      <BusinessesTable
        rows={data.data}
        count={data.count}
        page={data.page}
        pageSize={data.pageSize}
        searchValue={typeof params.q === "string" ? params.q : undefined}
        billingStatus={typeof params.billing_status === "string" ? params.billing_status : undefined}
        billingMode={typeof params.billing_mode === "string" ? params.billing_mode : undefined}
        plan={typeof params.plan === "string" ? params.plan : undefined}
      />
    </PageShell>
  );
}
