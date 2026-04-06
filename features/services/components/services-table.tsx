"use client";

import type { ColumnsType } from "antd/es/table";
import { EntityTable } from "@/components/data-table/entity-table";
import { formatCurrency, formatDateTime } from "@/lib/utils/format";

type ServiceRow = Awaited<ReturnType<typeof import("@/server/queries/services").getServicesPage>>["data"][number];

type ServicesTableProps = {
  rows: ServiceRow[];
  count: number;
  page: number;
  pageSize: number;
  searchValue?: string;
  isActive?: string;
};

export function ServicesTable(props: ServicesTableProps) {
  const columns: ColumnsType<ServiceRow> = [
    { title: "Serviço", dataIndex: "service_name", key: "service_name", sorter: true },
    { title: "Empresa", dataIndex: "business_name", key: "business_name" },
    { title: "Duração", dataIndex: "duration_minutes", key: "duration_minutes", sorter: true },
    {
      title: "Preço",
      dataIndex: "price_cents",
      key: "price_cents",
      sorter: true,
      render: (value) => formatCurrency(value),
    },
    {
      title: "Ativo?",
      dataIndex: "is_active",
      key: "is_active",
      render: (value) => (value ? "Sim" : "Não"),
    },
    { title: "Agendamentos", dataIndex: "total_appointments", key: "total_appointments", sorter: true },
    {
      title: "Receita gerada",
      dataIndex: "revenue_generated_cents",
      key: "revenue_generated_cents",
      render: (value) => formatCurrency(value),
    },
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
      rowKey="service_id"
      columns={columns}
      data={props.rows}
      total={props.count}
      page={props.page}
      pageSize={props.pageSize}
      searchValue={props.searchValue}
      searchPlaceholder="Buscar por nome do serviço"
      exportUrl={`/api/export/services${props.searchValue ? `?q=${encodeURIComponent(props.searchValue)}` : ""}`}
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
