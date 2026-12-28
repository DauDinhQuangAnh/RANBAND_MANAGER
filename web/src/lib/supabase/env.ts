export function getSupabasePublicEnv(): { url: string; key: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !key) {
    return null;
  }

  return { url, key };
}

export function isSupabaseConfigured(): boolean {
  return getSupabasePublicEnv() !== null;
}

export function getInternalEmailDomain(): string {
  return (process.env.AUTH_INTERNAL_EMAIL_DOMAIN || "ranband.local").trim().toLowerCase();
}

export function usernameToInternalEmail(username: string): string {
  const normalized = username.trim().toLowerCase();
  if (normalized.includes("@")) {
    return normalized;
  }
  return `${normalized}@${getInternalEmailDomain()}`;
}
