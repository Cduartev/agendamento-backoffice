import { ResultState } from "@/components/ui/result-state";

export default function NotFound() {
  return (
    <ResultState
      eyebrow="404"
      title="Pagina nao encontrada"
      description="O recurso solicitado nao existe, foi movido ou ainda nao esta disponivel neste backoffice."
      actionHref="/dashboard"
      actionLabel="Voltar ao dashboard"
    />
  );
}
