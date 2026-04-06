import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em]",
  {
    variants: {
      variant: {
        default: "border-primary/20 bg-primary/12 text-primary",
        secondary: "border-border/80 bg-secondary text-secondary-foreground",
        outline: "border-border/80 bg-transparent text-foreground",
        success: "border-emerald-500/20 bg-emerald-500/12 text-emerald-600 dark:text-emerald-300",
        warning: "border-amber-500/20 bg-amber-500/12 text-amber-600 dark:text-amber-300",
        destructive: "border-rose-500/20 bg-rose-500/12 text-rose-600 dark:text-rose-300",
        info: "border-sky-500/20 bg-sky-500/12 text-sky-600 dark:text-sky-300",
        muted: "border-border/70 bg-muted/70 text-muted-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
