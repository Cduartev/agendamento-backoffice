"use client";

import { PageContainer } from "@ant-design/pro-components";

type PageShellProps = {
  title: string;
  subtitle?: string;
  extra?: React.ReactNode;
  children: React.ReactNode;
};

export function PageShell({ title, subtitle, extra, children }: PageShellProps) {
  return (
    <PageContainer
      title={title}
      subTitle={subtitle}
      extra={extra}
      ghost={false}
      style={{
        background: "transparent",
      }}
      content={null}
    >
      {children}
    </PageContainer>
  );
}
