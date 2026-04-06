"use client";

import Link from "next/link";
import { ArrowRight, Building2, CircleDollarSign, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DetailGrid } from "@/components/ui/detail-grid";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusTag } from "@/components/data-table/status-tag";
import { formatCurrency, formatDateTime, formatPercent } from "@/lib/utils/format";

type BusinessDetail = Awaited<ReturnType<typeof import("@/server/queries/businesses").getBusinessDetail>>;

function EmptyListMessage({ text }: { text: string }) {
  return <div className="rounded-2xl border border-dashed border-border/80 bg-muted/30 p-6 text-sm text-muted-foreground">{text}</div>;
}

export function BusinessDetailView({ data }: { data: BusinessDetail }) {
  return (
    <div className="space-y-6">
      <Card className="overflow-hidden">
        <CardHeader className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
              <Building2 className="size-3.5" />
              Empresa monitorada
            </div>
            <CardTitle className="mt-3 text-3xl">{data.business.business_name}</CardTitle>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <StatusTag value={data.business.billing_status} />
              <Badge variant="outline">{data.business.plan_name ?? "Sem plano"}</Badge>
              {data.churn ? <Badge variant="warning">Churn {data.churn.risk_level}</Badge> : null}
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <Link href={`/payments?business_id=${data.business.business_id}`}>
                Pagamentos
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild>
              <Link href={`/subscriptions?business_id=${data.business.business_id}`}>
                Assinaturas
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </CardHeader>
      </Card>

      <StatGrid className="xl:grid-cols-3">
        <StatCard title="Clientes" value={data.metrics?.total_customers ?? 0} icon={Users} />
        <StatCard title="Profissionais ativos" value={data.metrics?.total_professionals_active ?? 0} accent="info" />
        <StatCard title="Servicos ativos" value={data.metrics?.total_services_active ?? 0} accent="warning" />
        <StatCard title="Agendamentos 30d" value={data.metrics?.appointments_30d ?? 0} />
        <StatCard
          title="Receita do mes"
          value={formatCurrency(data.metrics?.revenue_received_this_month_cents ?? 0)}
          icon={CircleDollarSign}
          accent="success"
        />
        <StatCard
          title="Risco de churn"
          value={`${data.churn?.risk_level ?? "baixo"} (${data.churn?.risk_score ?? 0})`}
          accent="danger"
        />
      </StatGrid>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Visao geral</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
          <TabsTrigger value="payments">Pagamentos</TabsTrigger>
          <TabsTrigger value="customers">Clientes</TabsTrigger>
          <TabsTrigger value="professionals">Profissionais</TabsTrigger>
          <TabsTrigger value="services">Servicos</TabsTrigger>
          <TabsTrigger value="appointments">Agendamentos</TabsTrigger>
          <TabsTrigger value="sessions">Sessoes</TabsTrigger>
          <TabsTrigger value="notes">Observacoes internas</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <Card>
            <CardContent className="pt-6">
              <DetailGrid
                items={[
                  { label: "Slug", value: data.business.business_slug },
                  { label: "Timezone", value: data.business.timezone },
                  { label: "Billing status", value: <StatusTag value={data.business.billing_status} /> },
                  { label: "Billing mode", value: data.business.billing_mode ?? "-" },
                  { label: "Plano", value: data.business.plan_name ?? "Sem plano" },
                  { label: "MRR estimado", value: formatCurrency(data.business.plan_price_cents ?? 0) },
                  { label: "Proximo vencimento", value: formatDateTime(data.business.next_due_at) },
                  { label: "Ultimo pagamento", value: formatDateTime(data.business.last_paid_at) },
                ]}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="billing">
          <Card>
            <CardContent className="pt-6">
              <DetailGrid
                items={[
                  { label: "Recebido no mes", value: formatCurrency(data.business.revenue_received_this_month_cents) },
                  { label: "Pendente", value: formatCurrency(data.business.revenue_pending_cents) },
                  { label: "Vencido", value: formatCurrency(data.business.revenue_overdue_cents) },
                  { label: "Subscription status", value: <StatusTag value={data.business.latest_subscription_status} /> },
                  {
                    label: "Cancelamento solicitado",
                    value: data.business.cancel_requested_at ? formatDateTime(data.business.cancel_requested_at) : "Nao",
                  },
                  {
                    label: "Cancelar no fim do periodo",
                    value: data.business.cancel_at_period_end ? "Sim" : "Nao",
                  },
                  { label: "Motivo de cancelamento", value: data.business.cancel_reason ?? "-" },
                  { label: "Detalhes", value: data.business.cancel_reason_details ?? "-" },
                ]}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardContent className="space-y-3 pt-6">
              {data.payments.length === 0 ? (
                <EmptyListMessage text="Nenhum pagamento encontrado." />
              ) : (
                data.payments.map((item) => (
                  <div key={item.payment_id} className="rounded-2xl border border-border/70 bg-background/65 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="font-medium text-foreground">{formatCurrency(item.amount_cents)}</div>
                        <div className="mt-2 text-sm text-muted-foreground">
                          {item.gateway ?? "gateway"} • {formatDateTime(item.created_at)}
                        </div>
                      </div>
                      <StatusTag value={item.status} />
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="customers">
          <Card>
            <CardContent className="space-y-3 pt-6">
              {data.customers.length === 0 ? (
                <EmptyListMessage text="Nenhum cliente encontrado." />
              ) : (
                data.customers.map((item) => (
                  <div key={item.customer_id} className="rounded-2xl border border-border/70 bg-background/65 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        {item.customer ? (
                          <Link href={`/customers/${item.customer.id}`} className="font-medium text-primary">
                            {item.customer.name}
                          </Link>
                        ) : (
                          <div className="font-medium text-foreground">Cliente removido</div>
                        )}
                        <div className="mt-2 text-sm text-muted-foreground">
                          {item.customer?.email ?? "Sem e-mail"} • visitas {item.visit_count}
                        </div>
                      </div>
                      <Badge variant="outline">{formatCurrency(item.total_spent_cents)}</Badge>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="professionals">
          <Card>
            <CardContent className="space-y-3 pt-6">
              {data.professionals.length === 0 ? (
                <EmptyListMessage text="Nenhum profissional encontrado." />
              ) : (
                data.professionals.map((item) => (
                  <div key={item.professional_id} className="rounded-2xl border border-border/70 bg-background/65 p-4">
                    <Link href={`/professionals/${item.professional_id}`} className="font-medium text-primary">
                      {item.professional_name}
                    </Link>
                    <div className="mt-2 text-sm text-muted-foreground">
                      {item.appointments_this_month} agendamentos • ocupacao {formatPercent(item.occupancy_rate ?? 0)}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="services">
          <Card>
            <CardContent className="space-y-3 pt-6">
              {data.services.length === 0 ? (
                <EmptyListMessage text="Nenhum servico encontrado." />
              ) : (
                data.services.map((item) => (
                  <div key={item.service_id} className="rounded-2xl border border-border/70 bg-background/65 p-4">
                    <div className="font-medium text-foreground">{item.service_name}</div>
                    <div className="mt-2 text-sm text-muted-foreground">
                      {item.total_appointments} usos • {formatCurrency(item.revenue_generated_cents)}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appointments">
          <Card>
            <CardContent className="space-y-3 pt-6">
              {data.appointments.length === 0 ? (
                <EmptyListMessage text="Nenhum agendamento encontrado." />
              ) : (
                data.appointments.map((item) => (
                  <div key={item.appointment_id} className="rounded-2xl border border-border/70 bg-background/65 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Link href={`/appointments/${item.appointment_id}`} className="font-medium text-primary">
                          {item.customer_name}
                        </Link>
                        <div className="mt-2 text-sm text-muted-foreground">
                          {item.service_names ?? "Sem servico"} • {formatDateTime(item.start_datetime)}
                        </div>
                      </div>
                      <StatusTag value={item.status} />
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sessions">
          <Card>
            <CardContent className="space-y-3 pt-6">
              {data.sessions.length === 0 ? (
                <EmptyListMessage text="Nenhuma sessao encontrada." />
              ) : (
                data.sessions.map((item) => (
                  <div key={item.session_id} className="rounded-2xl border border-border/70 bg-background/65 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Link href={`/sessions/${item.session_id}`} className="font-medium text-primary">
                          {item.customer_name}
                        </Link>
                        <div className="mt-2 text-sm text-muted-foreground">
                          {item.notes_count} notas • {formatDateTime(item.updated_at)}
                        </div>
                      </div>
                      <StatusTag value={item.status} />
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notes">
          <Card>
            <CardContent className="space-y-3 pt-6">
              {data.notes.length === 0 ? (
                <EmptyListMessage text="Nenhuma observacao interna encontrada." />
              ) : (
                data.notes.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-border/70 bg-background/65 p-4">
                    <div className="font-medium text-foreground">{formatDateTime(item.created_at)}</div>
                    <div className="mt-2 text-sm leading-6 text-muted-foreground">{item.note}</div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
