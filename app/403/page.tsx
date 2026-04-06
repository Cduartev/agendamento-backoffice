import Link from "next/link";
import { Button, Result } from "antd";

export default function ForbiddenPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <Result
        status="403"
        title="Acesso negado"
        subTitle="Sua role administrativa não tem permissão para acessar este módulo."
        extra={
          <Button type="primary">
            <Link href="/dashboard">Voltar ao dashboard</Link>
          </Button>
        }
      />
    </div>
  );
}
