import { Card, Descriptions, List, Tag } from "antd";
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
      title="Configurações"
      subtitle="Feature flags administrativas, ambiente e parâmetros globais do backoffice."
    >
      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="!rounded-[24px] !border-border/80 !bg-card/85" title="Ambiente">
          <Descriptions bordered column={1}>
            <Descriptions.Item label="App URL">{process.env.NEXT_PUBLIC_APP_URL}</Descriptions.Item>
            <Descriptions.Item label="Supabase URL">{process.env.NEXT_PUBLIC_SUPABASE_URL}</Descriptions.Item>
            <Descriptions.Item label="Modo">
              <Tag color={process.env.NODE_ENV === "production" ? "green" : "gold"}>{process.env.NODE_ENV}</Tag>
            </Descriptions.Item>
          </Descriptions>
        </Card>
        <Card className="!rounded-[24px] !border-border/80 !bg-card/85" title="Feature Flags">
          <List
            dataSource={flags ?? []}
            renderItem={(item) => (
              <List.Item>
                <List.Item.Meta title={item.key} description={item.description ?? "Sem descrição"} />
                <Tag>{JSON.stringify(item.value)}</Tag>
              </List.Item>
            )}
          />
        </Card>
      </div>
    </PageShell>
  );
}
