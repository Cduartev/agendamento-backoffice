"use client";

import type { ColumnsType } from "antd/es/table";
import { EntityTable } from "@/components/data-table/entity-table";
import { StatusTag } from "@/components/data-table/status-tag";
import { formatDateTime } from "@/lib/utils/format";

type EventRow = Awaited<ReturnType<typeof import("@/server/queries/events").getBillingEmailEventsPage>>["data"][number];

export function BillingEmailEventsTable({
  rows,
  count,
  page,
  pageSize,
  searchValue,
}: {
  rows: EventRow[];
  count: number;
  page: number;
  pageSize: number;
  searchValue?: string;
}) {
  const columns: ColumnsType<EventRow> = [
    { title: "Empresa", dataIndex: "business_name", key: "business_name" },
    { title: "Tipo", dataIndex: "event_type", key: "event_type" },
    { title: "Event key", dataIndex: "event_key", key: "event_key" },
    { title: "Destinatário", dataIndex: "recipient_email", key: "recipient_email" },
    { title: "Status", dataIndex: "status", key: "status", render: (value) => <StatusTag value={value} /> },
    { title: "Enviado em", dataIndex: "sent_at", key: "sent_at", render: (value) => formatDateTime(value) },
    { title: "Criado em", dataIndex: "created_at", key: "created_at", render: (value) => formatDateTime(value) },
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
      searchPlaceholder="Buscar por recipient_email ou event_key"
    />
  );
}
