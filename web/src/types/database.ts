export type SystemRole = "lead" | "member";
export type TeamRole = "head" | "member";
export type ProjectStatus = "planned" | "in_progress" | "review" | "done";
export type TaskStatus = "todo" | "in_progress" | "review" | "done";
export type DocType = "note" | "link" | "script";
export type SuggestionCategory = "review_place" | "song_request" | "other";

export interface TeamRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  badge_color: string;
  created_at: string;
}

export interface ProfileRow {
  id: string;
  username: string;
  member_code: string;
  display_name: string;
  nickname: string;
  instrument_role: string;
  system_role: SystemRole;
  is_active: boolean;
  must_change_password: boolean;
  activity_read_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface TeamMemberRow {
  team_id: string;
  user_id: string;
  team_role: TeamRole;
  joined_at: string;
}

export interface ProjectRow {
  id: string;
  team_id: string;
  title: string;
  summary: string;
  status: ProjectStatus;
  deadline: string | null;
  created_by: string | null;
  version: number;
  work_code: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectTaskRow {
  id: string;
  project_id: string;
  title: string;
  description: string;
  status: TaskStatus;
  assignee_id: string | null;
  due_at: string | null;
  is_done: boolean;
  kind: "task" | "meeting" | "rehearsal" | "shoot" | "publish";
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectDocRow {
  id: string;
  project_id: string;
  title: string;
  doc_type: DocType;
  content_md: string;
  external_url: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectCommentRow {
  id: string;
  project_id: string;
  author_id: string;
  body: string;
  reply_to: string | null;
  created_at: string;
  updated_at: string;
}

export interface PublicSuggestionRow {
  id: string;
  category: SuggestionCategory;
  sender_name: string;
  content: string;
  location_hint: string;
  is_reviewed: boolean;
  created_at: string;
}

export type Revision = Omit<ProjectDocRow, "project_id" | "created_at"> & { doc_id: string };
export interface Activity {
  id: string;
  project_id: string | null;
  project_title: string;
  actor_id: string | null;
  entity: string;
  operation: string;
  label: string;
  recipients: string[];
  created_at: string;
}
