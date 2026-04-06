"use client";

import type { ColumnsType } from "antd/es/table";
import { Card, Table, Tag } from "antd";
import { formatCurrency } from "@/lib/utils/format";

type PlanRow = Awaited<ReturnType<typeof import("@/server/queries/plans").getPlansPage>>[number];

export function PlansTable({ rows }: { rows: PlanRow[] }) {
  const columns: ColumnsType<PlanRow> = [
    { title: "Plano", dataIndex: "name", key: "name" },
    { title: "Slug", dataIndex: "slug", key: "slug" },
    {
      title: "Preço",
      dataIndex: "price_cents",
      key: "price_cents",
      render: (value) => formatCurrency(value),
    },
    {
      title: "Status",
      dataIndex: "is_active",
      key: "is_active",
      render: (value) => (value ? <Tag color="green">Ativo</Tag> : <Tag>Inativo</Tag>),
    },
    { title: "Max clientes", dataIndex: "max_customers", key: "max_customers" },
    { title: "Max profissionais", dataIndex: "max_professionals", key: "max_professionals" },
    { title: "Max agendamentos/mês", dataIndex: "max_appointments_per_month", key: "max_appointments_per_month" },
    { title: "Empresas", dataIndex: "businesses_count", key: "businesses_count" },
    {
      title: "Receita estimada",
      dataIndex: "estimated_revenue_cents",
      key: "estimated_revenue_cents",
      render: (value) => formatCurrency(value),
    },
  ];

  return (
    <Card className="!rounded-[24px] !border-border/80 !bg-card/85">
      <Table rowKey="id" columns={columns} dataSource={rows} pagination={false} scroll={{ x: 960 }} />
    </Card>
  );
}
