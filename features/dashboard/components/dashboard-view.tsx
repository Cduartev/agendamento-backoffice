"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  Building2,
  CalendarDays,
  CircleDollarSign,
  ClipboardList,
  TrendingUp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { cn } from "@/lib/utils";
import { formatCompactNumber, formatCurrency, formatDateTime, formatPercent } from "@/lib/utils/format";

type DashboardData = Awaited<ReturnType<typeof import("@/server/queries/dashboard").getDashboardData>>;

const CHART_COLORS = ["#7c3aed", "#2563eb", "#d97706", "#dc2626", "#8b5cf6", "#10b981"];

function RiskTag({ value }: { value: string }) {
  if (value === "critico") return <Badge variant="destructive">{value.toUpperCase()}</Badge>;
  if (value === "alto") return <Badge variant="warning">{value.toUpperCase()}</Badge>;
  if (value === "medio") return <Badge variant="secondary">{value.toUpperCase()}</Badge>;
  return <Badge variant="success">{value.toUpperCase()}</Badge>;
}

function Panel({
  title,
  children,
  description,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      </CardHeader>
      <CardContent className="min-w-0">{children}</CardContent>
    </Card>
  );
}

function ChartFrame({
  className,
  minHeight,
  children,
}: {
  className?: string;
  minHeight: number;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("min-w-0 w-full", className)} style={{ minHeight }}>
      <ResponsiveContainer
        width="100%"
        height="100%"
        minWidth={0}
        minHeight={minHeight}
        debounce={120}
        initialDimension={{ width: 640, height: minHeight }}
      >
        {children}
      </ResponsiveContainer>
    </div>
  );
}

