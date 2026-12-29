import { PortalSkeleton, ProjectGridFrame } from "@/components/portal/PortalSkeleton";

export default function TeamLoading() {
  return (
    <PortalSkeleton label="Đang tải dự án của Ban">
      <ProjectGridFrame />
    </PortalSkeleton>
  );
}
