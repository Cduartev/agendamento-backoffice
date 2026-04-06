"use client";

import Link from "next/link";
import { Descriptions, List, Tabs, Tag } from "antd";
import { ProCard } from "@ant-design/pro-components";
import { StatusTag } from "@/components/data-table/status-tag";
import { formatDateTime, formatPercent } from "@/lib/utils/format";

type ProfessionalDetail = Awaited<ReturnType<typeof import("@/server/queries/professionals").getProfessionalDetail>>;

export function ProfessionalDetailView({ data }: { data: ProfessionalDetail }) {
  return (
    <div className="space-y-4">
      <ProCard bordered>
        <Descriptions bordered column={2}>
          <Descriptions.Item label="Nome">{data.professional.professional_name}</Descriptions.Item>
          <Descriptions.Item label="Empresa">
            {data.business ? <Link href={`/businesses/${data.business.id}`}>{data.business.name}</Link> : "—"}
          </Descriptions.Item>
          <Descriptions.Item label="E-mail">{data.professional.email ?? "—"}</Descriptions.Item>
          <Descriptions.Item label="Status">
            {data.professional.is_active ? <Tag color="green">Ativo</Tag> : <Tag>Inativo</Tag>}
          </Descriptions.Item>
          <Descriptions.Item label="Bio" span={2}>
            {data.profile?.bio ?? "Sem biografia cadastrada."}
          </Descriptions.Item>
          <Descriptions.Item label="Ocupação">{formatPercent(data.professional.occupancy_rate)}</Descriptions.Item>
          <Descriptions.Item label="Agendamentos no mês">{data.professional.appointments_this_month}</Descriptions.Item>
        </Descriptions>
      </ProCard>
      <Tabs
        items={[
          {
            key: "availability",
            label: "Disponibilidade",
            children: (
              <List
                dataSource={data.availability}
                renderItem={(item) => (
                  <List.Item>
                    <List.Item.Meta title={`Dia ${item.weekday}`} description={`${item.open_time} - ${item.close_time}`} />
                  </List.Item>
                )}
              />
            ),
          },
          {
            key: "appointments",
            label: "Agenda recente",
            children: (
              <List
                dataSource={data.appointments}
                renderItem={(item) => (
                  <List.Item actions={[<StatusTag key="status" value={item.status} />]}>
                    <List.Item.Meta
                      title={<Link href={`/appointments/${item.appointment_id}`}>{item.customer_name}</Link>}
                      description={`${item.service_names ?? "Sem serviço"} • ${formatDateTime(item.start_datetime)}`}
                    />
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
