import type { ProjectRow, ProjectTaskRow, TeamRow } from "@/types/database";

export interface PaletteData {
  teams: Pick<TeamRow, "id" | "name" | "slug">[];
  projects: Pick<ProjectRow, "id" | "title" | "work_code" | "status" | "team_id">[];
  tasks: (Pick<ProjectTaskRow, "id" | "project_id" | "title" | "status" | "due_at"> & {
    assignee_name: string | null;
  })[];
}

export interface PaletteItem {
  group: "navigation" | "teams" | "projects" | "tasks";
  title: string;
  href: string;
  workCode?: string | null;
  teamName?: string;
  projectTitle?: string;
  assigneeName?: string | null;
  detail?: string;
}

export function normalizeVietnamese(input: string) {
  return input
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/đ/g, "d")
    .trim()
    .replace(/\s+/g, " ");
}

export function filterPaletteItems(items: readonly PaletteItem[], query: string) {
  const needle = normalizeVietnamese(query);
  if (!needle) return [...items];

  // Preserve the server's recency order for equal matches.
  return items
    .flatMap((item) => {
      const title = normalizeVietnamese(item.title);
      const code = normalizeVietnamese(item.workCode ?? "");
      const team = normalizeVietnamese(item.teamName ?? "");
      const assignee = normalizeVietnamese(item.assigneeName ?? "");
      const project = normalizeVietnamese(item.projectTitle ?? "");
      const rank = [
        title === needle,
        code === needle,
        title.startsWith(needle),
        title.includes(needle),
        code.includes(needle),
        team.includes(needle),
        assignee.includes(needle),
        project.includes(needle),
      ].indexOf(true);
      return rank < 0 ? [] : [{ item, rank }];
    })
    .sort((a, b) => a.rank - b.rank)
    .map(({ item }) => item);
}
