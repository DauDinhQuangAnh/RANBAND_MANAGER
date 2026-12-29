import { PortalSkeleton, ListFrame } from "@/components/portal/PortalSkeleton";

export default function AdminLoading() {
  return (
    <PortalSkeleton label="Đang tải các Ban và tài khoản thành viên">
      <ListFrame count={3} />
      <ListFrame count={13} />
    </PortalSkeleton>
  );
}
