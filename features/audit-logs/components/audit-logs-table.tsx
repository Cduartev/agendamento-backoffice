"use client";

import type { ColumnsType } from "antd/es/table";
import { EntityTable } from "@/components/data-table/entity-table";
import { formatDateTime } from "@/lib/utils/format";

type AuditRow = Awaited<ReturnType<typeof import("@/server/queries/audit-logs").getAuditLogsPage>>["data"][number];

type AuditLogsTableProps = {
  rows: AuditRow[];
  count: number;
  page: number;
  pageSize: number;
  searchValue?: string;
};

export function AuditLogsTable(props: AuditLogsTableProps) {
  const columns: ColumnsType<AuditRow> = [
    { title: "Ação", dataIndex: "action", key: "action", sorter: true },
    { title: "Entidade", dataIndex: "entity_type", key: "entity_type", sorter: true },
    { title: "Entity ID", dataIndex: "entity_id", key: "entity_id" },
    { title: "IP", dataIndex: "ip", key: "ip" },
    { title: "User agent", dataIndex: "user_agent", key: "user_agent", ellipsis: true },
    {
      title: "Criado em",
      dataIndex: "created_at",
      key: "created_at",
      sorter: true,
      render: (value) => formatDateTime(value),
    },
  ];

  return (
    <EntityTable
      rowKey="id"
      columns={columns}
      data={props.rows}
      total={props.count}
      page={props.page}
      pageSize={props.pageSize}
      searchValue={props.searchValue}
      searchPlaceholder="Buscar por ação, entidade ou IP"
      exportUrl={`/api/export/audit-logs${props.searchValue ? `?q=${encodeURIComponent(props.searchValue)}` : ""}`}
    />
  );
}
