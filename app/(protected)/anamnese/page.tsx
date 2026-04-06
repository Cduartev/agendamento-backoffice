import { PageShell } from "@/components/layout/page-shell";
import { AnamneseTable } from "@/features/anamnese/components/anamnese-table";
import { getAnamnesePage } from "@/server/queries/anamnese";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AnamnesePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const data = await getAnamnesePage({
    page: typeof params.page === "string" ? params.page : undefined,
    pageSize: typeof params.pageSize === "string" ? params.pageSize : undefined,
    business_id: typeof params.business_id === "string" ? params.business_id : undefined,
    customer_id: typeof params.customer_id === "string" ? params.customer_id : undefined,
    is_current: typeof params.is_current === "string" ? params.is_current : undefined,
  });

  return (
    <PageShell
      title="Anamnese"
      subtitle="Painel de versões da anamnese com empresa, cliente, versão e status atual."
    >
      <AnamneseTable rows={data.data} count={data.count} page={data.page} pageSize={data.pageSize} />
    </PageShell>
  );
}
