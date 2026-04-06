import { createBrowserClient } from "@supabase/ssr";
import { supabaseAnonKey, supabaseUrl } from "@/lib/supabase/config";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type RuntimeBrowserClient = any;

let browserClient: RuntimeBrowserClient | null = null;

export function createBrowserSupabaseClient(): RuntimeBrowserClient {
  if (!browserClient) {
    browserClient = createBrowserClient(supabaseUrl, supabaseAnonKey) as RuntimeBrowserClient;
  }

  return browserClient;
}
