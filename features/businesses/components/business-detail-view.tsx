"use client";

import Link from "next/link";
import { Button, Descriptions, List, Space, Tabs, Tag, Typography } from "antd";
import { ProCard, StatisticCard } from "@ant-design/pro-components";
import { StatusTag } from "@/components/data-table/status-tag";
import { formatCurrency, formatDateTime, formatPercent } from "@/lib/utils/format";

type BusinessDetail = Awaited<ReturnType<typeof import("@/server/queries/businesses").getBusinessDetail>>;

export function BusinessDetailView({ data }: { data: BusinessDetail }) {
  const tabItems = [
    {
      key: "overview",
      label: "Visão geral",
      children: (
        <div className="space-y-4">
          <StatisticCard.Group>
            <StatisticCard statistic={{ title: "Clientes", value: data.metrics?.total_customers ?? 0 }} />
            <StatisticCard statistic={{ title: "Profissionais ativos", value: data.metrics?.total_professionals_active ?? 0 }} />
            <StatisticCard statistic={{ title: "Serviços ativos", value: data.metrics?.total_services_active ?? 0 }} />
            <StatisticCard statistic={{ title: "Agendamentos 30d", value: data.metrics?.appointments_30d ?? 0 }} />
            <StatisticCard
              statistic={{
                title: "Receita do mês",
                value: formatCurrency(data.metrics?.revenue_received_this_month_cents ?? 0),
              }}
            />
            <StatisticCard
              statistic={{
                title: "Risco de churn",
                value: `${data.churn?.risk_level ?? "baixo"} (${data.churn?.risk_score ?? 0})`,
              }}
            />
          </StatisticCard.Group>
          <Descriptions bordered column={2}>
            <Descriptions.Item label="Slug">{data.business.business_slug}</Descriptions.Item>
            <Descriptions.Item label="Timezone">{data.business.timezone}</Descriptions.Item>
            <Descriptions.Item label="Billing status">
              <StatusTag value={data.business.billing_status} />
            </Descriptions.Item>
            <Descriptions.Item label="Billing mode">{data.business.billing_mode ?? "—"}</Descriptions.Item>
            <Descriptions.Item label="Plano">{data.business.plan_name ?? "Sem plano"}</Descriptions.Item>
            <Descriptions.Item label="MRR estimado">
              {formatCurrency(data.business.plan_price_cents ?? 0)}
            </Descriptions.Item>
            <Descriptions.Item label="Próximo vencimento">
              {formatDateTime(data.business.next_due_at)}
            </Descriptions.Item>
            <Descriptions.Item label="Último pagamento">
              {formatDateTime(data.business.last_paid_at)}
            </Descriptions.Item>
          </Descriptions>
        </div>
      ),
    },
    {
      key: "billing",
      label: "Billing",
      children: (
        <Descriptions bordered column={2}>
          <Descriptions.Item label="Recebido no mês">
            {formatCurrency(data.business.revenue_received_this_month_cents)}
          </Descriptions.Item>
          <Descriptions.Item label="Pendente">
            {formatCurrency(data.business.revenue_pending_cents)}
          </Descriptions.Item>
          <Descriptions.Item label="Vencido">
            {formatCurrency(data.business.revenue_overdue_cents)}
          </Descriptions.Item>
          <Descriptions.Item label="Subscription status">
            <StatusTag value={data.business.latest_subscription_status} />
          </Descriptions.Item>
          <Descriptions.Item label="Cancelamento solicitado">
            {data.business.cancel_requested_at ? formatDateTime(data.business.cancel_requested_at) : "Não"}
          </Descriptions.Item>
          <Descriptions.Item label="Cancelar no fim do período">
            {data.business.cancel_at_period_end ? "Sim" : "Não"}
          </Descriptions.Item>
          <Descriptions.Item label="Motivo de cancelamento">
            {data.business.cancel_reason ?? "—"}
          </Descriptions.Item>
          <Descriptions.Item label="Detalhes">{data.business.cancel_reason_details ?? "—"}</Descriptions.Item>
        </Descriptions>
      ),
    },
    {
      key: "payments",
      label: "Pagamentos",
      children: (
        <List
          dataSource={data.payments}
          renderItem={(item) => (
            <List.Item actions={[<StatusTag key="status" value={item.status} />]}>
              <List.Item.Meta
                title={formatCurrency(item.amount_cents)}
                description={`${item.gateway ?? "gateway"} • ${formatDateTime(item.created_at)}`}
              />
            </List.Item>
          )}
        />
      ),
    },
    {
      key: "customers",
      label: "Clientes",
      children: (
        <List
          dataSource={data.customers}
          renderItem={(item) => (
            <List.Item>
              <List.Item.Meta
                title={
                  item.customer ? (
                    <Link href={`/customers/${item.customer.id}`}>{item.customer.name}</Link>
                  ) : (
                    "Cliente removido"
                  )
                }
                description={`${item.customer?.email ?? "Sem e-mail"} • visitas ${item.visit_count}`}
              />
              <Tag>{formatCurrency(item.total_spent_cents)}</Tag>
            </List.Item>
          )}
        />
      ),
    },
    {
      key: "professionals",
      label: "Profissionais",
      children: (
        <List
          dataSource={data.professionals}
          renderItem={(item) => (
            <List.Item>
              <List.Item.Meta
                title={<Link href={`/professionals/${item.professional_id}`}>{item.professional_name}</Link>}
                description={`${item.appointments_this_month} agendamentos • ocupação ${formatPercent(item.occupancy_rate ?? 0)}`}
              />
            </List.Item>
          )}
        />
      ),
    },
    {
      key: "services",
      label: "Serviços",
      children: (
        <List
          dataSource={data.services}
          renderItem={(item) => (
            <List.Item>
              <List.Item.Meta
                title={item.service_name}
                description={`${item.total_appointments} usos • ${formatCurrency(item.revenue_generated_cents)}`}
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
                title={<Link href={`/appointments/${item.appointment_id}`}>{item.customer_name}</Link>}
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
                title={<Link href={`/sessions/${item.session_id}`}>{item.customer_name}</Link>}
                description={`${item.notes_count} notas • ${formatDateTime(item.updated_at)}`}
              />
            </List.Item>
          )}
        />
      ),
    },
    {
      key: "notes",
      label: "Observações internas",
      children: (
        <List
          dataSource={data.notes}
          renderItem={(item) => (
            <List.Item>
              <List.Item.Meta title={formatDateTime(item.created_at)} description={item.note} />
            </List.Item>
          )}
        />
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <ProCard bordered>
        <Space className="w-full justify-between">
          <div>
            <Typography.Title level={3} className="!mb-1">
              {data.business.business_name}
            </Typography.Title>
            <Space>
              <StatusTag value={data.business.billing_status} />
              <Tag>{data.business.plan_name ?? "Sem plano"}</Tag>
              {data.churn ? <Tag color="orange">Churn {data.churn.risk_level}</Tag> : null}
            </Space>
          </div>
          <Space>
            <Button href={`/payments?business_id=${data.business.business_id}`}>Pagamentos</Button>
            <Button href={`/subscriptions?business_id=${data.business.business_id}`}>Assinaturas</Button>
          </Space>
        </Space>
      </ProCard>
      <Tabs items={tabItems} />
    </div>
  );
}
