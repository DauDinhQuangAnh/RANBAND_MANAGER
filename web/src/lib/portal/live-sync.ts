import type { ProjectRow } from "@/types/database";

type Collection = readonly { updated_at: string }[] | { count: number; latest: string | null };

// Postgres timestamps can differ by microseconds within the same JS millisecond.
function timestamp(iso: string) {
  const fraction = iso.match(/\.(\d+)/)?.[1] ?? "";
  return Date.parse(iso) * 1000 + Number(fraction.padEnd(6, "0").slice(3, 6));
}

function summary(rows: Collection) {
  if ("count" in rows) return [rows.count, rows.latest ? timestamp(rows.latest) : null];
  let latest: number | null = null;
  for (const row of rows) {
    const time = timestamp(row.updated_at);
    if (latest === null || time > latest) latest = time;
  }
  return [rows.length, latest];
}

// Use the same representation for the displayed RSC data and the API's count + max queries.
export function buildProjectFingerprint(input: {
  project: Pick<ProjectRow, "version" | "updated_at">;
  tasks: Collection;
  docs: Collection;
  comments: Collection;
}) {
  return JSON.stringify([
    input.project.version,
    timestamp(input.project.updated_at),
    summary(input.tasks),
    summary(input.docs),
    summary(input.comments),
  ]);
}

export function shouldApplyLiveSync(current: string, incoming: string, isBusy: boolean) {
  if (current === incoming) return "unchanged";
  return isBusy ? "defer" : "refresh";
}
