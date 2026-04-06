import { PageShell } from "@/components/layout/page-shell";
import { BillingEmailEventsTable } from "@/features/billing-email-events/components/billing-email-events-table";
import { getBillingEmailEventsPage } from "@/server/queries/events";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function BillingEmailEventsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const data = await getBillingEmailEventsPage({
    page: typeof params.page === "string" ? params.page : undefined,
    pageSize: typeof params.pageSize === "string" ? params.pageSize : undefined,
    q: typeof params.q === "string" ? params.q : undefined,
    status: typeof params.status === "string" ? params.status : undefined,
    event_type: typeof params.event_type === "string" ? params.event_type : undefined,
  });

  return (
    <PageShell
      title="Billing E-mail Events"
      subtitle="Histórico de notificações de billing geradas pela plataforma."
    >
      <BillingEmailEventsTable rows={data.data} count={data.count} page={data.page} pageSize={data.pageSize} searchValue={typeof params.q === "string" ? params.q : undefined} />
    </PageShell>
  );
}
