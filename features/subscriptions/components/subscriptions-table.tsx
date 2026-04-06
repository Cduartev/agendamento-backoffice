"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { EntityTable, type EntityTableColumn } from "@/components/data-table/entity-table";
import { StatusTag } from "@/components/data-table/status-tag";
import { formatDateTime } from "@/lib/utils/format";

type SubscriptionRow = Awaited<ReturnType<typeof import("@/server/queries/subscriptions").getSubscriptionsPage>>["data"][number];

type SubscriptionsTableProps = {
  rows: SubscriptionRow[];
  count: number;
  page: number;
  pageSize: number;
  searchValue?: string;
  status?: string;
  gateway?: string;
};

export function SubscriptionsTable(props: SubscriptionsTableProps) {
  const columns: EntityTableColumn<SubscriptionRow>[] = [
    { title: "Empresa", dataIndex: "business_name", key: "business_name", sorter: true },
    {
      title: "Gateway / preapproval",
      key: "gateway",
      render: (_, record) => `${record.gateway ?? "-"} • ${record.preapproval_id}`,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (value) => <StatusTag value={String(value)} />,
    },
    {
      title: "Inicio",
      dataIndex: "started_at",
      key: "started_at",
      sorter: true,
      render: (value) => formatDateTime(value),
    },
    {
      title: "Fim do periodo",
      dataIndex: "current_period_end_at",
      key: "current_period_end_at",
      sorter: true,
      render: (value) => formatDateTime(value),
    },
    {
      title: "Cancelamento",
      key: "cancel",
      render: (_, record) =>
        record.cancel_at_period_end ? (
          <Badge variant="warning">No fim do periodo</Badge>
        ) : record.cancel_requested_at ? (
          <Badge variant="secondary">Solicitado</Badge>
        ) : (
          "-"
        ),
    },
    {
      title: "Acoes",
      key: "actions",
      render: (_, record) => (
        <Link
          href={`/businesses/${record.business_id}`}
          className="font-medium text-primary transition-colors hover:text-primary/80"
        >
          Abrir empresa
        </Link>
      ),
    },
  ];

  return (
    <EntityTable
      rowKey="subscription_id"
      columns={columns}
      data={props.rows}
      total={props.count}
      page={props.page}
      pageSize={props.pageSize}
      searchValue={props.searchValue}
      searchPlaceholder="Buscar por empresa ou preapproval_id"
      exportUrl={`/api/export/subscriptions?${new URLSearchParams({
        ...(props.searchValue ? { q: props.searchValue } : {}),
        ...(props.status ? { status: props.status } : {}),
        ...(props.gateway ? { gateway: props.gateway } : {}),
      }).toString()}`}
      selectFilters={[
        {
          key: "status",
          placeholder: "Status",
          value: props.status,
          options: [
            { label: "Active", value: "active" },
            { label: "Authorized", value: "authorized" },
            { label: "Pending", value: "pending" },
            { label: "Cancelled", value: "cancelled" },
          ],
        },
        {
          key: "gateway",
          placeholder: "Gateway",
          value: props.gateway,
          options: [{ label: "Mercado Pago", value: "mercadopago" }],
        },
      ]}
    />
  );
}
