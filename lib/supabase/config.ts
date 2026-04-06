const rawSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const rawSupabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const rawAppUrl = process.env.NEXT_PUBLIC_APP_URL;

if (!rawSupabaseUrl) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL não configurada.");
}

if (!rawSupabaseAnonKey) {
  throw new Error("NEXT_PUBLIC_SUPABASE_ANON_KEY não configurada.");
}

if (!rawAppUrl) {
  throw new Error("NEXT_PUBLIC_APP_URL não configurada.");
}

export const supabaseUrl: string = rawSupabaseUrl;
export const supabaseAnonKey: string = rawSupabaseAnonKey;
export const appUrl: string = rawAppUrl;
