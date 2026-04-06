import { NextResponse } from "next/server";
import { toCsv } from "@/lib/utils/csv";
import { getBusinessesPage } from "@/server/queries/businesses";
import { getPaymentsPage } from "@/server/queries/payments";
import { getSubscriptionsPage } from "@/server/queries/subscriptions";
import { getCustomersPage } from "@/server/queries/customers";
import { getProfessionalsPage } from "@/server/queries/professionals";
import { getServicesPage } from "@/server/queries/services";
import { getAppointmentsPage } from "@/server/queries/appointments";
import { getSessionsPage } from "@/server/queries/sessions";
import { getAdminsPage } from "@/server/queries/admins";
import { getAuditLogsPage } from "@/server/queries/audit-logs";
import { requireAdmin } from "@/server/services/admin-context";

export async function GET(
  request: Request,
  context: { params: Promise<{ module: string }> },
) {
  await requireAdmin();

  const { module } = await context.params;
  const url = new URL(request.url);
  const params = Object.fromEntries(url.searchParams.entries());
  const commonParams = {
    ...params,
    page: "1",
    pageSize: "5000",
  };

  const registry = {
    businesses: () => getBusinessesPage(commonParams),
    payments: () => getPaymentsPage(commonParams),
    subscriptions: () => getSubscriptionsPage(commonParams),
    customers: () => getCustomersPage(commonParams),
    professionals: () => getProfessionalsPage(commonParams),
    services: () => getServicesPage(commonParams),
    appointments: () => getAppointmentsPage(commonParams),
    sessions: () => getSessionsPage(commonParams),
    admins: () => getAdminsPage(commonParams),
    "audit-logs": () => getAuditLogsPage(commonParams),
  } as const;

  const handler = registry[module as keyof typeof registry];

  if (!handler) {
    return NextResponse.json({ error: "Módulo sem exportação." }, { status: 404 });
  }

  const result = await handler();
  const rows = Array.isArray(result) ? result : result.data;
  const csv = toCsv(rows as Record<string, unknown>[]);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${module}.csv"`,
    },
  });
}
