import { PageShell } from "@/components/layout/page-shell";
import { WebhookEventsTable } from "@/features/webhook-events/components/webhook-events-table";
import { getWebhookEventsPage } from "@/server/queries/events";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function WebhookEventsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const data = await getWebhookEventsPage({
    page: typeof params.page === "string" ? params.page : undefined,
    pageSize: typeof params.pageSize === "string" ? params.pageSize : undefined,
    q: typeof params.q === "string" ? params.q : undefined,
    gateway: typeof params.gateway === "string" ? params.gateway : undefined,
    event_type: typeof params.event_type === "string" ? params.event_type : undefined,
  });

  return (
    <PageShell
      title="Webhook Events"
      subtitle="Eventos brutos recebidos dos gateways com filtro por tipo e event_id."
    >
      <WebhookEventsTable rows={data.data} count={data.count} page={data.page} pageSize={data.pageSize} searchValue={typeof params.q === "string" ? params.q : undefined} />
    </PageShell>
  );
}
