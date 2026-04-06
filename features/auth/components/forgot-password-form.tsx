"use client";

import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert, Button, Input, Space, Typography } from "antd";
import { MailOutlined } from "@ant-design/icons";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { forgotPasswordSchema } from "@/schemas/auth";

type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export function ForgotPasswordForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);

    const response = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(values),
    });

    const payload = (await response.json()) as { error?: string };

    if (!response.ok) {
      setServerError(payload.error ?? "Não foi possível enviar o e-mail.");
      return;
    }

    setSent(true);
    toast.success("Se o e-mail existir, o link de recuperação foi enviado.");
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

      {serverError ? <Alert type="error" message={serverError} showIcon /> : null}
      {sent ? (
        <Alert
          type="success"
          message="Se o e-mail estiver cadastrado como admin, o link de redefinição foi enviado."
          showIcon
        />
      ) : null}

      <div className="flex items-center justify-between gap-4">
        <Link href="/login" className="text-sm text-primary">
          Voltar para login
        </Link>
        <Button htmlType="submit" type="primary" size="large" loading={form.formState.isSubmitting}>
          Enviar link
        </Button>
      </div>
    </form>
  );
}
