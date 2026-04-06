import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseAnonKey, supabaseUrl } from "@/lib/supabase/config";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type RuntimeServerClient = any;

export async function createServerSupabaseClient(): Promise<RuntimeServerClient> {
  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: Record<string, unknown> }>) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options as never);
          });
        } catch {
          // Em Server Components só leitura é permitida.
        }
      },
    },
    cookieOptions: {
      name: "sb-backoffice",
    },
  }) as RuntimeServerClient;
}
