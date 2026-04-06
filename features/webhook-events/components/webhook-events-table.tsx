"use client";

import type { ColumnsType } from "antd/es/table";
import { EntityTable } from "@/components/data-table/entity-table";
import { formatDateTime } from "@/lib/utils/format";

type WebhookRow = Awaited<ReturnType<typeof import("@/server/queries/events").getWebhookEventsPage>>["data"][number];

export function WebhookEventsTable({
  rows,
  count,
  page,
  pageSize,
  searchValue,
}: {
  rows: WebhookRow[];
  count: number;
  page: number;
  pageSize: number;
  searchValue?: string;
}) {
  const columns: ColumnsType<WebhookRow> = [
    { title: "Gateway", dataIndex: "gateway", key: "gateway" },
    { title: "Event ID", dataIndex: "event_id", key: "event_id" },
    { title: "Tipo", dataIndex: "type", key: "type" },
    { title: "Recebido em", dataIndex: "received_at", key: "received_at", render: (value) => formatDateTime(value) },
  ];

  return (
    <EntityTable
      rowKey="id"
      columns={columns}
      data={rows}
      total={count}
      page={page}
      pageSize={pageSize}
      searchValue={searchValue}
      searchPlaceholder="Buscar por event_id ou tipo"
    />
  );
}
