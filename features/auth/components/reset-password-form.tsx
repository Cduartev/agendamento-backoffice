"use client";

import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert, Button, Input, Space, Typography } from "antd";
import { LockOutlined } from "@ant-design/icons";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { resetPasswordSchema } from "@/schemas/auth";

type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

export function ResetPasswordForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);

    const response = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(values),
    });

    const payload = (await response.json()) as { error?: string };

    if (!response.ok) {
      setServerError(payload.error ?? "Não foi possível redefinir a senha.");
      return;
    }

    setSuccess(true);
    toast.success("Senha redefinida com sucesso.");
    form.reset();
  });

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <Space direction="vertical" size={4} className="!flex">
        <Typography.Text strong>Nova senha</Typography.Text>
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

      <Space direction="vertical" size={4} className="!flex">
        <Typography.Text strong>Confirmar senha</Typography.Text>
        <Controller
          control={form.control}
          name="confirmPassword"
          render={({ field }) => (
            <Input.Password
              {...field}
              prefix={<LockOutlined />}
              size="large"
              status={form.formState.errors.confirmPassword ? "error" : ""}
            />
          )}
        />
        {form.formState.errors.confirmPassword ? (
          <Typography.Text type="danger">
            {form.formState.errors.confirmPassword.message}
          </Typography.Text>
        ) : null}
      </Space>

      {serverError ? <Alert type="error" message={serverError} showIcon /> : null}
      {success ? (
        <Alert
          type="success"
          message="Senha alterada. Você já pode voltar para o login."
          showIcon
        />
      ) : null}

      <div className="flex items-center justify-between gap-4">
        <Link href="/login" className="text-sm text-primary">
          Voltar para login
        </Link>
        <Button htmlType="submit" type="primary" size="large" loading={form.formState.isSubmitting}>
          Redefinir senha
        </Button>
      </div>
    </form>
  );
}
