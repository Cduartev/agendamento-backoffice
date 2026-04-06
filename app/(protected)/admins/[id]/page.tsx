import { PageShell } from "@/components/layout/page-shell";
import { AdminDetailView } from "@/features/admins/components/admin-detail-view";
import { getAdminDetail } from "@/server/queries/admins";
import { requireAdmin } from "@/server/services/admin-context";

export default async function AdminDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin(["SUPER_ADMIN"]);
  const { id } = await params;
  const data = await getAdminDetail(id);

  return (
    <PageShell
      title="Detalhe do admin"
      subtitle="Perfil administrativo, último login e trilha de auditoria do usuário."
    >
      <AdminDetailView data={data} />
    </PageShell>
  );
}
