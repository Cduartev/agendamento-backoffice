import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type PageShellProps = {
  title: string;
  subtitle?: string;
  extra?: React.ReactNode;
  children: React.ReactNode;
};

export function PageShell({ title, subtitle, extra, children }: PageShellProps) {
  return (
    <div className="space-y-6">
      <Card className="overflow-hidden">
        <CardHeader className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
              Nexos Admin
            </div>
            <CardTitle className="text-2xl tracking-tight sm:text-3xl">{title}</CardTitle>
            {subtitle ? <CardDescription className="max-w-3xl leading-7">{subtitle}</CardDescription> : null}
          </div>
          {extra ? <div className="flex flex-wrap items-center gap-3">{extra}</div> : null}
        </CardHeader>
      </Card>
      {children}
    </div>
  );
}
