"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DetailGrid } from "@/components/ui/detail-grid";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusTag } from "@/components/data-table/status-tag";
import { formatDateTime } from "@/lib/utils/format";

type SessionDetail = Awaited<ReturnType<typeof import("@/server/queries/sessions").getSessionDetail>>;

export function SessionDetailView({ data }: { data: SessionDetail }) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Resumo da sessao</CardTitle>
        </CardHeader>
        <CardContent>
          <DetailGrid
            items={[
              { label: "Empresa", value: data.session.business_name },
              { label: "Cliente", value: data.session.customer_name },
              {
                label: "Agendamento",
                value: data.appointment ? (
                  <Link href={`/appointments/${data.appointment.appointment_id}`} className="font-medium text-primary">
                    {data.appointment.appointment_id}
                  </Link>
                ) : (
                  "-"
                ),
              },
              { label: "Status", value: <StatusTag value={data.session.status} /> },
              { label: "Iniciada em", value: formatDateTime(data.session.started_at) },
              { label: "Fechada em", value: formatDateTime(data.session.closed_at) },
              { label: "Resumo", value: data.session.summary ?? "Sem resumo preenchido.", span: 2 },
            ]}
          />
        </CardContent>
      </Card>

      <Tabs defaultValue="notes">
        <TabsList>
          <TabsTrigger value="notes">Notas</TabsTrigger>
        </TabsList>
        <TabsContent value="notes">
          <Card>
            <CardContent className="space-y-3 pt-6">
              {data.notes.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border/80 bg-muted/30 p-6 text-sm text-muted-foreground">
                  Nenhuma nota encontrada para esta sessao.
                </div>
              ) : (
                data.notes.map((item) => (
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
