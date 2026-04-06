"use client";

import type { ColumnsType } from "antd/es/table";
import { EntityTable } from "@/components/data-table/entity-table";
import { formatDateTime } from "@/lib/utils/format";

type RecurringRow = Awaited<ReturnType<typeof import("@/server/queries/recurring").getRecurringPage>>["data"][number];

export function RecurringTable({
  rows,
  count,
  page,
  pageSize,
}: {
  rows: RecurringRow[];
  count: number;
  page: number;
  pageSize: number;
}) {
  const columns: ColumnsType<RecurringRow> = [
    { title: "Cliente", dataIndex: "customer_name", key: "customer_name" },
    { title: "Empresa", dataIndex: "business_name", key: "business_name" },
    { title: "Serviço", dataIndex: "service_name", key: "service_name" },
    { title: "Dia", dataIndex: "weekday", key: "weekday" },
    { title: "Hora", dataIndex: "preferred_time", key: "preferred_time" },
    { title: "Frequência", dataIndex: "frequency", key: "frequency" },
    { title: "Ativo", dataIndex: "is_active", key: "is_active", render: (value) => (value ? "Sim" : "Não") },
    { title: "Criado por", dataIndex: "created_by", key: "created_by" },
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
      searchPlaceholder="Filtre pelas opções da tabela"
    />
  );
}
