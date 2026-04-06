"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { EntityTable, type EntityTableColumn } from "@/components/data-table/entity-table";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils/format";

type CustomerRow = Awaited<ReturnType<typeof import("@/server/queries/customers").getCustomersPage>>["data"][number];

type CustomersTableProps = {
  rows: CustomerRow[];
  count: number;
  page: number;
  pageSize: number;
  searchValue?: string;
};

export function CustomersTable(props: CustomersTableProps) {
  const columns: EntityTableColumn<CustomerRow>[] = [
    {
      title: "Cliente",
      dataIndex: "customer_name",
      key: "customer_name",
      sorter: true,
      render: (_, record) => (
        <div>
          <Link href={`/customers/${record.customer_id}`} className="font-medium text-primary">
            {record.customer_name}
          </Link>
          <div className="mt-1 text-xs text-muted-foreground">{record.email}</div>
        </div>
      ),
    },
    { title: "Telefone", dataIndex: "phone", key: "phone" },
    {
      title: "Aniversario",
      dataIndex: "birthday",
      key: "birthday",
      render: (value) => formatDate(value),
    },
    {
      title: "Empresa principal",
      dataIndex: "primary_business_name",
      key: "primary_business_name",
      render: (value) => value ?? "-",
    },
    { title: "Visitas", dataIndex: "visit_count", key: "visit_count", sorter: true },
    {
      title: "Total gasto",
      dataIndex: "total_spent_cents",
      key: "total_spent_cents",
      sorter: true,
      render: (value) => formatCurrency(value),
    },
    {
      title: "Recorrencia",
      dataIndex: "has_active_recurring",
      key: "has_active_recurring",
      render: (value) => (value ? <Badge variant="success">Ativa</Badge> : "-"),
    },
    {
      title: "Ultima visita",
      dataIndex: "last_visit_at",
      key: "last_visit_at",
      sorter: true,
      render: (value) => formatDateTime(value),
    },
    {
      title: "Acoes",
      key: "actions",
      render: (_, record) => (
        <Link
          href={`/customers/${record.customer_id}`}
          className="font-medium text-primary transition-colors hover:text-primary/80"
        >
          Detalhes
        </Link>
      ),
    },
  ];

  return (
    <EntityTable
      rowKey="customer_id"
      columns={columns}
      data={props.rows}
      total={props.count}
      page={props.page}
      pageSize={props.pageSize}
      searchValue={props.searchValue}
      searchPlaceholder="Buscar por nome, telefone ou e-mail"
      exportUrl={`/api/export/customers${props.searchValue ? `?q=${encodeURIComponent(props.searchValue)}` : ""}`}
    />
  );
}
