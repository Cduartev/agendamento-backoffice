"use client";

import { BulbOutlined, MoonOutlined } from "@ant-design/icons";
import { Button, Tooltip } from "antd";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <Tooltip title={isDark ? "Ativar modo claro" : "Ativar modo escuro"}>
      <Button
        aria-label="Alternar tema"
        icon={isDark ? <BulbOutlined /> : <MoonOutlined />}
        onClick={() => setTheme(isDark ? "light" : "dark")}
        shape="circle"
        type="text"
      />
    </Tooltip>
  );
}
