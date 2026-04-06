import Link from "next/link";
import { Button, Result } from "antd";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <Result
        status="404"
        title="Página não encontrada"
        subTitle="O recurso solicitado não existe ou foi movido."
        extra={
          <Button type="primary">
            <Link href="/dashboard">Voltar ao dashboard</Link>
          </Button>
        }
      />
    </div>
  );
}
