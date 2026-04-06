import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageShell } from "@/components/layout/page-shell";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";

type FeatureFlag = Database["public"]["Tables"]["admin_feature_flags"]["Row"];

export default async function SettingsPage() {
  const admin = createAdminSupabaseClient();
  const { data } = await admin.from("admin_feature_flags").select("*").order("key", { ascending: true });
  const flags = (data ?? []) as FeatureFlag[];

  return (
    <PageShell
      title="Configuracoes"
      subtitle="Feature flags administrativas, ambiente e parametros globais do backoffice."
    >
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ambiente</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="rounded-2xl border border-border/70 bg-background/40 p-4">
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">App URL</div>
              <div className="mt-2 break-all text-sm text-foreground">{process.env.NEXT_PUBLIC_APP_URL}</div>
            </div>
            <div className="rounded-2xl border border-border/70 bg-background/40 p-4">
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Supabase URL</div>
              <div className="mt-2 break-all text-sm text-foreground">{process.env.NEXT_PUBLIC_SUPABASE_URL}</div>
            </div>
            <div className="rounded-2xl border border-border/70 bg-background/40 p-4">
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Modo</div>
              <div className="mt-3">
                <Badge variant={process.env.NODE_ENV === "production" ? "success" : "warning"}>
                  {process.env.NODE_ENV}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Feature Flags</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            {flags.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border/80 bg-background/30 p-6 text-sm text-muted-foreground">
                Nenhuma feature flag cadastrada.
              </div>
            ) : (
              flags.map((item) => (
                <div key={item.id} className="rounded-2xl border border-border/70 bg-background/40 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="font-medium text-foreground">{item.key}</div>
                      <div className="mt-1 text-sm text-muted-foreground">{item.description ?? "Sem descricao"}</div>
                    </div>
                    <Badge variant="outline">{JSON.stringify(item.value)}</Badge>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}
