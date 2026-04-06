"use client";

import { EntityTable, type EntityTableColumn } from "@/components/data-table/entity-table";
import { formatDateTime } from "@/lib/utils/format";

type AnamneseRow = Awaited<ReturnType<typeof import("@/server/queries/anamnese").getAnamnesePage>>["data"][number];

export function AnamneseTable({
  rows,
  count,
  page,
  pageSize,
}: {
  rows: AnamneseRow[];
  count: number;
  page: number;
  pageSize: number;
}) {
  const columns: EntityTableColumn<AnamneseRow>[] = [
    { title: "Cliente", dataIndex: "customer_name", key: "customer_name" },
    { title: "Empresa", dataIndex: "business_name", key: "business_name" },
    { title: "Versao", dataIndex: "version", key: "version" },
    { title: "Atual", dataIndex: "is_current", key: "is_current", render: (value) => (value ? "Sim" : "Nao") },
    { title: "Criado em", dataIndex: "created_at", key: "created_at", render: (value) => formatDateTime(value) },
    { title: "Atualizado em", dataIndex: "updated_at", key: "updated_at", render: (value) => formatDateTime(value) },
  ];

  return (
    <EntityTable
      rowKey="id"
      columns={columns}
      data={rows}
      total={count}
      page={page}
      pageSize={pageSize}
      searchPlaceholder="Filtre pela URL"
    />
  );
}
