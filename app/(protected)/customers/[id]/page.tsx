import { PageShell } from "@/components/layout/page-shell";
import { CustomerDetailView } from "@/features/customers/components/customer-detail-view";
import { getCustomerDetail } from "@/server/queries/customers";

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getCustomerDetail(id);

  return (
    <PageShell
      title="Detalhe do cliente"
      subtitle="Histórico consolidado do cliente entre empresas, agendamentos, sessões e anamnese."
    >
      <CustomerDetailView data={data} />
    </PageShell>
  );
}
