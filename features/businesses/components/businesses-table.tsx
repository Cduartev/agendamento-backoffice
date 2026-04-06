"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { EntityTable, type EntityTableColumn } from "@/components/data-table/entity-table";
import { StatusTag } from "@/components/data-table/status-tag";
import { formatCurrency, formatDateTime } from "@/lib/utils/format";

type BusinessRow = Awaited<ReturnType<typeof import("@/server/queries/businesses").getBusinessesPage>>["data"][number];

type BusinessesTableProps = {
  rows: BusinessRow[];
  count: number;
  page: number;
  pageSize: number;
  searchValue?: string;
  billingStatus?: string;
  billingMode?: string;
  plan?: string;
};

function getRiskVariant(riskLevel: string) {
  if (riskLevel === "critico") return "destructive";
  if (riskLevel === "alto") return "warning";
  if (riskLevel === "medio") return "secondary";
  return "success";
}

export function BusinessesTable(props: BusinessesTableProps) {
  const columns: EntityTableColumn<BusinessRow>[] = [
    {
      title: "Empresa",
      dataIndex: "business_name",
      key: "business_name",
      sorter: true,
      render: (_, record) => (
        <div>
          <Link href={`/businesses/${record.business_id}`} className="font-medium text-primary">
            {record.business_name}
          </Link>
          <div className="mt-1 text-xs text-muted-foreground">{record.business_slug}</div>
        </div>
      ),
    },
    {
      title: "Billing",
      key: "billing_status",
      render: (_, record) => (
        <div className="space-y-2">
          <StatusTag value={record.billing_status} />
          <Badge variant="outline">{record.billing_mode ?? "-"}</Badge>
        </div>
      ),
    },
    {
      title: "Plano",
      dataIndex: "plan_name",
      key: "plan_name",
      render: (_, record) => record.plan_name ?? "Sem plano",
    },
    {
      title: "Clientes",
      dataIndex: "total_customers",
      key: "total_customers",
      sorter: true,
    },
    {
      title: "Profissionais",
      dataIndex: "total_professionals_active",
      key: "total_professionals_active",
    },
    {
      title: "Agendamentos/mes",
      dataIndex: "appointments_this_month",
      key: "appointments_this_month",
      sorter: true,
    },
    {
      title: "Receita mes",
      dataIndex: "revenue_received_this_month_cents",
      key: "revenue_received_this_month_cents",
      sorter: true,
      render: (value) => formatCurrency(value),
    },
    {
      title: "Risco",
      key: "risk",
      render: (_, record) => (
        <Badge variant={getRiskVariant(record.churn_risk_level)}>
          {record.churn_risk_level.toUpperCase()} ({record.churn_risk_score})
        </Badge>
      ),
    },
    {
      title: "Criada em",
      dataIndex: "created_at",
      key: "created_at",
      sorter: true,
      render: (value) => formatDateTime(value),
    },
    {
      title: "Acoes",
      key: "actions",
      render: (_, record) => (
        <Link
          href={`/businesses/${record.business_id}`}
          className="font-medium text-primary transition-colors hover:text-primary/80"
        >
          Detalhes
        </Link>
      ),
    },
  ];

  return (
    <EntityTable
      rowKey="business_id"
      columns={columns}
      data={props.rows}
      total={props.count}
      page={props.page}
      pageSize={props.pageSize}
      searchValue={props.searchValue}
      searchPlaceholder="Buscar por nome, slug ou telefone"
      exportUrl={`/api/export/businesses?${new URLSearchParams({
        ...(props.searchValue ? { q: props.searchValue } : {}),
        ...(props.billingStatus ? { billing_status: props.billingStatus } : {}),
        ...(props.billingMode ? { billing_mode: props.billingMode } : {}),
        ...(props.plan ? { plan: props.plan } : {}),
      }).toString()}`}
      selectFilters={[
        {
          key: "billing_status",
          placeholder: "Status de billing",
          value: props.billingStatus,
          options: [
            { label: "Trial", value: "trial" },
            { label: "Ativa", value: "active" },
            { label: "Past due", value: "past_due" },
            { label: "Inativa", value: "inactive" },
            { label: "Cancelada", value: "canceled" },
          ],
        },
        {
          key: "billing_mode",
          placeholder: "Modo de cobranca",
          value: props.billingMode,
          options: [
            { label: "Recorrente", value: "recurring" },
            { label: "Mensal manual", value: "monthly_manual" },
          ],
        },
        {
          key: "plan",
          placeholder: "Plano",
          value: props.plan,
          options: [
            { label: "Bronze", value: "bronze" },
            { label: "Prata", value: "prata" },
            { label: "Pro", value: "pro" },
            { label: "Ouro", value: "ouro" },
          ],
        },
      ]}
    />
  );
}
