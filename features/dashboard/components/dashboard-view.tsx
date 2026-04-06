"use client";

import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, CartesianGrid, Legend, Tooltip, XAxis, YAxis } from "recharts";
import { Col, List, Progress, Row, Tag, Typography } from "antd";
import { ProCard, StatisticCard } from "@ant-design/pro-components";
import { formatCompactNumber, formatCurrency, formatDateTime, formatPercent } from "@/lib/utils/format";

type DashboardData = Awaited<ReturnType<typeof import("@/server/queries/dashboard").getDashboardData>>;

const CHART_COLORS = ["#0f766e", "#0284c7", "#d97706", "#dc2626", "#6366f1", "#10b981"];

function RiskTag({ value }: { value: string }) {
  const colorMap: Record<string, string> = {
    baixo: "green",
    medio: "gold",
    alto: "orange",
    critico: "red",
  };

  return <Tag color={colorMap[value] ?? "default"}>{value.toUpperCase()}</Tag>;
}

export function DashboardView({ data }: { data: DashboardData }) {
  const overview = data.totals.overview;

  if (!overview) {
    return (
      <ProCard>
        <Typography.Text>Sem dados suficientes para montar o dashboard.</Typography.Text>
      </ProCard>
    );
  }

  return (
    <div className="space-y-6">
      <StatisticCard.Group direction="row">
        <StatisticCard
          statistic={{
            title: "Empresas",
            value: overview.total_businesses,
            description: `${overview.active_businesses} ativas`,
          }}
        />
        <StatisticCard
          statistic={{
            title: "MRR estimado",
            value: formatCurrency(overview.estimated_mrr_cents),
            description: `${overview.past_due_businesses} past_due`,
          }}
        />
        <StatisticCard
          statistic={{
            title: "Receita do mês",
            value: formatCurrency(overview.revenue_received_this_month_cents),
            description: `${formatCurrency(overview.revenue_overdue_cents)} vencido`,
          }}
        />
        <StatisticCard
          statistic={{
            title: "Agendamentos no mês",
            value: overview.appointments_this_month,
            description: `${overview.appointments_today} hoje`,
          }}
        />
        <StatisticCard
          statistic={{
            title: "Sessões abertas",
            value: overview.open_sessions,
            description: `${overview.active_recurring} recorrências ativas`,
          }}
        />
      </StatisticCard.Group>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={16}>
          <ProCard split="horizontal" bordered>
            <ProCard title="Receita por mês" colSpan="60%">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.charts.revenue}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month_start" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Area type="monotone" dataKey="received_cents" stroke="#0f766e" fill="#99f6e4" name="Recebido" />
                    <Area type="monotone" dataKey="pending_cents" stroke="#0284c7" fill="#bfdbfe" name="Pendente" />
                    <Area type="monotone" dataKey="overdue_cents" stroke="#dc2626" fill="#fecaca" name="Vencido" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </ProCard>
            <ProCard title="Empresas criadas por mês">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.charts.growth}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month_start" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="businesses_created" fill="#0f766e" name="Novas empresas" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="cumulative_businesses" fill="#94a3b8" name="Acumulado" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ProCard>
          </ProCard>
        </Col>
        <Col xs={24} xl={8}>
          <ProCard direction="column" gutter={16} bordered>
            <ProCard title="Distribuição por billing status">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={data.charts.billingDistribution} dataKey="value" nameKey="name" innerRadius={52} outerRadius={88}>
                      {data.charts.billingDistribution.map((item, index) => (
                        <Cell key={item.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </ProCard>
            <ProCard title="Receita por plano">
              <List
                dataSource={data.charts.revenueByPlan}
                renderItem={(item) => (
                  <List.Item>
                    <div className="flex w-full items-center justify-between gap-4">
                      <Typography.Text>{item.name}</Typography.Text>
                      <Typography.Text strong>{formatCurrency(item.value)}</Typography.Text>
                    </div>
                  </List.Item>
                )}
              />
            </ProCard>
          </ProCard>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={12}>
          <ProCard title="Agendamentos por status" bordered>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.charts.appointmentsByStatus}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#0f766e" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ProCard>
        </Col>
        <Col xs={24} xl={12}>
          <ProCard title="Clientes por período" bordered>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.charts.customersByPeriod}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="period" />
                  <YAxis />
                  <Tooltip />
                  <Area dataKey="total" stroke="#0284c7" fill="#bfdbfe" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ProCard>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={8}>
          <ProCard title="Top empresas por uso" bordered>
            <List
              dataSource={data.rankings.topByUsage}
              renderItem={(item) => (
                <List.Item>
                  <div className="flex w-full items-center justify-between gap-4">
                    <div>
                      <Typography.Text strong>{item.business_name}</Typography.Text>
                      <div className="text-xs text-slate-500">{item.customers_30d} clientes no período</div>
                    </div>
                    <Tag color="cyan">{formatCompactNumber(item.appointments_30d)}</Tag>
                  </div>
                </List.Item>
              )}
            />
          </ProCard>
        </Col>
        <Col xs={24} xl={8}>
          <ProCard title="Top empresas por receita" bordered>
            <List
              dataSource={data.rankings.topByRevenue}
              renderItem={(item) => (
                <List.Item>
                  <div className="flex w-full items-center justify-between gap-4">
                    <div>
                      <Typography.Text strong>{item.business_name}</Typography.Text>
                      <div className="text-xs text-slate-500">
                        Acumulado {formatCurrency(item.total_revenue_received_cents)}
                      </div>
                    </div>
                    <Tag color="green">{formatCurrency(item.revenue_received_this_month_cents)}</Tag>
                  </div>
                </List.Item>
              )}
            />
          </ProCard>
        </Col>
        <Col xs={24} xl={8}>
          <ProCard title="Maior risco de churn" bordered>
            <List
              dataSource={data.rankings.atRisk}
              renderItem={(item) => (
                <List.Item>
                  <div className="flex w-full items-center justify-between gap-4">
                    <div>
                      <Typography.Text strong>{item.business_name}</Typography.Text>
                      <div className="text-xs text-slate-500">Score {item.risk_score}</div>
                    </div>
                    <RiskTag value={item.risk_level} />
                  </div>
                </List.Item>
              )}
            />
          </ProCard>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={8}>
          <ProCard title="Alertas operacionais" bordered>
            <List
              dataSource={[
                `Pagamentos vencidos: ${data.alerts.overduePayments.length}`,
                `Cancelamentos solicitados: ${data.alerts.cancellationRequested.length}`,
                `Empresas acima do plano: ${data.alerts.abovePlanLimit.length}`,
                `Sem profissionais ativos: ${data.alerts.withoutProfessionals.length}`,
                `Sem serviços ativos: ${data.alerts.withoutServices.length}`,
                `Billing e-mails travados: ${data.alerts.billingEmailsProcessing.length}`,
              ]}
              renderItem={(item) => <List.Item>{item}</List.Item>}
            />
          </ProCard>
        </Col>
        <Col xs={24} xl={8}>
          <ProCard title="Sessões abertas há mais tempo" bordered>
            <List
              dataSource={data.alerts.longOpenSessions}
              renderItem={(item) => (
                <List.Item>
                  <div className="flex w-full items-center justify-between gap-4">
                    <div>
                      <Typography.Text strong>{item.business_name}</Typography.Text>
                      <div className="text-xs text-slate-500">{item.customer_name}</div>
                    </div>
                    <Typography.Text>{formatDateTime(item.updated_at)}</Typography.Text>
                  </div>
                </List.Item>
              )}
            />
          </ProCard>
        </Col>
        <Col xs={24} xl={8}>
          <ProCard title="Saúde da operação" bordered>
            <div className="space-y-5">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <Typography.Text>Índice operacional</Typography.Text>
                  <Typography.Text strong>{data.totals.usageHealthScore}%</Typography.Text>
                </div>
                <Progress percent={data.totals.usageHealthScore} strokeColor="#0f766e" />
              </div>
              <div>
                <Typography.Text>Receita média por empresa</Typography.Text>
                <Typography.Title level={4} className="!mb-0 !mt-2">
                  {formatCurrency(data.totals.averageRevenuePerBusiness)}
                </Typography.Title>
              </div>
              <div>
                <Typography.Text>Top crescimento</Typography.Text>
                <List
                  dataSource={data.rankings.topByGrowth}
                  renderItem={(item) => (
                    <List.Item>
                      <div className="flex w-full items-center justify-between gap-3">
                        <Typography.Text>{item.business_name}</Typography.Text>
                        <Tag color="blue">{formatPercent(typeof item.value === "number" ? item.value : 0)}</Tag>
                      </div>
                    </List.Item>
                  )}
                />
              </div>
            </div>
          </ProCard>
        </Col>
      </Row>
    </div>
  );
}
