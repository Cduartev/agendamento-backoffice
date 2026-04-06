import Link from "next/link";
import { Button, Result } from "antd";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <Result
        status="warning"
        title="Sessão necessária"
        subTitle="Faça login com uma conta administrativa válida para continuar."
        extra={
          <Button type="primary">
            <Link href="/login">Ir para login</Link>
          </Button>
        }
      />
    </div>
  );
}
