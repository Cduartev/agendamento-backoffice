"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ProLayout } from "@ant-design/pro-components";
import { Avatar, Typography } from "antd";
import { ROLE_LABELS } from "@/lib/rbac/permissions";
import type { AdminRole } from "@/types/admin";
import { GlobalSearchTrigger } from "@/components/layout/global-search-trigger";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { navigationItems } from "@/components/layout/navigation";

type AppShellProps = {
  adminName: string;
  adminEmail: string;
  adminRole: AdminRole;
  children: React.ReactNode;
};

export function AppShell({
  adminName,
  adminEmail,
  adminRole,
  children,
}: AppShellProps) {
  const pathname = usePathname();

  return (
    <ProLayout
      title="Agendamento"
      logo={<span className="text-base font-bold text-white">AG</span>}
      layout="side"
      contentWidth="Fluid"
      route={{ routes: navigationItems }}
      location={{ pathname }}
      fixSiderbar
      siderWidth={252}
      token={{
        header: {
          colorBgHeader: "transparent",
        },
      }}
      bgLayoutImgList={[]}
      menuItemRender={(item, dom) =>
        item.path ? (
          <Link href={item.path} className="flex items-center gap-2">
            {dom}
          </Link>
        ) : (
          dom
        )
      }
      headerTitleRender={() => (
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-2xl bg-white/10 text-white shadow-sm">
            AG
          </div>
          <div className="leading-tight">
            <Typography.Text className="!mb-0 !block !text-sm !font-semibold !text-white">
              Backoffice Global
            </Typography.Text>
            <Typography.Text className="!text-xs !text-slate-300">
              Administração corporativa
            </Typography.Text>
          </div>
        </div>
      )}
      menuFooterRender={(props) =>
        props?.collapsed ? null : (
          <div className="mx-3 mb-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-slate-200 backdrop-blur">
            <div className="text-xs uppercase tracking-[0.18em] text-slate-400">Sessão</div>
            <div className="mt-2 text-sm font-semibold">{adminName}</div>
            <div className="text-xs text-slate-400">{ROLE_LABELS[adminRole]}</div>
          </div>
        )
      }
      actionsRender={() => [<GlobalSearchTrigger key="search" />, <ThemeToggle key="theme" />]}
      avatarProps={{
        src: undefined,
        size: "small",
        title: adminName,
        render: (_, defaultDom) => (
          <div className="flex items-center gap-3 rounded-full border border-border bg-card/80 px-3 py-1.5 shadow-sm backdrop-blur">
            <Avatar size="small">{adminName.slice(0, 1).toUpperCase()}</Avatar>
            <div className="hidden text-right md:block">
              <div className="text-xs font-semibold text-foreground">{adminName}</div>
              <div className="text-[11px] text-muted-foreground">{adminEmail}</div>
            </div>
            {defaultDom}
          </div>
        ),
      }}
      menuProps={{
        mode: "inline",
      }}
    >
      <div className="min-h-[calc(100vh-24px)] p-4 md:p-6">{children}</div>
    </ProLayout>
  );
}
