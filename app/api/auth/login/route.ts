import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { ADMIN_RATE_LIMITS, enforceRateLimit, getRequestIp } from "@/lib/auth/rate-limit";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { loginSchema } from "@/schemas/auth";
import { logAdminAction } from "@/server/services/audit";
import type { AdminProfile } from "@/types/admin";

export async function POST(request: Request) {
  const requestHeaders = await headers();
  const ip = getRequestIp(requestHeaders);
  const body = await request.json();
  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Dados de login inválidos." }, { status: 400 });
  }

  const rateLimit = await enforceRateLimit(
    `login:${parsed.data.email.toLowerCase()}:${ip}`,
    ADMIN_RATE_LIMITS.LOGIN,
  );

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Muitas tentativas. Tente novamente em ${rateLimit.retryAfterSeconds} segundos.`,
      },
      { status: 429 },
    );
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return NextResponse.json({ error: "E-mail ou senha inválidos." }, { status: 401 });
  }

  const adminClient = createAdminSupabaseClient();
  const { data: profileData } = await adminClient
    .from("admin_profiles")
    .select("*")
    .eq("id", data.user.id)
    .maybeSingle();
  const profile = profileData as AdminProfile | null;

  if (!profile || !profile.is_active) {
    await supabase.auth.signOut();
    return NextResponse.json(
      { error: "Seu acesso administrativo está inativo ou não foi configurado." },
      { status: 403 },
    );
  }

  await adminClient
    .from("admin_profiles")
    .update({ last_login_at: new Date().toISOString() })
    .eq("id", profile.id);

  await logAdminAction({
    action: "auth.login",
    entityType: "admin_profile",
    entityId: profile.id,
    metadata: {
      email: profile.email,
      role: profile.role,
    },
  });

  return NextResponse.json({ redirectTo: "/dashboard" });
}
