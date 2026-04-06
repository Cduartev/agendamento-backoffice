import { Card, Col, Row, Typography } from "antd";

export const dynamic = "force-dynamic";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-10">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(45,212,191,0.18),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(59,130,246,0.18),transparent_28%)]" />
      <Row align="middle" justify="center" className="relative min-h-[calc(100vh-80px)]">
        <Col xs={24} sm={22} md={16} lg={12} xl={10}>
          <Card className="!rounded-[32px] !border-border/70 !bg-card/90 !shadow-2xl backdrop-blur">
            <div className="mb-8">
              <Typography.Text className="!text-xs !font-semibold !uppercase !tracking-[0.26em] !text-primary">
                Agendamento
              </Typography.Text>
              <Typography.Title level={2} className="!mb-2 !mt-3">
                Backoffice administrativo global
              </Typography.Title>
              <Typography.Paragraph className="!mb-0 !text-muted-foreground">
                Acesso restrito para operação, suporte, billing e auditoria da plataforma.
              </Typography.Paragraph>
            </div>
            {children}
          </Card>
        </Col>
      </Row>
    </div>
  );
}
