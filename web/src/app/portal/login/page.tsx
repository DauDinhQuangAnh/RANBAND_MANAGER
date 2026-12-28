import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getPortalViewer } from "@/lib/portal/auth";
import { LoginForm } from "@/components/portal/LoginForm";
import { SetupRequiredCard } from "@/components/portal/SetupRequiredCard";

export const dynamic = "force-dynamic";

export default async function PortalLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  if (!isSupabaseConfigured()) {
    return <SetupRequiredCard />;
  }

  const viewer = await getPortalViewer();
  if (viewer) {
    redirect("/portal");
  }

  const resolvedSearchParams = await searchParams;
  const nextPath =
    resolvedSearchParams.next && resolvedSearchParams.next.startsWith("/portal")
      ? resolvedSearchParams.next
      : "/portal";

  return <LoginForm nextPath={nextPath} />;
}
