"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DetailGrid } from "@/components/ui/detail-grid";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusTag } from "@/components/data-table/status-tag";
import { formatDateTime } from "@/lib/utils/format";

type AppointmentDetail = Awaited<ReturnType<typeof import("@/server/queries/appointments").getAppointmentDetail>>;

export function AppointmentDetailView({ data }: { data: AppointmentDetail }) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Resumo do agendamento</CardTitle>
        </CardHeader>
        <CardContent>
          <DetailGrid
            items={[
              { label: "Empresa", value: data.appointment.business_name },
              { label: "Cliente", value: data.appointment.customer_name },
              { label: "Telefone", value: data.appointment.customer_phone },
              { label: "E-mail", value: data.appointment.customer_email },
              { label: "Profissional", value: data.appointment.professional_name ?? "-" },
              { label: "Servicos", value: data.appointment.service_names ?? "-" },
              { label: "Inicio", value: formatDateTime(data.appointment.start_datetime) },
              { label: "Fim", value: formatDateTime(data.appointment.end_datetime) },
              { label: "Status", value: <StatusTag value={data.appointment.status} /> },
              { label: "Motivo de negacao", value: data.appointment.denied_reason ?? "-" },
            ]}
          />
        </CardContent>
      </Card>

      <Tabs defaultValue="session">
        <TabsList>
          <TabsTrigger value="session">Sessao</TabsTrigger>
          <TabsTrigger value="notes">Notas da sessao</TabsTrigger>
        </TabsList>
        <TabsContent value="session">
          <Card>
            <CardContent className="pt-6">
              {data.session ? (
                <DetailGrid
                  items={[
                    {
                      label: "Sessao",
                      value: <Link href={`/sessions/${data.session.id}`} className="font-medium text-primary">{data.session.id}</Link>,
                    },
                    { label: "Status", value: <StatusTag value={data.session.status} /> },
                    { label: "Iniciada em", value: formatDateTime(data.session.started_at) },
                    { label: "Fechada em", value: formatDateTime(data.session.closed_at) },
                  ]}
                />
              ) : (
                <div className="rounded-2xl border border-dashed border-border/80 bg-muted/30 p-6 text-sm text-muted-foreground">
                  Nenhuma sessao vinculada.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="notes">
          <Card>
            <CardContent className="space-y-3 pt-6">
              {data.sessionNotes.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border/80 bg-muted/30 p-6 text-sm text-muted-foreground">
                  Nenhuma nota encontrada.
                </div>
              ) : (
                data.sessionNotes.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-border/70 bg-background/65 p-4">
                    <div className="font-medium text-foreground">
                      {item.note_type} • {formatDateTime(item.created_at)}
                    </div>
                    <div className="mt-2 text-sm leading-6 text-muted-foreground">{item.content}</div>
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
