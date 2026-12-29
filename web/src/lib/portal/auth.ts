import { cache } from "react";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { ProfileRow, TeamRole, TeamRow } from "@/types/database";

export interface PortalViewer {
  profile: ProfileRow;
  teamMemberships: Array<{ team_id: string; team_role: TeamRole }>;
  teamIds: Set<string>;
  teams: TeamRow[];
  isLead: boolean;
  workflows: boolean;
  activityReadAt: string | null;
  hasActivityReadTracking: boolean;
}

/**
 * Xác thực & tải hồ sơ thành viên + danh sách Ban trong CÙNG 1 đợt song song (React.cache).
 * - Fast-path: bỏ qua ngay nếu trình duyệt chưa có cookie phiên Supabase (giúp /portal/login tải tức thì).
 * - Dùng getClaims() xác thực JWT cục bộ (nhanh hơn getUser() qua mạng ~150-300ms mỗi lượt chuyển trang).
 */
export const getPortalViewer = cache(async (): Promise<PortalViewer | null> => {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const cookieStore = await cookies();
  const hasAuthCookie = cookieStore
    .getAll()
    .some((c) => c.name.startsWith("sb-") && c.name.includes("-auth-token"));

  if (!hasAuthCookie) {
    return null;
  }

  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const userId = typeof claimsData?.claims?.sub === "string" ? claimsData.claims.sub : null;

  if (claimsError || !userId) {
    return null;
  }

  const [profileResult, membershipResult, teamsResult, schema, activityReadProbe] =
    await Promise.all([
      supabase
        .from("profiles")
        .select(
          "id, username, member_code, display_name, nickname, instrument_role, system_role, is_active, must_change_password, created_at, updated_at",
        )
        .eq("id", userId)
        .maybeSingle(),
      supabase.from("team_members").select("team_id, team_role").eq("user_id", userId),
      supabase
        .from("teams")
        .select("id, slug, name, description, badge_color, created_at")
        .order("name", { ascending: true }),
      // 002 installs all workflow features atomically, even for an empty project list.
      supabase.from("projects").select("work_code").limit(1),
      // 005 adds per-member activity read tracking; degrade gracefully on staged rollouts.
      supabase.from("profiles").select("activity_read_at").eq("id", userId).maybeSingle(),
    ]);

  if (schema.error && schema.error.code !== "42703")
    throw new Error("Không kiểm tra được phiên bản dữ liệu.");
  if (activityReadProbe.error && activityReadProbe.error.code !== "42703")
    throw new Error("Không kiểm tra được trạng thái thông báo.");
  if (profileResult.error || membershipResult.error || teamsResult.error)
    throw new Error("Không tải được hồ sơ hoặc quyền thành viên.");
  if (!profileResult.data || !profileResult.data.is_active) {
    return null;
  }

  const memberships = (membershipResult.data ?? []) as Array<{
    team_id: string;
    team_role: TeamRole;
  }>;

  const profile = profileResult.data as ProfileRow;
  const hasActivityReadTracking = !activityReadProbe.error;
  const activityReadAt = hasActivityReadTracking
    ? ((activityReadProbe.data as { activity_read_at?: string | null } | null)?.activity_read_at ??
      null)
    : null;

  return {
    profile,
    workflows: !schema.error,
    activityReadAt,
    hasActivityReadTracking,
    teamMemberships: memberships,
    teamIds: new Set(memberships.map((m) => m.team_id)),
    teams: (teamsResult.data ?? []) as TeamRow[],
    isLead: profile.system_role === "lead",
  };
});

export function canEditTeam(viewer: PortalViewer | null, teamId: string): boolean {
  if (!viewer || viewer.profile.must_change_password) return false;
  return viewer.isLead || viewer.teamIds.has(teamId);
}
