import { getSupabasePublicEnv } from "@/lib/supabase/env";

// Check the deployed public key without signing in, touching accounts or reading rows.
export async function GET() {
  const env = getSupabasePublicEnv();
  const check = async (path: string) => {
    if (!env) return false;
    try {
      const res = await fetch(new URL(path, env.url), {
        headers: { apikey: env.key },
        redirect: "error",
        signal: AbortSignal.timeout(5000),
        next: { revalidate: 60 },
      });
      const body = await res.json();
      if (path.startsWith("/auth/")) return res.ok && typeof body.disable_signup === "boolean";
      // All portal migrations (001–003) revoke anonymous SELECT. Never request member rows.
      return (res.status === 401 || res.status === 403) && body.code === "42501";
    } catch {
      return false;
    }
  };
  const [auth, database, workflows] = await Promise.all([
    check("/auth/v1/settings"),
    check("/rest/v1/projects?select=id&limit=0"),
    check("/rest/v1/portal_activity?select=id&limit=0"),
  ]);
  return Response.json(
    // Check base Auth/DB connectivity plus workflow tables; run supabase/verify_portal.sql for full 001–003 checks.
    { auth, database, workflows },
    {
      status: auth && database ? 200 : 503,
      headers: { "Cache-Control": "public, s-maxage=60" },
    },
  );
}
