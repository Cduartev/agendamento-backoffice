import { Lock } from "lucide-react";
import { ResultState } from "@/components/ui/result-state";

export default function UnauthorizedPage() {
  return (
    <ResultState
      eyebrow="401"
      title="Sessao necessaria"
      description="Faca login com uma conta administrativa valida para continuar navegando neste ambiente."
      icon={Lock}
      actionHref="/login"
      actionLabel="Ir para login"
    />
  );
}
