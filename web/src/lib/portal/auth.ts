import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { ProfileRow, TeamRole } from "@/types/database";

export interface PortalViewer {
  profile: ProfileRow;
  teamMemberships: Array<{ team_id: string; team_role: TeamRole }>;
  teamIds: Set<string>;
  isLead: boolean;
}

/**
 * Xác thực & tải hồ sơ thành viên 1 lần duy nhất cho mỗi HTTP request (React.cache).
 */
export const getPortalViewer = cache(async (): Promise<PortalViewer | null> => {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const [profileResult, membershipResult] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "id, username, display_name, nickname, instrument_role, system_role, is_active, created_at, updated_at"
      )
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("team_members")
      .select("team_id, team_role")
      .eq("user_id", user.id),
  ]);

  if (profileResult.error || !profileResult.data || !profileResult.data.is_active) {
    return null;
  }

  const memberships = (membershipResult.data ?? []) as Array<{
    team_id: string;
    team_role: TeamRole;
  }>;

  const profile = profileResult.data as ProfileRow;

  return {
    profile,
    teamMemberships: memberships,
    teamIds: new Set(memberships.map((m) => m.team_id)),
    isLead: profile.system_role === "lead",
  };
});

export function canEditTeam(viewer: PortalViewer | null, teamId: string): boolean {
  if (!viewer) return false;
  return viewer.isLead || viewer.teamIds.has(teamId);
}
