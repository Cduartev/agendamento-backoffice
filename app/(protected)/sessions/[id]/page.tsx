import { PageShell } from "@/components/layout/page-shell";
import { SessionDetailView } from "@/features/sessions/components/session-detail-view";
import { getSessionDetail } from "@/server/queries/sessions";

export default async function SessionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getSessionDetail(id);

  return (
    <PageShell
      title="Detalhe da sessão"
      subtitle="Resumo clínico da sessão, notas e vínculo com o agendamento."
    >
      <SessionDetailView data={data} />
    </PageShell>
  );
}
