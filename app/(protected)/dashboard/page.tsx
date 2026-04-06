import { PageShell } from "@/components/layout/page-shell";
import { DashboardView } from "@/features/dashboard/components/dashboard-view";
import { getDashboardData } from "@/server/queries/dashboard";

export default async function DashboardPage() {
  const data = await getDashboardData();

  return (
    <PageShell
      title="Dashboard Global"
      subtitle="Visão executiva consolidada de empresas, billing, uso e risco de churn."
    >
      <DashboardView data={data} />
    </PageShell>
  );
}
