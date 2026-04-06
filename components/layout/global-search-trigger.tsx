"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { SearchOutlined } from "@ant-design/icons";
import { Button, Empty, Input, List, Modal, Space, Tag, Tooltip, Typography } from "antd";

type SearchItem = {
  id: string;
  type: string;
  title: string;
  subtitle: string;
  href: string;
};

export function GlobalSearchTrigger() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const searchQuery = useQuery({
    queryKey: ["global-search", query],
    queryFn: async () => {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      return (await response.json()) as { items: SearchItem[] };
    },
    enabled: open && query.trim().length >= 2,
  });

  return (
    <>
      <Tooltip title="Busca global">
        <Button
          aria-label="Busca global"
          icon={<SearchOutlined />}
          shape="circle"
          type="text"
          onClick={() => setOpen(true)}
        />
      </Tooltip>
      <Modal
        open={open}
        footer={null}
        onCancel={() => setOpen(false)}
        title="Busca global"
        width={760}
      >
        <Space direction="vertical" className="!flex" size={16}>
          <Input
            autoFocus
            placeholder="Buscar empresa, cliente, profissional, serviço, pagamento ou assinatura"
            prefix={<SearchOutlined />}
            size="large"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />

          {query.trim().length < 2 ? (
            <Empty description="Digite ao menos 2 caracteres para buscar." image={Empty.PRESENTED_IMAGE_SIMPLE} />
          ) : (
            <List
              loading={searchQuery.isFetching}
              dataSource={searchQuery.data?.items ?? []}
              locale={{ emptyText: "Nenhum resultado encontrado." }}
              renderItem={(item) => (
                <List.Item>
                  <div className="flex w-full items-center justify-between gap-4">
                    <div>
                      <Typography.Text strong>{item.title}</Typography.Text>
                      <div className="text-xs text-slate-500">{item.subtitle}</div>
                    </div>
                    <Space>
                      <Tag color="blue">{item.type}</Tag>
                      <Button type="link" onClick={() => setOpen(false)}>
                        <Link href={item.href}>Abrir</Link>
                      </Button>
                    </Space>
                  </div>
                </List.Item>
              )}
            />
          )}
        </Space>
      </Modal>
    </>
  );
}
