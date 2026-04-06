"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, LockKeyhole, Mail } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginSchema } from "@/schemas/auth";

type LoginValues = z.infer<typeof loginSchema>;

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-sm text-rose-600 dark:text-rose-300">{message}</p>;
}

function InputIcon({ children }: { children: React.ReactNode }) {
  return (
    <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
      {children}
    </div>
  );
}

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
      setServerError(payload.error ?? "Nao foi possivel entrar.");
      return;
    }

    toast.success("Login realizado com sucesso.");
    router.push(payload.redirectTo ?? next);
    router.refresh();
  });

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="email">E-mail administrativo</Label>
        <div className="relative">
          <InputIcon>
            <Mail className="size-4" />
          </InputIcon>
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

      <div className="space-y-2">
        <Label htmlFor="password">Senha</Label>
        <div className="relative">
          <InputIcon>
            <LockKeyhole className="size-4" />
          </InputIcon>
          <Controller
            control={form.control}
            name="password"
            render={({ field }) => (
              <Input
                {...field}
                id="password"
                type="password"
                autoComplete="current-password"
                className="pl-10"
              />
            )}
          />
        </div>
        <FieldError message={form.formState.errors.password?.message} />
      </div>

      {serverError ? <Alert variant="destructive">{serverError}</Alert> : null}

      <div className="flex items-center justify-between gap-4">
        <Link href="/forgot-password" className="text-sm font-medium text-primary transition-colors hover:text-primary/80">
          Esqueci minha senha
        </Link>
        <Button type="submit" size="lg" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
          Entrar
        </Button>
      </div>
    </form>
  );
}
