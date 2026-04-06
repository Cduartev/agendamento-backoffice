import { PageShell } from "@/components/layout/page-shell";
import { PaymentsTable } from "@/features/payments/components/payments-table";
import { getPaymentsPage } from "@/server/queries/payments";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const data = await getPaymentsPage({
    page: typeof params.page === "string" ? params.page : undefined,
    pageSize: typeof params.pageSize === "string" ? params.pageSize : undefined,
    q: typeof params.q === "string" ? params.q : undefined,
    status: typeof params.status === "string" ? params.status : undefined,
    payment_method: typeof params.payment_method === "string" ? params.payment_method : undefined,
    billing_mode: typeof params.billing_mode === "string" ? params.billing_mode : undefined,
    plan: typeof params.plan === "string" ? params.plan : undefined,
    business_id: typeof params.business_id === "string" ? params.business_id : undefined,
    sort: typeof params.sort === "string" ? params.sort : undefined,
    order: typeof params.order === "string" ? params.order : undefined,
  });

  return (
    <PageShell
      title="Pagamentos"
      subtitle="Painel global de billing_payments com filtros, status, plano e empresa."
    >
      <PaymentsTable
        rows={data.data}
        count={data.count}
        page={data.page}
        pageSize={data.pageSize}
        searchValue={typeof params.q === "string" ? params.q : undefined}
        status={typeof params.status === "string" ? params.status : undefined}
        paymentMethod={typeof params.payment_method === "string" ? params.payment_method : undefined}
        billingMode={typeof params.billing_mode === "string" ? params.billing_mode : undefined}
        plan={typeof params.plan === "string" ? params.plan : undefined}
      />
    </PageShell>
  );
}
