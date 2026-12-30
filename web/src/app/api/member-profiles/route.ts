import { createClient } from "@supabase/supabase-js";
import { getSupabasePublicEnv } from "@/lib/supabase/env";
import { memberCards, decodeShowcase, encodeShowcase } from "@/lib/member-showcase";

// Visitor endpoint. Never attach Portal cookies, internal profiles or a service key.
export async function GET() {
  const env = getSupabasePublicEnv();
  const cards: Record<string, ReturnType<typeof encodeShowcase>> = {};
  if (env) {
    const db = createClient(env.url, env.key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data } = await db
      .from("member_showcases")
      .select("slug,content")
      .abortSignal(AbortSignal.timeout(4000));
    for (const row of data ?? []) {
      if (!memberCards(row.slug).length) continue;
      try {
        cards[row.slug] = encodeShowcase(decodeShowcase(row.content));
      } catch {
        // An invalid row must not hide the other members or override the original card.
      }
    }
  }
  return Response.json(cards, { headers: { "Cache-Control": "no-store" } });
}
