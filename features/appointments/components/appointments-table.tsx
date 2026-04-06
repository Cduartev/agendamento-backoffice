"use client";

import Link from "next/link";
import { EntityTable, type EntityTableColumn } from "@/components/data-table/entity-table";
import { StatusTag } from "@/components/data-table/status-tag";
import { formatDateTime } from "@/lib/utils/format";

type AppointmentRow = Awaited<ReturnType<typeof import("@/server/queries/appointments").getAppointmentsPage>>["data"][number];

type AppointmentsTableProps = {
  rows: AppointmentRow[];
  count: number;
  page: number;
  pageSize: number;
  searchValue?: string;
  status?: string;
};

export function AppointmentsTable(props: AppointmentsTableProps) {
  const columns: EntityTableColumn<AppointmentRow>[] = [
    { title: "Empresa", dataIndex: "business_name", key: "business_name", sorter: true },
    {
      title: "Cliente",
      dataIndex: "customer_name",
      key: "customer_name",
      sorter: true,
      render: (_, record) => (
        <div>
          <Link href={`/appointments/${record.appointment_id}`} className="font-medium text-primary">
            {record.customer_name}
          </Link>
          <div className="mt-1 text-xs text-muted-foreground">{record.customer_phone}</div>
        </div>
      ),
    },
    { title: "Profissional", dataIndex: "professional_name", key: "professional_name" },
    { title: "Servico", dataIndex: "service_names", key: "service_names" },
    {
      title: "Inicio",
      dataIndex: "start_datetime",
      key: "start_datetime",
      sorter: true,
      render: (value) => formatDateTime(value),
    },
    {
      title: "Fim",
      dataIndex: "end_datetime",
      key: "end_datetime",
      sorter: true,
      render: (value) => formatDateTime(value),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (value) => <StatusTag value={String(value)} />,
    },
    {
      title: "Lembrete",
      dataIndex: "reminder_sent",
      key: "reminder_sent",
      render: (value) => (value ? "Enviado" : "Pendente"),
    },
    {
      title: "Acoes",
      key: "actions",
      render: (_, record) => (
        <Link
          href={`/appointments/${record.appointment_id}`}
          className="font-medium text-primary transition-colors hover:text-primary/80"
        >
          Detalhes
        </Link>
      ),
    },
  ];

  return (
    <EntityTable
      rowKey="appointment_id"
      columns={columns}
      data={props.rows}
      total={props.count}
      page={props.page}
      pageSize={props.pageSize}
      searchValue={props.searchValue}
      searchPlaceholder="Buscar por cliente, telefone ou e-mail"
      exportUrl={`/api/export/appointments${props.searchValue ? `?q=${encodeURIComponent(props.searchValue)}` : ""}`}
      selectFilters={[
        {
          key: "status",
          placeholder: "Status",
          value: props.status,
          options: [
            { label: "Pending", value: "PENDING" },
            { label: "Confirmed", value: "CONFIRMED" },
            { label: "Completed", value: "COMPLETED" },
            { label: "Denied", value: "DENIED" },
            { label: "No show", value: "NO_SHOW" },
          ],
        },
      ]}
    />
  );
}
