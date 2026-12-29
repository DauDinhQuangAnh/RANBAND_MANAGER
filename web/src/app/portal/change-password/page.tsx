import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getPortalViewer } from "@/lib/portal/auth";
import { SetupRequiredCard } from "@/components/portal/SetupRequiredCard";
import { ChangePasswordForm } from "@/components/portal/ChangePasswordForm";

export const dynamic = "force-dynamic";

export default async function PortalChangePasswordPage() {
  if (!isSupabaseConfigured()) {
    return <SetupRequiredCard />;
  }

  const viewer = await getPortalViewer();
  if (!viewer) {
    redirect("/portal/login?reason=session");
  }

  return (
    <ChangePasswordForm
      memberCode={viewer.profile.member_code}
      displayName={viewer.profile.display_name}
      mustChangePassword={viewer.profile.must_change_password}
    />
  );
}
