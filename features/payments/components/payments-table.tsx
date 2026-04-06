"use client";

import Link from "next/link";
import { EntityTable, type EntityTableColumn } from "@/components/data-table/entity-table";
import { StatusTag } from "@/components/data-table/status-tag";
import { formatCurrency, formatDateTime } from "@/lib/utils/format";

type PaymentRow = Awaited<ReturnType<typeof import("@/server/queries/payments").getPaymentsPage>>["data"][number];

type PaymentsTableProps = {
  rows: PaymentRow[];
  count: number;
  page: number;
  pageSize: number;
  searchValue?: string;
  status?: string;
  paymentMethod?: string;
  billingMode?: string;
  plan?: string;
};

export function PaymentsTable(props: PaymentsTableProps) {
  const columns: EntityTableColumn<PaymentRow>[] = [
    { title: "Empresa", dataIndex: "business_name", key: "business_name", sorter: true },
    {
      title: "Gateway",
      dataIndex: "gateway",
      key: "gateway",
      render: (_, record) =>
        `${record.gateway ?? "-"}${record.gateway_payment_id ? ` • ${record.gateway_payment_id}` : ""}`,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (value) => <StatusTag value={String(value)} />,
    },
    {
      title: "Valor",
      dataIndex: "amount_cents",
      key: "amount_cents",
      sorter: true,
      render: (value, record) => formatCurrency(value, record.currency ?? "BRL"),
    },
    { title: "Metodo", dataIndex: "payment_method", key: "payment_method" },
    {
      title: "Vencimento",
      dataIndex: "due_at",
      key: "due_at",
      sorter: true,
      render: (value) => formatDateTime(value),
    },
    {
      title: "Pago em",
      dataIndex: "paid_at",
      key: "paid_at",
      sorter: true,
      render: (value) => formatDateTime(value),
    },
    {
      title: "Plano",
      dataIndex: "plan_name",
      key: "plan_name",
      render: (value) => value ?? "Sem plano",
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
      rowKey="payment_id"
      columns={columns}
      data={props.rows}
      total={props.count}
      page={props.page}
      pageSize={props.pageSize}
      searchValue={props.searchValue}
      searchPlaceholder="Buscar por empresa ou gateway_payment_id"
      exportUrl={`/api/export/payments?${new URLSearchParams({
        ...(props.searchValue ? { q: props.searchValue } : {}),
        ...(props.status ? { status: props.status } : {}),
        ...(props.paymentMethod ? { payment_method: props.paymentMethod } : {}),
        ...(props.billingMode ? { billing_mode: props.billingMode } : {}),
        ...(props.plan ? { plan: props.plan } : {}),
      }).toString()}`}
      selectFilters={[
        {
          key: "status",
          placeholder: "Status",
          value: props.status,
          options: [
            { label: "Pending", value: "pending" },
            { label: "Approved", value: "approved" },
            { label: "Paid", value: "paid" },
            { label: "Cancelled", value: "cancelled" },
          ],
        },
        {
          key: "payment_method",
          placeholder: "Metodo",
          value: props.paymentMethod,
          options: [
            { label: "Pix", value: "pix" },
            { label: "Cartao de credito", value: "credit_card" },
            { label: "Cartao de debito", value: "debit_card" },
            { label: "Boleto", value: "boleto" },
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
      ]}
    />
  );
}
