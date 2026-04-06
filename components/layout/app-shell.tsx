"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  SearchX,
} from "lucide-react";
import { ROLE_LABELS } from "@/lib/rbac/permissions";
import type { AdminRole } from "@/types/admin";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  navigationByPath,
  navigationItems,
  navigationSections,
} from "@/components/layout/navigation";
import { GlobalSearchTrigger } from "@/components/layout/global-search-trigger";
import { cn } from "@/lib/utils";

type AppShellProps = {
  adminName: string;
  adminEmail: string;
  adminRole: AdminRole;
  children: React.ReactNode;
};

function buildBreadcrumbs(pathname: string) {
  const segments = pathname.split("/").filter(Boolean);
  const breadcrumbs = [{ label: "Nexos Admin", href: "/dashboard" }];

  let currentPath = "";
  for (const segment of segments) {
    currentPath += `/${segment}`;
    if (breadcrumbs.some((item) => item.href === currentPath)) {
      continue;
    }

    const navigationItem = navigationByPath.get(currentPath);
    breadcrumbs.push({
      label: navigationItem?.name ?? segment,
      href: currentPath,
    });
  }

  return breadcrumbs;
}

function SidebarNavigation({
  collapsed,
  pathname,
  onNavigate,
  onToggleCollapse,
}: {
  collapsed?: boolean;
  pathname: string;
  onNavigate?: () => void;
  onToggleCollapse?: () => void;
}) {
  const [searchTerm, setSearchTerm] = useState("");

  const sections = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const groupedItems = navigationItems.reduce<Record<string, typeof navigationItems>>((accumulator, item) => {
      const sectionMeta = navigationSections[item.section as keyof typeof navigationSections];
      const haystack = [
        item.name,
        item.description,
        item.section,
        sectionMeta?.label,
        sectionMeta?.description,
        ...(item.keywords ?? []),
      ]
        .join(" ")
        .toLowerCase();

      if (query && !haystack.includes(query)) {
        return accumulator;
      }

      accumulator[item.section] ??= [];
      accumulator[item.section].push(item);
      return accumulator;
    }, {});

    return Object.entries(navigationSections)
      .map(([sectionKey, meta]) => ({
        key: sectionKey,
        ...meta,
        items: groupedItems[sectionKey] ?? [],
      }))
      .filter((section) => section.items.length > 0);
  }, [searchTerm]);

  const hasResults = sections.length > 0;

  return (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          "border-b border-sidebar-border px-4 pb-5 pt-5",
          collapsed ? "flex justify-center" : "space-y-4",
        )}
      >
        <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
          <div className="flex size-11 items-center justify-center rounded-[18px] bg-primary text-sm font-semibold text-primary-foreground shadow-[0_18px_38px_-24px_rgba(124,58,237,0.4)]">
            NX
          </div>
          {!collapsed ? (
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-sidebar-foreground">Nexos Backoffice</div>
              <div className="truncate text-xs text-muted-foreground">Central administrativa global</div>
            </div>
          ) : null}
        </div>

        {!collapsed ? (
          <div className="rounded-[24px] border border-primary/10 bg-primary/[0.035] p-3">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
              Navegacao interna
            </div>
            <div className="mt-2 text-xs leading-5 text-muted-foreground">
              Localize rapidamente cada modulo do backoffice por nome, funcao ou contexto.
            </div>
            <div className="relative mt-3">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Buscar modulo..."
                className="h-11 rounded-2xl border-primary/10 bg-background pl-10 text-sm shadow-none"
              />
            </div>
          </div>
        ) : null}
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        {!hasResults && !collapsed ? (
          <div className="rounded-[24px] border border-dashed border-primary/20 bg-primary/[0.03] p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-sidebar-foreground">
              <SearchX className="size-4 text-primary" />
              Nenhum modulo encontrado
            </div>
            <div className="mt-2 text-sm leading-6 text-muted-foreground">
              Ajuste o termo da busca para localizar a area administrativa desejada.
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {sections.map((section) => (
              <div
                key={section.key}
                className={cn(
                  "rounded-[26px] border border-sidebar-border bg-background/70 p-3",
                  collapsed && "border-none bg-transparent p-0",
                )}
              >
                {!collapsed ? (
                  <div className="mb-3 px-2">
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-sm font-semibold text-sidebar-foreground">{section.label}</div>
                      <div className="rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                        {section.items.length}
                      </div>
                    </div>
                    <div className="mt-1 text-xs leading-5 text-muted-foreground">{section.description}</div>
                  </div>
                ) : null}
                <div className="space-y-1">
                  {section.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  pathname === item.path || (item.path !== "/dashboard" && pathname.startsWith(`${item.path}/`));

                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    onClick={onNavigate}
                    className={cn(
                      "group flex items-start rounded-2xl px-3 py-3 transition-all",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-[0_18px_34px_-24px_rgba(124,58,237,0.38)]"
                        : "text-sidebar-foreground hover:bg-primary/[0.06]",
                      collapsed && "justify-center px-2 py-2",
                    )}
                  >
                    <div
                      className={cn(
                        "flex size-10 shrink-0 items-center justify-center rounded-2xl transition-colors",
                        isActive
                          ? "bg-primary-foreground/12 text-primary-foreground"
                          : "bg-primary/[0.08] text-primary group-hover:bg-primary/[0.12]",
                      )}
                    >
                      <Icon className="size-4" />
                    </div>
                    {!collapsed ? (
                      <div className="ml-3 min-w-0">
                        <div
                          className={cn(
                            "truncate text-sm font-semibold",
                            isActive ? "text-primary-foreground" : "text-sidebar-foreground",
                          )}
                        >
                          {item.name}
                        </div>
                        <div
                          className={cn(
                            "mt-1 text-xs leading-5",
                            isActive ? "text-primary-foreground/80" : "text-muted-foreground",
                          )}
                        >
                          {item.description}
                        </div>
                      </div>
                    ) : null}
                  </Link>
                );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {onToggleCollapse ? (
        <div className="border-t border-sidebar-border p-3">
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start text-sidebar-foreground hover:bg-primary/[0.06] hover:text-primary",
              collapsed && "justify-center",
            )}
            onClick={onToggleCollapse}
          >
            {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
            {!collapsed ? <span>Recolher menu</span> : null}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export function AppShell({
  adminName,
  adminEmail,
  adminRole,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const breadcrumbs = buildBreadcrumbs(pathname);
  const pageMeta = navigationByPath.get(pathname);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="flex min-h-screen">
        <aside
          className={cn(
            "hidden border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col",
            collapsed ? "lg:w-24" : "lg:w-[18.5rem]",
          )}
        >
          <SidebarNavigation
            collapsed={collapsed}
            pathname={pathname}
            onToggleCollapse={() => setCollapsed((value) => !value)}
          />
        </aside>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent side="left" className="w-[min(88vw,22rem)] border-r bg-sidebar p-0 text-sidebar-foreground">
            <SidebarNavigation pathname={pathname} onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-30 border-b border-border/70 bg-background/92 backdrop-blur-xl">
              <div className="mx-auto flex w-full max-w-[1600px] items-center gap-4 px-4 py-4 md:px-6 lg:px-8">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <SheetTrigger asChild className="lg:hidden">
                    <Button variant="outline" size="icon" aria-label="Abrir menu">
                      <Menu className="size-4" />
                    </Button>
                  </SheetTrigger>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      {breadcrumbs.map((item, index) => (
                        <div key={item.href} className="flex items-center gap-2">
                          {index > 0 ? <ChevronRight className="size-3" /> : null}
                          <Link
                            href={item.href}
                            className={cn(
                              "truncate transition-colors hover:text-foreground",
                              index === breadcrumbs.length - 1 && "font-medium text-foreground",
                            )}
                          >
                            {item.label}
                          </Link>
                        </div>
                      ))}
                    </div>
                    <div className="mt-1 truncate text-lg font-semibold tracking-tight text-foreground">
                      {pageMeta?.name ?? "Painel administrativo"}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <GlobalSearchTrigger />

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card/90 px-3 py-2 text-left shadow-sm transition-colors hover:bg-accent/45">
                        <Avatar className="size-10">
                          <AvatarFallback>{adminName.slice(0, 1).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div className="hidden md:block">
                          <div className="text-sm font-semibold text-foreground">{adminName}</div>
                          <div className="text-xs text-muted-foreground">{ROLE_LABELS[adminRole]}</div>
                        </div>
                        <ChevronDown className="hidden size-4 text-muted-foreground md:block" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-64">
                      <DropdownMenuLabel>
                        <div className="text-sm font-semibold tracking-normal text-foreground">{adminName}</div>
                        <div className="mt-1 normal-case tracking-normal text-muted-foreground">{adminEmail}</div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleLogout}>
                        <LogOut className="size-4" />
                        Encerrar sessao
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </header>

            <main className="flex-1">
              <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-6 md:px-6 lg:px-8">
                {children}
              </div>
            </main>
          </div>
        </Sheet>
      </div>
    </div>
  );
}
