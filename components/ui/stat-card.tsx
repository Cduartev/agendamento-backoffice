import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type StatCardProps = {
  title: string;
  value: React.ReactNode;
  description?: React.ReactNode;
  icon?: LucideIcon;
  accent?: "default" | "info" | "success" | "warning" | "danger";
  className?: string;
};

const accentClasses: Record<NonNullable<StatCardProps["accent"]>, string> = {
  default: "from-primary/14 to-secondary/8 text-primary",
  info: "from-secondary/14 to-secondary/8 text-secondary",
  success: "from-emerald-500/15 to-emerald-500/5 text-emerald-500",
  warning: "from-amber-500/15 to-orange-500/10 text-amber-500",
  danger: "from-rose-500/15 to-pink-500/10 text-rose-500",
};

export function StatCard({
  title,
  value,
  description,
  icon: Icon = ArrowUpRight,
  accent = "default",
  className,
}: StatCardProps) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardContent className="relative px-5 pb-5 pt-5">
        <div
          className={cn(
            "absolute inset-x-0 top-0 h-20 bg-gradient-to-br opacity-75",
            accentClasses[accent],
          )}
        />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              {title}
            </p>
            <div className="mt-4 text-2xl font-semibold tracking-tight text-foreground">{value}</div>
            {description ? (
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
            ) : null}
          </div>
          <div className="flex size-12 items-center justify-center rounded-2xl border border-border/70 bg-background shadow-sm">
            <Icon className="size-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function StatGrid({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn("grid gap-4 md:grid-cols-2 xl:grid-cols-4", className)}>{children}</div>;
}
