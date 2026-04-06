"use client";

import { useState } from "react";
import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, LockKeyhole } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { resetPasswordSchema } from "@/schemas/auth";

type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-sm text-rose-600 dark:text-rose-300">{message}</p>;
}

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
      setServerError(payload.error ?? "Nao foi possivel redefinir a senha.");
      return;
    }

    setSuccess(true);
    toast.success("Senha redefinida com sucesso.");
    form.reset();
  });

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="password">Nova senha</Label>
        <div className="relative">
          <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Controller
            control={form.control}
            name="password"
            render={({ field }) => (
              <Input
                {...field}
                id="password"
                type="password"
                autoComplete="new-password"
                className="pl-10"
              />
            )}
          />
        </div>
        <FieldError message={form.formState.errors.password?.message} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword">Confirmar senha</Label>
        <div className="relative">
          <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Controller
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <Input
                {...field}
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                className="pl-10"
              />
            )}
          />
        </div>
        <FieldError message={form.formState.errors.confirmPassword?.message} />
      </div>

      {serverError ? <Alert variant="destructive">{serverError}</Alert> : null}
      {success ? (
        <Alert variant="success">Senha alterada. Voce ja pode voltar para o login.</Alert>
      ) : null}

      <div className="flex items-center justify-between gap-4">
        <Link href="/login" className="text-sm font-medium text-primary transition-colors hover:text-primary/80">
          Voltar para login
        </Link>
        <Button type="submit" size="lg" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
          Redefinir senha
        </Button>
      </div>
    </form>
  );
}
