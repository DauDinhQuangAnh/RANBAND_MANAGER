import { Suspense } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { LoginForm } from "@/components/portal/LoginForm";
import { SetupRequiredCard } from "@/components/portal/SetupRequiredCard";

import { redirect } from "next/navigation";
import { getPortalViewer } from "@/lib/portal/auth";

export const dynamic = "force-dynamic";

export default async function PortalLoginPage() {
  const viewer = await getPortalViewer();
  if (viewer) {
    redirect(viewer.profile.must_change_password ? "/portal/change-password" : "/portal");
  }
  if (!isSupabaseConfigured()) {
    return <SetupRequiredCard />;
  }

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] px-4">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
