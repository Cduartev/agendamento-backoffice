"use client";

import Link from "next/link";
import { Descriptions, List, Tabs } from "antd";
import { ProCard, StatisticCard } from "@ant-design/pro-components";
import { StatusTag } from "@/components/data-table/status-tag";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils/format";

type CustomerDetail = Awaited<ReturnType<typeof import("@/server/queries/customers").getCustomerDetail>>;

export function CustomerDetailView({ data }: { data: CustomerDetail }) {
  return (
    <div className="space-y-4">
      <StatisticCard.Group>
        <StatisticCard statistic={{ title: "Visitas", value: data.customer.visit_count }} />
        <StatisticCard statistic={{ title: "Gasto total", value: formatCurrency(data.customer.total_spent_cents) }} />
        <StatisticCard statistic={{ title: "Agendamentos", value: data.customer.total_appointments }} />
        <StatisticCard statistic={{ title: "Sessões", value: data.customer.total_sessions }} />
      </StatisticCard.Group>
      <ProCard bordered>
        <Descriptions bordered column={2}>
          <Descriptions.Item label="Nome">{data.customer.customer_name}</Descriptions.Item>
          <Descriptions.Item label="E-mail">{data.customer.email}</Descriptions.Item>
          <Descriptions.Item label="Telefone">{data.customer.phone}</Descriptions.Item>
          <Descriptions.Item label="Aniversário">{formatDate(data.customer.birthday)}</Descriptions.Item>
          <Descriptions.Item label="Primeira visita">{formatDateTime(data.customer.first_visit_at)}</Descriptions.Item>
          <Descriptions.Item label="Última visita">{formatDateTime(data.customer.last_visit_at)}</Descriptions.Item>
        </Descriptions>
      </ProCard>
      <Tabs
        items={[
          {
            key: "businesses",
            label: "Empresas vinculadas",
            children: (
              <List
                dataSource={data.businesses}
                renderItem={(item) => (
                  <List.Item>
                    <List.Item.Meta
                      title={item.business ? <Link href={`/businesses/${item.business.id}`}>{item.business.name}</Link> : "Empresa removida"}
                      description={`${item.visit_count} visitas • ${formatCurrency(item.total_spent_cents)}`}
                    />
                  </List.Item>
                )}
              />
            ),
          },
          {
            key: "appointments",
            label: "Agendamentos",
            children: (
              <List
                dataSource={data.appointments}
                renderItem={(item) => (
                  <List.Item actions={[<StatusTag key="status" value={item.status} />]}>
                    <List.Item.Meta
                      title={<Link href={`/appointments/${item.appointment_id}`}>{item.business_name}</Link>}
                      description={`${item.service_names ?? "Sem serviço"} • ${formatDateTime(item.start_datetime)}`}
                    />
                  </List.Item>
                )}
              />
            ),
          },
          {
            key: "sessions",
            label: "Sessões",
            children: (
              <List
                dataSource={data.sessions}
                renderItem={(item) => (
                  <List.Item actions={[<StatusTag key="status" value={item.status} />]}>
                    <List.Item.Meta
                      title={<Link href={`/sessions/${item.session_id}`}>{item.business_name}</Link>}
                      description={`${item.notes_count} notas • ${formatDateTime(item.updated_at)}`}
                    />
                  </List.Item>
                )}
              />
            ),
          },
          {
            key: "recurring",
            label: "Recorrências",
            children: (
              <List
                dataSource={data.recurring}
                renderItem={(item) => (
                  <List.Item>
                    <List.Item.Meta title={`${item.frequency} • ${item.preferred_time}`} description={item.notes ?? "Sem observações"} />
                  </List.Item>
                )}
              />
            ),
          },
          {
            key: "anamnese",
            label: "Anamnese",
            children: (
              <List
                dataSource={data.anamnese}
                renderItem={(item) => (
                  <List.Item>
                    <List.Item.Meta title={`Versão ${item.version}`} description={`${item.is_current ? "Atual" : "Histórica"} • ${formatDateTime(item.updated_at)}`} />
                  </List.Item>
                )}
              />
            ),
          },
          {
            key: "internal-notes",
            label: "Observações internas",
            children: (
              <List
                dataSource={data.internalNotes}
                renderItem={(item) => (
                  <List.Item>
                    <List.Item.Meta title={formatDateTime(item.created_at)} description={item.note} />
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
