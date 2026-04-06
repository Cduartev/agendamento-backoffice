import { PageShell } from "@/components/layout/page-shell";
import { BusinessDetailView } from "@/features/businesses/components/business-detail-view";
import { getBusinessDetail } from "@/server/queries/businesses";

export default async function BusinessDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getBusinessDetail(id);

  return (
    <PageShell
      title="Detalhe da empresa"
      subtitle="Visão consolidada de billing, uso, relacionamento e auditoria da empresa."
    >
      <BusinessDetailView data={data} />
    </PageShell>
  );
}
