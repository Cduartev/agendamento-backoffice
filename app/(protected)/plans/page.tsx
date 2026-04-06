import { PageShell } from "@/components/layout/page-shell";
import { PlansTable } from "@/features/plans/components/plans-table";
import { getPlansPage } from "@/server/queries/plans";

export default async function PlansPage() {
  const data = await getPlansPage();

  return (
    <PageShell
      title="Planos"
      subtitle="Catálogo de billing_plans com preço, limites, adoção e receita estimada."
    >
      <PlansTable rows={data} />
    </PageShell>
  );
}
