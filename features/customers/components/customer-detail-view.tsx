"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DetailGrid } from "@/components/ui/detail-grid";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusTag } from "@/components/data-table/status-tag";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils/format";

type CustomerDetail = Awaited<ReturnType<typeof import("@/server/queries/customers").getCustomerDetail>>;

function EmptyListMessage({ text }: { text: string }) {
  return <div className="rounded-2xl border border-dashed border-border/80 bg-muted/30 p-6 text-sm text-muted-foreground">{text}</div>;
}

export function CustomerDetailView({ data }: { data: CustomerDetail }) {
  return (
    <div className="space-y-6">
      <StatGrid>
        <StatCard title="Visitas" value={data.customer.visit_count} />
        <StatCard title="Gasto total" value={formatCurrency(data.customer.total_spent_cents)} accent="success" />
        <StatCard title="Agendamentos" value={data.customer.total_appointments} accent="info" />
        <StatCard title="Sessoes" value={data.customer.total_sessions} accent="warning" />
      </StatGrid>

      <Card>
        <CardHeader>
          <CardTitle>Dados gerais</CardTitle>
        </CardHeader>
        <CardContent>
          <DetailGrid
            items={[
              { label: "Nome", value: data.customer.customer_name },
              { label: "E-mail", value: data.customer.email },
              { label: "Telefone", value: data.customer.phone },
              { label: "Aniversario", value: formatDate(data.customer.birthday) },
              { label: "Primeira visita", value: formatDateTime(data.customer.first_visit_at) },
              { label: "Ultima visita", value: formatDateTime(data.customer.last_visit_at) },
            ]}
          />
        </CardContent>
      </Card>

      <Tabs defaultValue="businesses">
        <TabsList>
          <TabsTrigger value="businesses">Empresas vinculadas</TabsTrigger>
          <TabsTrigger value="appointments">Agendamentos</TabsTrigger>
          <TabsTrigger value="sessions">Sessoes</TabsTrigger>
          <TabsTrigger value="recurring">Recorrencias</TabsTrigger>
          <TabsTrigger value="anamnese">Anamnese</TabsTrigger>
          <TabsTrigger value="internal-notes">Observacoes internas</TabsTrigger>
        </TabsList>

        <TabsContent value="businesses">
          <Card>
            <CardContent className="space-y-3 pt-6">
              {data.businesses.length === 0 ? (
                <EmptyListMessage text="Nenhuma empresa vinculada encontrada." />
              ) : (
                data.businesses.map((item) => (
                  <div key={item.business_id} className="rounded-2xl border border-border/70 bg-background/65 p-4">
                    <div className="font-medium text-foreground">
                      {item.business ? (
                        <Link href={`/businesses/${item.business.id}`} className="text-primary">
                          {item.business.name}
                        </Link>
                      ) : (
                        "Empresa removida"
                      )}
                    </div>
                    <div className="mt-2 text-sm text-muted-foreground">
                      {item.visit_count} visitas • {formatCurrency(item.total_spent_cents)}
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
                          {item.business_name}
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
                          {item.business_name}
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

        <TabsContent value="recurring">
          <Card>
            <CardContent className="space-y-3 pt-6">
              {data.recurring.length === 0 ? (
                <EmptyListMessage text="Nenhuma recorrencia encontrada." />
              ) : (
                data.recurring.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-border/70 bg-background/65 p-4">
                    <div className="font-medium text-foreground">{item.frequency} • {item.preferred_time}</div>
                    <div className="mt-2 text-sm text-muted-foreground">{item.notes ?? "Sem observacoes"}</div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="anamnese">
          <Card>
            <CardContent className="space-y-3 pt-6">
              {data.anamnese.length === 0 ? (
                <EmptyListMessage text="Nenhuma versao de anamnese encontrada." />
              ) : (
                data.anamnese.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-border/70 bg-background/65 p-4">
                    <div className="font-medium text-foreground">Versao {item.version}</div>
                    <div className="mt-2 text-sm text-muted-foreground">
                      {item.is_current ? "Atual" : "Historica"} • {formatDateTime(item.updated_at)}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="internal-notes">
          <Card>
            <CardContent className="space-y-3 pt-6">
              {data.internalNotes.length === 0 ? (
                <EmptyListMessage text="Nenhuma observacao interna encontrada." />
              ) : (
                data.internalNotes.map((item) => (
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
