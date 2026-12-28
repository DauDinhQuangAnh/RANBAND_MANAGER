import { createClient as createSupabaseJsClient } from "@supabase/supabase-js";
import { getSupabasePublicEnv } from "./env";

/**
 * Admin client dùng SUPABASE_SERVICE_ROLE_KEY — CHỈ ĐƯỢC GỌI TRÊN SERVER
 * sau khi đã xác minh người dùng hiện tại là Lead (system_role === 'lead').
 * Tuyệt đối không import file này trong Client Component!
 */
export function createAdminClient() {
  const env = getSupabasePublicEnv();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!env || !serviceRoleKey) {
    throw new Error(
      "Thiếu SUPABASE_SERVICE_ROLE_KEY trên server để quản trị tài khoản thành viên."
    );
  }

  return createSupabaseJsClient(env.url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
