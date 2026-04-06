"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DetailGrid } from "@/components/ui/detail-grid";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusTag } from "@/components/data-table/status-tag";
import { formatDateTime, formatPercent } from "@/lib/utils/format";

type ProfessionalDetail = Awaited<ReturnType<typeof import("@/server/queries/professionals").getProfessionalDetail>>;

function EmptyListMessage({ text }: { text: string }) {
  return <div className="rounded-2xl border border-dashed border-border/80 bg-muted/30 p-6 text-sm text-muted-foreground">{text}</div>;
}

export function ProfessionalDetailView({ data }: { data: ProfessionalDetail }) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <CardTitle className="text-2xl">{data.professional.professional_name}</CardTitle>
            <p className="mt-2 text-sm text-muted-foreground">{data.professional.email ?? "Sem e-mail"}</p>
          </div>
          {data.professional.is_active ? <Badge variant="success">Ativo</Badge> : <Badge variant="muted">Inativo</Badge>}
        </CardHeader>
        <CardContent>
          <DetailGrid
            items={[
              { label: "Nome", value: data.professional.professional_name },
              {
                label: "Empresa",
                value: data.business ? (
                  <Link href={`/businesses/${data.business.id}`} className="font-medium text-primary">
                    {data.business.name}
                  </Link>
                ) : (
                  "-"
                ),
              },
              { label: "E-mail", value: data.professional.email ?? "-" },
              { label: "Status", value: data.professional.is_active ? "Ativo" : "Inativo" },
              { label: "Bio", value: data.profile?.bio ?? "Sem biografia cadastrada.", span: 2 },
              { label: "Ocupacao", value: formatPercent(data.professional.occupancy_rate) },
              { label: "Agendamentos no mes", value: data.professional.appointments_this_month },
            ]}
          />
        </CardContent>
      </Card>

      <Tabs defaultValue="availability">
        <TabsList>
          <TabsTrigger value="availability">Disponibilidade</TabsTrigger>
          <TabsTrigger value="appointments">Agenda recente</TabsTrigger>
        </TabsList>

        <TabsContent value="availability">
          <Card>
            <CardContent className="space-y-3 pt-6">
              {data.availability.length === 0 ? (
                <EmptyListMessage text="Nenhum horario de disponibilidade encontrado." />
              ) : (
                data.availability.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-border/70 bg-background/65 p-4">
                    <div className="font-medium text-foreground">Dia {item.weekday}</div>
                    <div className="mt-2 text-sm text-muted-foreground">
                      {item.open_time} - {item.close_time}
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
                <EmptyListMessage text="Nenhum agendamento recente encontrado." />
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
      </Tabs>
    </div>
  );
}
