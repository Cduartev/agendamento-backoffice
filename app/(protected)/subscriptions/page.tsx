import { PageShell } from "@/components/layout/page-shell";
import { SubscriptionsTable } from "@/features/subscriptions/components/subscriptions-table";
import { getSubscriptionsPage } from "@/server/queries/subscriptions";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function SubscriptionsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const data = await getSubscriptionsPage({
    page: typeof params.page === "string" ? params.page : undefined,
    pageSize: typeof params.pageSize === "string" ? params.pageSize : undefined,
    q: typeof params.q === "string" ? params.q : undefined,
    status: typeof params.status === "string" ? params.status : undefined,
    gateway: typeof params.gateway === "string" ? params.gateway : undefined,
    business_id: typeof params.business_id === "string" ? params.business_id : undefined,
    sort: typeof params.sort === "string" ? params.sort : undefined,
    order: typeof params.order === "string" ? params.order : undefined,
  });

  return (
    <PageShell
      title="Assinaturas"
      subtitle="Painel global de billing_subscriptions com cancelamentos, sync e status atual."
    >
      <SubscriptionsTable
        rows={data.data}
        count={data.count}
        page={data.page}
        pageSize={data.pageSize}
        searchValue={typeof params.q === "string" ? params.q : undefined}
        status={typeof params.status === "string" ? params.status : undefined}
        gateway={typeof params.gateway === "string" ? params.gateway : undefined}
      />
    </PageShell>
  );
}
