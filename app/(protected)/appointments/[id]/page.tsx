import { PageShell } from "@/components/layout/page-shell";
import { AppointmentDetailView } from "@/features/appointments/components/appointment-detail-view";
import { getAppointmentDetail } from "@/server/queries/appointments";

export default async function AppointmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getAppointmentDetail(id);

  return (
    <PageShell
      title="Detalhe do agendamento"
      subtitle="Resumo completo do atendimento, sessão vinculada e histórico recente."
    >
      <AppointmentDetailView data={data} />
    </PageShell>
  );
}
