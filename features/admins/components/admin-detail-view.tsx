"use client";

import { Descriptions, List, Tag } from "antd";
import { ProCard } from "@ant-design/pro-components";
import { formatDateTime } from "@/lib/utils/format";

type AdminDetail = Awaited<ReturnType<typeof import("@/server/queries/admins").getAdminDetail>>;

export function AdminDetailView({ data }: { data: AdminDetail }) {
  return (
    <div className="space-y-4">
      <ProCard bordered>
        <Descriptions bordered column={2}>
          <Descriptions.Item label="Nome">{data.admin.name}</Descriptions.Item>
          <Descriptions.Item label="E-mail">{data.admin.email}</Descriptions.Item>
          <Descriptions.Item label="Role">
            <Tag color="blue">{data.admin.role}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Status">
            {data.admin.is_active ? <Tag color="green">Ativo</Tag> : <Tag>Inativo</Tag>}
          </Descriptions.Item>
          <Descriptions.Item label="Último login">{formatDateTime(data.admin.last_login_at)}</Descriptions.Item>
          <Descriptions.Item label="Criado em">{formatDateTime(data.admin.created_at)}</Descriptions.Item>
        </Descriptions>
      </ProCard>
      <ProCard title="Auditoria do admin" bordered>
        <List
          dataSource={data.auditLogs}
          renderItem={(item) => (
            <List.Item>
              <List.Item.Meta title={`${item.action} • ${formatDateTime(item.created_at)}`} description={`${item.entity_type}${item.entity_id ? ` • ${item.entity_id}` : ""}`} />
            </List.Item>
          )}
        />
      </ProCard>
    </div>
  );
}