export function DashboardView({ data }: { data: DashboardData }) {
  const overview = data.totals.overview;

  if (!overview) {
    return (
      <EmptyState
        title="Sem dados suficientes"
        description="Nao ha informacao suficiente para montar o dashboard executivo."
      />
    );
  }

  return (
    <div className="space-y-6">
      <StatGrid className="xl:grid-cols-5">
        <StatCard
          title="Empresas"
          value={overview.total_businesses}
          description={`${overview.active_businesses} ativas`}
          icon={Building2}
        />
        <StatCard
          title="MRR estimado"
          value={formatCurrency(overview.estimated_mrr_cents)}
          description={`${overview.past_due_businesses} past_due`}
          icon={CircleDollarSign}
          accent="success"
        />
        <StatCard
          title="Receita do mes"
          value={formatCurrency(overview.revenue_received_this_month_cents)}
          description={`${formatCurrency(overview.revenue_overdue_cents)} vencido`}
          icon={TrendingUp}
          accent="info"
        />
        <StatCard
          title="Agendamentos no mes"
          value={overview.appointments_this_month}
          description={`${overview.appointments_today} hoje`}
          icon={CalendarDays}
          accent="warning"
        />
        <StatCard
          title="Sessoes abertas"
          value={overview.open_sessions}
          description={`${overview.active_recurring} recorrencias ativas`}
          icon={ClipboardList}
          accent="danger"
        />
      </StatGrid>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="grid gap-6">
          <Panel title="Receita por mes">
            <ChartFrame className="h-80" minHeight={320}>
                <AreaChart data={data.charts.revenue}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="month_start" stroke="var(--muted-foreground)" fontSize={12} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                  <Tooltip />
                  <Legend />
                  <Area type="monotone" dataKey="received_cents" stroke="#7c3aed" fill="#ede9fe" name="Recebido" />
                  <Area type="monotone" dataKey="pending_cents" stroke="#2563eb" fill="#dbeafe" name="Pendente" />
                  <Area type="monotone" dataKey="overdue_cents" stroke="#dc2626" fill="#fecaca" name="Vencido" />
                </AreaChart>
            </ChartFrame>
          </Panel>

          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title="Empresas criadas por mes">
              <ChartFrame className="h-72" minHeight={288}>
                  <BarChart data={data.charts.growth}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                    <XAxis dataKey="month_start" stroke="var(--muted-foreground)" fontSize={12} />
                    <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="businesses_created" fill="#7c3aed" name="Novas empresas" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="cumulative_businesses" fill="#94a3b8" name="Acumulado" radius={[8, 8, 0, 0]} />
                  </BarChart>
              </ChartFrame>
            </Panel>

            <Panel title="Distribuicao por billing status">
              <ChartFrame className="h-72" minHeight={288}>
                  <PieChart>
                    <Pie data={data.charts.billingDistribution} dataKey="value" nameKey="name" innerRadius={54} outerRadius={88}>
                      {data.charts.billingDistribution.map((item, index) => (
                        <Cell key={item.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
              </ChartFrame>
            </Panel>
          </div>
        </div>

        <div className="grid gap-6">
          <Panel title="Receita por plano">
            <div className="space-y-3">
              {data.charts.revenueByPlan.map((item) => (
                <div key={item.name} className="rounded-2xl border border-border/70 bg-background/65 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="font-medium text-foreground">{item.name}</div>
                    <div className="text-sm font-semibold text-foreground">{formatCurrency(item.value)}</div>
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Saude da operacao">
            <div className="space-y-5">
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Indice operacional</span>
                  <span className="font-semibold text-foreground">{data.totals.usageHealthScore}%</span>
                </div>
                <div className="h-3 rounded-full bg-muted">
                  <div
                    className="h-3 rounded-full bg-gradient-to-r from-primary to-secondary"
                    style={{ width: `${Math.max(0, Math.min(100, data.totals.usageHealthScore))}%` }}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-border/70 bg-background/65 p-4">
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Receita media por empresa
                </div>
                <div className="mt-3 text-2xl font-semibold text-foreground">
                  {formatCurrency(data.totals.averageRevenuePerBusiness)}
                </div>
              </div>

              <div className="space-y-3">
                {data.rankings.topByGrowth.map((item) => (
                  <div key={item.business_id} className="flex items-center justify-between rounded-2xl border border-border/70 bg-background/65 p-4">
                    <div className="font-medium text-foreground">{item.business_name}</div>
                    <Badge variant="info">{formatPercent(typeof item.value === "number" ? item.value : 0)}</Badge>
                  </div>
                ))}
              </div>
            </div>
          </Panel>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Agendamentos por status">
          <ChartFrame className="h-72" minHeight={288}>
              <BarChart data={data.charts.appointmentsByStatus}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                <Tooltip />
                <Bar dataKey="value" fill="#7c3aed" radius={[8, 8, 0, 0]} />
              </BarChart>
          </ChartFrame>
        </Panel>

        <Panel title="Clientes por periodo">
          <ChartFrame className="h-72" minHeight={288}>
              <AreaChart data={data.charts.customersByPeriod}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="period" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                <Tooltip />
                <Area dataKey="total" stroke="#2563eb" fill="#dbeafe" />
              </AreaChart>
          </ChartFrame>
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel title="Top empresas por uso">
          <div className="space-y-3">
            {data.rankings.topByUsage.map((item) => (
              <div key={item.business_id} className="flex items-center justify-between rounded-2xl border border-border/70 bg-background/65 p-4">
                <div>
                  <div className="font-medium text-foreground">{item.business_name}</div>
                  <div className="mt-1 text-sm text-muted-foreground">{item.customers_30d} clientes no periodo</div>
                </div>
                <Badge variant="info">{formatCompactNumber(item.appointments_30d)}</Badge>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Top empresas por receita">
          <div className="space-y-3">
            {data.rankings.topByRevenue.map((item) => (
              <div key={item.business_id} className="flex items-center justify-between rounded-2xl border border-border/70 bg-background/65 p-4">
                <div>
                  <div className="font-medium text-foreground">{item.business_name}</div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    Acumulado {formatCurrency(item.total_revenue_received_cents)}
                  </div>
                </div>
                <Badge variant="success">{formatCurrency(item.revenue_received_this_month_cents)}</Badge>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Maior risco de churn">
          <div className="space-y-3">
            {data.rankings.atRisk.map((item) => (
              <div key={item.business_id} className="flex items-center justify-between rounded-2xl border border-border/70 bg-background/65 p-4">
                <div>
                  <div className="font-medium text-foreground">{item.business_name}</div>
                  <div className="mt-1 text-sm text-muted-foreground">Score {item.risk_score}</div>
                </div>
                <RiskTag value={item.risk_level} />
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel title="Alertas operacionais" description="Itens que exigem acompanhamento proximo.">
          <div className="space-y-3">
            {[
              `Pagamentos vencidos: ${data.alerts.overduePayments.length}`,
              `Cancelamentos solicitados: ${data.alerts.cancellationRequested.length}`,
              `Empresas acima do plano: ${data.alerts.abovePlanLimit.length}`,
              `Sem profissionais ativos: ${data.alerts.withoutProfessionals.length}`,
              `Sem servicos ativos: ${data.alerts.withoutServices.length}`,
              `Billing e-mails travados: ${data.alerts.billingEmailsProcessing.length}`,
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-2xl border border-border/70 bg-background/65 p-4">
                <AlertTriangle className="size-4 text-amber-500" />
                <span className="text-sm text-foreground">{item}</span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Sessoes abertas ha mais tempo">
          <div className="space-y-3">
            {data.alerts.longOpenSessions.length === 0 ? (
              <EmptyState
                title="Sem alertas de sessao"
                description="Nenhuma sessao aberta por muito tempo foi encontrada."
                className="min-h-48"
              />
            ) : (
              data.alerts.longOpenSessions.map((item) => (
                <div key={item.session_id} className="rounded-2xl border border-border/70 bg-background/65 p-4">
                  <div className="font-medium text-foreground">{item.business_name}</div>
                  <div className="mt-1 text-sm text-muted-foreground">{item.customer_name}</div>
                  <div className="mt-3 text-sm text-muted-foreground">{formatDateTime(item.updated_at)}</div>
                </div>
              ))
            )}
          </div>
        </Panel>

        <Panel title="Atividades prioritarias">
          <div className="space-y-3">
            {data.rankings.topByGrowth.slice(0, 3).map((item) => (
              <div key={item.business_id} className="rounded-2xl border border-border/70 bg-background/65 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="font-medium text-foreground">{item.business_name}</div>
                    <div className="mt-1 text-sm text-muted-foreground">
                      Crescimento {formatPercent(typeof item.value === "number" ? item.value : 0)}
                    </div>
                  </div>
                  <Badge variant="info">Prioridade</Badge>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
