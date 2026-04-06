"use client";

import { useState } from "react";
import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { forgotPasswordSchema } from "@/schemas/auth";

type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-sm text-rose-600 dark:text-rose-300">{message}</p>;
}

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
      setServerError(payload.error ?? "Nao foi possivel enviar o e-mail.");
      return;
    }

    setSent(true);
    toast.success("Se o e-mail existir, o link de recuperacao foi enviado.");
  });

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="email">E-mail administrativo</Label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Controller
            control={form.control}
            name="email"
            render={({ field }) => (
              <Input
                {...field}
                id="email"
                type="email"
                autoComplete="email"
                className="pl-10"
              />
            )}
          />
        </div>
        <FieldError message={form.formState.errors.email?.message} />
      </div>

      {serverError ? <Alert variant="destructive">{serverError}</Alert> : null}
      {sent ? (
        <Alert variant="success">
          Se o e-mail estiver cadastrado como admin, o link de redefinicao foi enviado.
        </Alert>
      ) : null}

      <div className="flex items-center justify-between gap-4">
        <Link href="/login" className="text-sm font-medium text-primary transition-colors hover:text-primary/80">
          Voltar para login
        </Link>
        <Button type="submit" size="lg" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
          Enviar link
        </Button>
      </div>
    </form>
  );
}
