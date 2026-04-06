"use client";

import { theme, App as AntApp, ConfigProvider } from "antd";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider, useTheme } from "next-themes";
import { type ReactNode, useMemo, useState } from "react";
import { Toaster } from "sonner";

type ProvidersProps = {
  children: ReactNode;
};

function AntDesignProvider({ children }: ProvidersProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const antTheme = useMemo(
    () => ({
      algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
      token: {
        colorPrimary: isDark ? "#2dd4bf" : "#0f766e",
        colorSuccess: "#16a34a",
        colorWarning: "#d97706",
        colorError: "#dc2626",
        colorInfo: "#0284c7",
        borderRadius: 18,
        fontFamily: "var(--font-manrope), sans-serif",
        colorBgBase: "var(--background)",
        colorBgContainer: "var(--card)",
        colorText: "var(--foreground)",
      },
      components: {
        Layout: {
          siderBg: "var(--sidebar)",
          headerBg: "transparent",
          bodyBg: "transparent",
          triggerBg: "var(--sidebar)",
          triggerColor: "var(--sidebar-foreground)",
        },
        Menu: {
          darkItemBg: "transparent",
          darkItemHoverBg: "rgba(148, 163, 184, 0.12)",
          darkItemSelectedBg: "rgba(45, 212, 191, 0.18)",
          darkItemColor: "var(--sidebar-foreground)",
          darkItemSelectedColor: "#ffffff",
          itemBorderRadius: 14,
        },
        Card: {
          borderRadiusLG: 24,
        },
      },
      cssVar: true,
    }),
    [isDark],
  );

  return (
    <ConfigProvider theme={antTheme}>
      <AntApp>{children}</AntApp>
    </ConfigProvider>
  );
}

export function AppProviders({ children }: ProvidersProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <QueryClientProvider client={queryClient}>
        <AntDesignProvider>{children}</AntDesignProvider>
        <Toaster richColors theme="system" closeButton position="top-right" />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
