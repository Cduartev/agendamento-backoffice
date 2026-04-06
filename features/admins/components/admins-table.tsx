"use client";

import Link from "next/link";
import type { ColumnsType } from "antd/es/table";
import { Button, Tag } from "antd";
import { EntityTable } from "@/components/data-table/entity-table";
import { formatDateTime } from "@/lib/utils/format";

type AdminRow = Awaited<ReturnType<typeof import("@/server/queries/admins").getAdminsPage>>["data"][number];

type AdminsTableProps = {
  rows: AdminRow[];
  count: number;
  page: number;
  pageSize: number;
  searchValue?: string;
  role?: string;
  isActive?: string;
};

export function AdminsTable(props: AdminsTableProps) {
  const columns: ColumnsType<AdminRow> = [
    {
      title: "Admin",
      dataIndex: "name",
      key: "name",
      sorter: true,
      render: (_, record) => (
        <div>
          <Link href={`/admins/${record.id}`} className="font-medium text-primary">
            {record.name}
          </Link>
          <div className="text-xs text-slate-500">{record.email}</div>
        </div>
      ),
    },
    {
      title: "Role",
      dataIndex: "role",
      key: "role",
      render: (value) => <Tag color="blue">{value}</Tag>,
    },
    {
      title: "Status",
      dataIndex: "is_active",
      key: "is_active",
      render: (value) => (value ? <Tag color="green">Ativo</Tag> : <Tag>Inativo</Tag>),
    },
    {
      title: "Último login",
      dataIndex: "last_login_at",
      key: "last_login_at",
      sorter: true,
      render: (value) => formatDateTime(value),
    },
    {
      title: "Criado em",
      dataIndex: "created_at",
      key: "created_at",
      sorter: true,
      render: (value) => formatDateTime(value),
    },
    {
      title: "Ações",
      key: "actions",
      render: (_, record) => (
        <Button type="link">
          <Link href={`/admins/${record.id}`}>Detalhes</Link>
        </Button>
      ),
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
      searchPlaceholder="Buscar por nome ou e-mail"
      exportUrl={`/api/export/admins${props.searchValue ? `?q=${encodeURIComponent(props.searchValue)}` : ""}`}
      selectFilters={[
        {
          key: "role",
          placeholder: "Role",
          value: props.role,
          options: [
            { label: "Super Admin", value: "SUPER_ADMIN" },
            { label: "Finance", value: "FINANCE" },
            { label: "Support", value: "SUPPORT" },
            { label: "Viewer", value: "VIEWER" },
          ],
        },
        {
          key: "is_active",
          placeholder: "Status",
          value: props.isActive,
          options: [
            { label: "Ativos", value: "true" },
            { label: "Inativos", value: "false" },
          ],
        },
      ]}
    />
  );
}
