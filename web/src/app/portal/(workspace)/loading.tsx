import {
  PortalSkeleton,
  CardFrame,
  ListFrame,
  ProjectGridFrame,
} from "@/components/portal/PortalSkeleton";

export default function WorkspaceLoading() {
  return (
    <PortalSkeleton label="Đang tải tổng quan">
      <div className="hidden gap-4 lg:grid lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <CardFrame key={i} />
        ))}
      </div>
      <ListFrame count={4} />
      <ProjectGridFrame />
    </PortalSkeleton>
  );
}
