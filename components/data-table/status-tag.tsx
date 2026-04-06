"use client";

import { Tag } from "antd";

export function StatusTag({ value }: { value: string | null | undefined }) {
  const normalized = (value ?? "unknown").toLowerCase();

  const colorMap: Record<string, string> = {
    active: "green",
    trial: "blue",
    past_due: "orange",
    canceled: "red",
    cancelled: "red",
    inactive: "default",
    pending: "gold",
    processing: "gold",
    confirmed: "cyan",
    completed: "green",
    denied: "red",
    no_show: "volcano",
    open: "blue",
    closed: "green",
    sent: "green",
    approved: "green",
  };

  return <Tag color={colorMap[normalized] ?? "default"}>{(value ?? "unknown").toUpperCase()}</Tag>;
}
