import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublicEnv } from "./env";

export function createClient() {
  const env = getSupabasePublicEnv();
  if (!env) {
    throw new Error("Supabase chưa được cấu hình (thiếu NEXT_PUBLIC_SUPABASE_URL/KEY).");
  }
  return createBrowserClient(env.url, env.key);
}
