import { ShieldCheck, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background px-4 py-8 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-7xl gap-8 lg:grid-cols-[1.08fr_minmax(0,30rem)] lg:items-center">
        <div className="hidden rounded-[32px] border border-sidebar-border bg-sidebar p-10 text-white shadow-[0_40px_120px_-72px_rgba(15,23,42,0.72)] lg:block">
          <div className="flex size-14 items-center justify-center rounded-[20px] bg-white/10 text-sm font-semibold tracking-[0.24em]">
            NX
          </div>
          <div className="mt-10 max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-300">
              <Sparkles className="size-3.5" />
              Nexos Backoffice
            </div>
            <h1 className="mt-6 text-5xl font-semibold tracking-tight text-white">
              Operacao administrativa com leitura clara e visual consistente.
            </h1>
            <p className="mt-5 text-base leading-8 text-slate-300">
              Acesso restrito para suporte, financeiro, auditoria e operacao da plataforma em um ambiente alinhado com a identidade da Nexos.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <div className="rounded-[26px] border border-white/10 bg-white/5 p-5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                Cobertura operacional
              </div>
              <div className="mt-3 text-lg font-semibold">Empresas, billing, agenda e auditoria</div>
              <div className="mt-2 text-sm leading-6 text-slate-300">
                Navegacao pensada para leitura rapida, filtros claros e tomada de decisao.
              </div>
            </div>
            <div className="rounded-[26px] border border-white/10 bg-white/5 p-5">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                <ShieldCheck className="size-3.5" />
                Seguranca
              </div>
              <div className="mt-3 text-lg font-semibold">Auth e roles administrativas separadas</div>
              <div className="mt-2 text-sm leading-6 text-slate-300">
                Sessao isolada do sistema principal, com governanca para equipe interna.
              </div>
            </div>
          </div>
        </div>

        <Card className="overflow-hidden">
          <CardContent className="px-6 pb-6 pt-6 sm:px-8 sm:pb-8 sm:pt-8">
            <div className="mb-8">
              <div className="text-xs font-semibold uppercase tracking-[0.26em] text-primary">
                Nexos
              </div>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight text-foreground">
                Backoffice administrativo
              </h1>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                Entre com sua conta administrativa para acessar operacao, suporte, billing e auditoria.
              </p>
            </div>
            {children}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
