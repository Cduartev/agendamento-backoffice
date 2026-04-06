import { cn } from "@/lib/utils";

export type DetailGridItem = {
  label: string;
  value: React.ReactNode;
  span?: 1 | 2 | 3 | 4;
};

export function DetailGrid({
  items,
  columns = 2,
  className,
}: {
  items: DetailGridItem[];
  columns?: 2 | 3 | 4;
  className?: string;
}) {
  const columnClass =
    columns === 4
      ? "lg:grid-cols-4"
      : columns === 3
        ? "lg:grid-cols-3"
        : "lg:grid-cols-2";

  return (
    <div className={cn("grid gap-4 md:grid-cols-2", columnClass, className)}>
      {items.map((item) => (
        <div
          key={`${item.label}-${String(item.value)}`}
          className={cn(
            "rounded-2xl border border-border/70 bg-background/65 p-4 shadow-sm",
            item.span === 2 && "md:col-span-2",
            item.span === 3 && "md:col-span-2 lg:col-span-3",
            item.span === 4 && "md:col-span-2 lg:col-span-4",
          )}
        >
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {item.label}
          </div>
          <div className="mt-2 text-sm leading-6 text-foreground">{item.value}</div>
        </div>
      ))}
    </div>
  );
}
