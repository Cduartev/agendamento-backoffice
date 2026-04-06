import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type ResultStateProps = {
  eyebrow: string;
  title: string;
  description: string;
  icon?: LucideIcon;
  actionHref: string;
  actionLabel: string;
};

export function ResultState({
  eyebrow,
  title,
  description,
  icon: Icon = ShieldAlert,
  actionHref,
  actionLabel,
}: ResultStateProps) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <Card className="w-full max-w-xl overflow-hidden">
        <CardContent className="relative px-8 pb-8 pt-8 text-center">
          <div className="absolute inset-x-0 top-0 h-40 bg-[radial-gradient(circle_at_top,rgba(124,58,237,0.16),transparent_55%),radial-gradient(circle_at_bottom_right,rgba(37,99,235,0.1),transparent_38%)]" />
          <div className="relative">
            <div className="mx-auto flex size-16 items-center justify-center rounded-[24px] bg-primary/12 text-primary">
              <Icon className="size-8" />
            </div>
            <div className="mt-6 text-[11px] font-semibold uppercase tracking-[0.24em] text-primary">
              {eyebrow}
            </div>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-foreground">{title}</h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted-foreground">{description}</p>
            <div className="mt-8">
              <Button asChild size="lg">
                <Link href={actionHref}>
                  {actionLabel}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
