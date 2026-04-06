"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert, Button, Input, Space, Typography } from "antd";
import { LockOutlined, MailOutlined } from "@ant-design/icons";
import { toast } from "sonner";
import { z } from "zod";
import { loginSchema } from "@/schemas/auth";

type LoginValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/dashboard";
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(values),
    });

    const payload = (await response.json()) as { error?: string; redirectTo?: string };

    if (!response.ok) {
      setServerError(payload.error ?? "Não foi possível entrar.");
      return;
    }

    toast.success("Login realizado com sucesso.");
    router.push(payload.redirectTo ?? next);
    router.refresh();
  });

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <Space direction="vertical" size={4} className="!flex">
        <Typography.Text strong>E-mail administrativo</Typography.Text>
        <Controller
          control={form.control}
          name="email"
          render={({ field }) => (
            <Input
              {...field}
              prefix={<MailOutlined />}
              size="large"
              status={form.formState.errors.email ? "error" : ""}
            />
          )}
        />
        {form.formState.errors.email ? (
          <Typography.Text type="danger">{form.formState.errors.email.message}</Typography.Text>
        ) : null}
      </Space>

      <Space direction="vertical" size={4} className="!flex">
        <Typography.Text strong>Senha</Typography.Text>
        <Controller
          control={form.control}
          name="password"
          render={({ field }) => (
            <Input.Password
              {...field}
              prefix={<LockOutlined />}
              size="large"
              status={form.formState.errors.password ? "error" : ""}
            />
          )}
        />
        {form.formState.errors.password ? (
          <Typography.Text type="danger">{form.formState.errors.password.message}</Typography.Text>
        ) : null}
      </Space>

      {serverError ? <Alert type="error" message={serverError} showIcon /> : null}

      <div className="flex items-center justify-between gap-4">
        <Link href="/forgot-password" className="text-sm text-primary">
          Esqueci minha senha
        </Link>
        <Button htmlType="submit" type="primary" size="large" loading={form.formState.isSubmitting}>
          Entrar
        </Button>
      </div>
    </form>
  );
}
