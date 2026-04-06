"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DetailGrid } from "@/components/ui/detail-grid";
import { formatDateTime } from "@/lib/utils/format";

type AdminDetail = Awaited<ReturnType<typeof import("@/server/queries/admins").getAdminDetail>>;

export function AdminDetailView({ data }: { data: AdminDetail }) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <CardTitle className="text-2xl">{data.admin.name}</CardTitle>
            <p className="mt-2 text-sm text-muted-foreground">{data.admin.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="info">{data.admin.role}</Badge>
            {data.admin.is_active ? <Badge variant="success">Ativo</Badge> : <Badge variant="muted">Inativo</Badge>}
          </div>
        </CardHeader>
        <CardContent>
          <DetailGrid
            items={[
              { label: "Nome", value: data.admin.name },
              { label: "E-mail", value: data.admin.email },
              { label: "Role", value: <Badge variant="info">{data.admin.role}</Badge> },
              { label: "Status", value: data.admin.is_active ? "Ativo" : "Inativo" },
              { label: "Ultimo login", value: formatDateTime(data.admin.last_login_at) },
              { label: "Criado em", value: formatDateTime(data.admin.created_at) },
            ]}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Auditoria do admin</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {data.auditLogs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border/80 bg-muted/30 p-6 text-sm text-muted-foreground">
              Nenhum registro de auditoria encontrado para este admin.
            </div>
          ) : (
            data.auditLogs.map((item) => (
              <div key={item.id} className="rounded-2xl border border-border/70 bg-background/65 p-4">
                <div className="font-medium text-foreground">
                  {item.action} • {formatDateTime(item.created_at)}
                </div>
                <div className="mt-2 text-sm text-muted-foreground">
                  {item.entity_type}
                  {item.entity_id ? ` • ${item.entity_id}` : ""}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
