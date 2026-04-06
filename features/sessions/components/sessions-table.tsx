"use client";

import Link from "next/link";
import type { ColumnsType } from "antd/es/table";
import { Button } from "antd";
import { EntityTable } from "@/components/data-table/entity-table";
import { StatusTag } from "@/components/data-table/status-tag";
import { formatDateTime } from "@/lib/utils/format";

type SessionRow = Awaited<ReturnType<typeof import("@/server/queries/sessions").getSessionsPage>>["data"][number];

type SessionsTableProps = {
  rows: SessionRow[];
  count: number;
  page: number;
  pageSize: number;
  searchValue?: string;
  status?: string;
};

export function SessionsTable(props: SessionsTableProps) {
  const columns: ColumnsType<SessionRow> = [
    { title: "Empresa", dataIndex: "business_name", key: "business_name", sorter: true },
    {
      title: "Cliente",
      dataIndex: "customer_name",
      key: "customer_name",
      sorter: true,
      render: (_, record) => (
        <Link href={`/sessions/${record.session_id}`} className="font-medium text-primary">
          {record.customer_name}
        </Link>
      ),
    },
    { title: "Agendamento", dataIndex: "appointment_id", key: "appointment_id" },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (value) => <StatusTag value={value} />,
    },
    {
      title: "Iniciada em",
      dataIndex: "started_at",
      key: "started_at",
      sorter: true,
      render: (value) => formatDateTime(value),
    },
    {
      title: "Fechada em",
      dataIndex: "closed_at",
      key: "closed_at",
      render: (value) => formatDateTime(value),
    },
    { title: "Notas", dataIndex: "notes_count", key: "notes_count" },
    {
      title: "Atualizada em",
      dataIndex: "updated_at",
      key: "updated_at",
      sorter: true,
      render: (value) => formatDateTime(value),
    },
    {
      title: "Ações",
      key: "actions",
      render: (_, record) => (
        <Button type="link">
          <Link href={`/sessions/${record.session_id}`}>Detalhes</Link>
        </Button>
      ),
    },
  ];

  return (
    <EntityTable
      rowKey="session_id"
      columns={columns}
      data={props.rows}
      total={props.count}
      page={props.page}
      pageSize={props.pageSize}
      searchValue={props.searchValue}
      searchPlaceholder="Buscar por cliente ou empresa"
      exportUrl={`/api/export/sessions${props.searchValue ? `?q=${encodeURIComponent(props.searchValue)}` : ""}`}
      selectFilters={[
        {
          key: "status",
          placeholder: "Status",
          value: props.status,
          options: [
            { label: "Open", value: "OPEN" },
            { label: "Closed", value: "CLOSED" },
          ],
        },
      ]}
    />
  );
}
