"use client";

import Link from "next/link";
import type { ColumnsType } from "antd/es/table";
import { Button, Tag } from "antd";
import { EntityTable } from "@/components/data-table/entity-table";
import { formatDateTime, formatPercent } from "@/lib/utils/format";

type ProfessionalRow = Awaited<ReturnType<typeof import("@/server/queries/professionals").getProfessionalsPage>>["data"][number];

type ProfessionalsTableProps = {
  rows: ProfessionalRow[];
  count: number;
  page: number;
  pageSize: number;
  searchValue?: string;
  isActive?: string;
};

export function ProfessionalsTable(props: ProfessionalsTableProps) {
  const columns: ColumnsType<ProfessionalRow> = [
    {
      title: "Profissional",
      dataIndex: "professional_name",
      key: "professional_name",
      sorter: true,
      render: (_, record) => (
        <div>
          <Link href={`/professionals/${record.professional_id}`} className="font-medium text-primary">
            {record.professional_name}
          </Link>
          <div className="text-xs text-slate-500">{record.email ?? "Sem e-mail"}</div>
        </div>
      ),
    },
    { title: "Empresa", dataIndex: "business_name", key: "business_name" },
    {
      title: "Status",
      dataIndex: "is_active",
      key: "is_active",
      render: (value) => (value ? <Tag color="green">Ativo</Tag> : <Tag>Inativo</Tag>),
    },
    { title: "Agendamentos/mês", dataIndex: "appointments_this_month", key: "appointments_this_month", sorter: true },
    { title: "Concluídos", dataIndex: "completed_this_month", key: "completed_this_month" },
    { title: "No-show", dataIndex: "no_show_this_month", key: "no_show_this_month" },
    {
      title: "Ocupação",
      dataIndex: "occupancy_rate",
      key: "occupancy_rate",
      render: (value) => formatPercent(value),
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
          <Link href={`/professionals/${record.professional_id}`}>Detalhes</Link>
        </Button>
      ),
    },
  ];

  return (
    <EntityTable
      rowKey="professional_id"
      columns={columns}
      data={props.rows}
      total={props.count}
      page={props.page}
      pageSize={props.pageSize}
      searchValue={props.searchValue}
      searchPlaceholder="Buscar por nome ou e-mail"
      exportUrl={`/api/export/professionals${props.searchValue ? `?q=${encodeURIComponent(props.searchValue)}` : ""}`}
      selectFilters={[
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
