import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { AdminProfile, AdminRole, AuthenticatedAdmin } from "@/types/admin";

export const getCurrentAdmin = cache(async (): Promise<AuthenticatedAdmin | null> => {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const adminClient = createAdminSupabaseClient();
  const { data: profile, error } = await adminClient
    .from("admin_profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !profile || !profile.is_active) {
    return null;
  }

  return {
    userId: user.id,
    email: user.email ?? profile.email,
    profile: profile as AdminProfile,
  };
});

export async function requireAdmin(allowedRoles?: AdminRole[]) {
  const admin = await getCurrentAdmin();

  if (!admin) {
    redirect("/login");
  }

  if (allowedRoles && !allowedRoles.includes(admin.profile.role)) {
    redirect("/403");
  }

  return admin;
}

export async function getRequestMeta() {
  const requestHeaders = await headers();

  return {
    ip:
      requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      requestHeaders.get("x-real-ip") ??
      "unknown",
    userAgent: requestHeaders.get("user-agent"),
  };
}
