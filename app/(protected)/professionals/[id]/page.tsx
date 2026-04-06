import { PageShell } from "@/components/layout/page-shell";
import { ProfessionalDetailView } from "@/features/professionals/components/professional-detail-view";
import { getProfessionalDetail } from "@/server/queries/professionals";

export default async function ProfessionalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getProfessionalDetail(id);

  return (
    <PageShell
      title="Detalhe do profissional"
      subtitle="Dados gerais, disponibilidade, agenda recente e métricas do profissional."
    >
      <ProfessionalDetailView data={data} />
    </PageShell>
  );
}
