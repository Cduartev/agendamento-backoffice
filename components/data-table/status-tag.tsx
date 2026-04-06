"use client";

import { Badge } from "@/components/ui/badge";

const variantMap: Record<
  string,
  "default" | "secondary" | "outline" | "success" | "warning" | "destructive" | "info" | "muted"
> = {
  active: "success",
  trial: "info",
  past_due: "warning",
  canceled: "destructive",
  cancelled: "destructive",
  inactive: "muted",
  pending: "warning",
  processing: "warning",
  confirmed: "info",
  completed: "success",
  denied: "destructive",
  no_show: "destructive",
  open: "info",
  closed: "success",
  sent: "success",
  approved: "success",
};

export function StatusTag({ value }: { value: string | null | undefined }) {
  const normalized = (value ?? "unknown").toLowerCase();

  return <Badge variant={variantMap[normalized] ?? "outline"}>{(value ?? "unknown").toUpperCase()}</Badge>;
}
