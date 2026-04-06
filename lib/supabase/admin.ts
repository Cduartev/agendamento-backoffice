import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "@/lib/supabase/config";

const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!serviceRoleKey) {
  throw new Error("SUPABASE_SERVICE_ROLE_KEY não configurada.");
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type RuntimeSupabaseClient = any;

let adminClient: RuntimeSupabaseClient | null = null;

export function createAdminSupabaseClient(): RuntimeSupabaseClient {
  if (!adminClient) {
    adminClient = createClient(supabaseUrl, serviceRoleKey as string, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }) as RuntimeSupabaseClient;
  }

  return adminClient;
}
