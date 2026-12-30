"use client";
import { useSearchParams } from "next/navigation";
import { useWorkflows } from "./PortalShell";
import { CreateProjectForm } from "@/components/portal/CreateProjectForm";
import { type DashboardProps, getDashboardModel, sections } from "@/lib/portal/dashboard";
import { DashboardFilters } from "./dashboard/DashboardFilters";
import { ActivityFeed } from "./dashboard/ActivityFeed";
import { WorkQueue } from "./dashboard/WorkQueue";
import { ProjectsPanel } from "./dashboard/ProjectsPanel";
import { DocumentList } from "./dashboard/DocumentList";

export function PortalDashboardClient(props: DashboardProps) {
  const model = getDashboardModel(props, useSearchParams(), useWorkflows());
  const { view, team, code, editable, overview } = model;
  return (
    <div className={"space-y-6 rb-dashboard rb-view-" + view}>
      <header className="rb-heading">
        <div>
          <p className="rb-kicker">Rắn Band / Nội bộ</p>
          <h1>{sections[view]}</h1>
        </div>
        <div className={view === "projects" ? "" : "rb-desktop"}>
          <CreateProjectForm
            editableTeams={editable}
            defaultTeamId={editable.find((t) => t.slug === team)?.id}
            code={code}
          />
        </div>
      </header>
      <DashboardFilters model={model} />
      <WorkQueue model={model} />
      {(overview || view === "projects") && <ProjectsPanel model={model} />}
      {view === "docs" && <DocumentList model={model} docs={props.docs} />}
      {view === "activity" && (
        <ActivityFeed
          model={model}
          personalActivity={props.personalActivity}
          activity={props.activity}
          activityReadAt={props.activityReadAt}
          canTrackActivityRead={props.canTrackActivityRead}
        />
      )}
    </div>
  );
}
