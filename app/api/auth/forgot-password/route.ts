import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { ADMIN_RATE_LIMITS, enforceRateLimit, getRequestIp } from "@/lib/auth/rate-limit";
import { appUrl } from "@/lib/supabase/config";
import { createPublicSupabaseClient } from "@/server/services/public-auth-client";
import { forgotPasswordSchema } from "@/schemas/auth";

export async function POST(request: Request) {
  const requestHeaders = await headers();
  const ip = getRequestIp(requestHeaders);
  const body = await request.json();
  const parsed = forgotPasswordSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "E-mail inválido." }, { status: 400 });
  }

  const rateLimit = await enforceRateLimit(
    `forgot:${parsed.data.email.toLowerCase()}:${ip}`,
    ADMIN_RATE_LIMITS.FORGOT_PASSWORD,
  );

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Muitas tentativas. Tente novamente em ${rateLimit.retryAfterSeconds} segundos.`,
      },
      { status: 429 },
    );
  }

  const supabase = createPublicSupabaseClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${appUrl}/reset-password`,
  });

  return NextResponse.json({ ok: true });
}
