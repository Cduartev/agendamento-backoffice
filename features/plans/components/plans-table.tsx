"use client";

import { Badge } from "@/components/ui/badge";
import { EntityTable, type EntityTableColumn } from "@/components/data-table/entity-table";
import { formatCurrency } from "@/lib/utils/format";

type PlanRow = Awaited<ReturnType<typeof import("@/server/queries/plans").getPlansPage>>[number];

export function PlansTable({ rows }: { rows: PlanRow[] }) {
  const columns: EntityTableColumn<PlanRow>[] = [
    { title: "Plano", dataIndex: "name", key: "name" },
    { title: "Slug", dataIndex: "slug", key: "slug" },
    {
      title: "Preco",
      dataIndex: "price_cents",
      key: "price_cents",
      render: (value) => formatCurrency(value),
    },
    {
      title: "Status",
      dataIndex: "is_active",
      key: "is_active",
      render: (value) => (value ? <Badge variant="success">Ativo</Badge> : <Badge variant="muted">Inativo</Badge>),
    },
    { title: "Max clientes", dataIndex: "max_customers", key: "max_customers" },
    { title: "Max profissionais", dataIndex: "max_professionals", key: "max_professionals" },
    { title: "Max agendamentos/mes", dataIndex: "max_appointments_per_month", key: "max_appointments_per_month" },
    { title: "Empresas", dataIndex: "businesses_count", key: "businesses_count" },
    {
      title: "Receita estimada",
      dataIndex: "estimated_revenue_cents",
      key: "estimated_revenue_cents",
      render: (value) => formatCurrency(value),
    },
  ];

  return (
    <EntityTable
      rowKey="id"
      columns={columns}
      data={rows}
      total={rows.length}
      page={1}
      pageSize={rows.length || 1}
      searchPlaceholder="Buscar plano"
    />
  );
}
