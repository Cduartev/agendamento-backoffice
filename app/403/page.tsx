import { ShieldOff } from "lucide-react";
import { ResultState } from "@/components/ui/result-state";

export default function ForbiddenPage() {
  return (
    <ResultState
      eyebrow="403"
      title="Acesso negado"
      description="Sua role administrativa nao possui permissao para acessar este modulo."
      icon={ShieldOff}
      actionHref="/dashboard"
      actionLabel="Voltar ao dashboard"
    />
  );
}
