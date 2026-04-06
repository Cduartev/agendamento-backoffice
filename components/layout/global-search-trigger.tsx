"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";

type SearchItem = {
  id: string;
  type: string;
  title: string;
  subtitle: string;
  href: string;
};

export function GlobalSearchTrigger() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const searchQuery = useQuery({
    queryKey: ["global-search", query],
    queryFn: async () => {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      return (await response.json()) as { items: SearchItem[] };
    },
    enabled: open && query.trim().length >= 2,
  });

  return (
    <>
      <Button variant="outline" className="hidden w-72 justify-start xl:flex" onClick={() => setOpen(true)}>
        <Search className="size-4" />
        <span className="truncate text-muted-foreground">
          Buscar empresa, cliente, pagamento ou assinatura...
        </span>
      </Button>
      <Button variant="outline" size="icon" className="xl:hidden" onClick={() => setOpen(true)}>
        <Search className="size-4" />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="w-[min(100%-1rem,52rem)] p-0">
          <DialogHeader className="border-b border-border/70 px-6 py-5">
            <DialogTitle>Busca global</DialogTitle>
            <DialogDescription>
              Localize rapidamente empresas, clientes, profissionais, servicos, pagamentos e assinaturas.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 p-6">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Digite ao menos 2 caracteres para iniciar a busca"
                className="h-12 pl-11"
              />
            </div>

            {query.trim().length < 2 ? (
              <EmptyState
                title="Comece pela busca"
                description="Use o campo do topo para localizar rapidamente qualquer entidade do backoffice."
                icon={Search}
                className="min-h-52"
              />
            ) : searchQuery.isFetching ? (
              <div className="flex min-h-52 items-center justify-center rounded-[28px] border border-border/70 bg-muted/35">
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" />
                  Buscando resultados...
                </div>
              </div>
            ) : (searchQuery.data?.items.length ?? 0) === 0 ? (
              <EmptyState
                title="Nenhum resultado encontrado"
                description="Tente refinar o termo ou use um identificador mais especifico."
                className="min-h-52"
              />
            ) : (
              <div className="max-h-[60vh] space-y-3 overflow-y-auto pr-1">
                {searchQuery.data?.items.map((item) => (
                  <Link
                    key={`${item.type}-${item.id}`}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-[24px] border border-border/70 bg-background/75 p-4 transition-colors hover:bg-accent/45"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-foreground">{item.title}</div>
                        <div className="mt-1 text-sm leading-6 text-muted-foreground">{item.subtitle}</div>
                      </div>
                      <Badge variant="info" className="shrink-0">
                        {item.type}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
