"use client";

import Link from "next/link";
import { Descriptions, List, Tabs } from "antd";
import { ProCard } from "@ant-design/pro-components";
import { StatusTag } from "@/components/data-table/status-tag";
import { formatDateTime } from "@/lib/utils/format";

type AppointmentDetail = Awaited<ReturnType<typeof import("@/server/queries/appointments").getAppointmentDetail>>;

export function AppointmentDetailView({ data }: { data: AppointmentDetail }) {
  return (
    <div className="space-y-4">
      <ProCard bordered>
        <Descriptions bordered column={2}>
          <Descriptions.Item label="Empresa">{data.appointment.business_name}</Descriptions.Item>
          <Descriptions.Item label="Cliente">{data.appointment.customer_name}</Descriptions.Item>
          <Descriptions.Item label="Telefone">{data.appointment.customer_phone}</Descriptions.Item>
          <Descriptions.Item label="E-mail">{data.appointment.customer_email}</Descriptions.Item>
          <Descriptions.Item label="Profissional">{data.appointment.professional_name ?? "—"}</Descriptions.Item>
          <Descriptions.Item label="Serviços">{data.appointment.service_names ?? "—"}</Descriptions.Item>
          <Descriptions.Item label="Início">{formatDateTime(data.appointment.start_datetime)}</Descriptions.Item>
          <Descriptions.Item label="Fim">{formatDateTime(data.appointment.end_datetime)}</Descriptions.Item>
          <Descriptions.Item label="Status">
            <StatusTag value={data.appointment.status} />
          </Descriptions.Item>
          <Descriptions.Item label="Motivo de negação">{data.appointment.denied_reason ?? "—"}</Descriptions.Item>
        </Descriptions>
      </ProCard>
      <Tabs
        items={[
          {
            key: "session",
            label: "Sessão",
            children: data.session ? (
              <Descriptions bordered column={2}>
                <Descriptions.Item label="Sessão">
                  <Link href={`/sessions/${data.session.id}`}>{data.session.id}</Link>
                </Descriptions.Item>
                <Descriptions.Item label="Status">
                  <StatusTag value={data.session.status} />
                </Descriptions.Item>
                <Descriptions.Item label="Iniciada em">{formatDateTime(data.session.started_at)}</Descriptions.Item>
                <Descriptions.Item label="Fechada em">{formatDateTime(data.session.closed_at)}</Descriptions.Item>
              </Descriptions>
            ) : (
              "Nenhuma sessão vinculada."
            ),
          },
          {
            key: "notes",
            label: "Notas da sessão",
            children: (
              <List
                dataSource={data.sessionNotes}
                renderItem={(item) => (
                  <List.Item>
                    <List.Item.Meta title={`${item.note_type} • ${formatDateTime(item.created_at)}`} description={item.content} />
                  </List.Item>
                )}
              />
            ),
          },
        ]}
      />
    </div>
  );
}
