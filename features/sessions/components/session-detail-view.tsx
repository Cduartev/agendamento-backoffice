"use client";

import Link from "next/link";
import { Descriptions, List, Tabs } from "antd";
import { ProCard } from "@ant-design/pro-components";
import { StatusTag } from "@/components/data-table/status-tag";
import { formatDateTime } from "@/lib/utils/format";

type SessionDetail = Awaited<ReturnType<typeof import("@/server/queries/sessions").getSessionDetail>>;

export function SessionDetailView({ data }: { data: SessionDetail }) {
  return (
    <div className="space-y-4">
      <ProCard bordered>
        <Descriptions bordered column={2}>
          <Descriptions.Item label="Empresa">{data.session.business_name}</Descriptions.Item>
          <Descriptions.Item label="Cliente">{data.session.customer_name}</Descriptions.Item>
          <Descriptions.Item label="Agendamento">
            {data.appointment ? <Link href={`/appointments/${data.appointment.appointment_id}`}>{data.appointment.appointment_id}</Link> : "—"}
          </Descriptions.Item>
          <Descriptions.Item label="Status">
            <StatusTag value={data.session.status} />
          </Descriptions.Item>
          <Descriptions.Item label="Iniciada em">{formatDateTime(data.session.started_at)}</Descriptions.Item>
          <Descriptions.Item label="Fechada em">{formatDateTime(data.session.closed_at)}</Descriptions.Item>
          <Descriptions.Item label="Resumo" span={2}>
            {data.session.summary ?? "Sem resumo preenchido."}
          </Descriptions.Item>
        </Descriptions>
      </ProCard>
      <Tabs
        items={[
          {
            key: "notes",
            label: "Notas",
            children: (
              <List
                dataSource={data.notes}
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
