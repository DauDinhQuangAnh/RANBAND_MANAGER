export default function PortalLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] px-4">
      <div className="flex flex-col items-center gap-3 text-slate-600">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />
        <p className="text-xs font-semibold tracking-wide text-slate-500">
          Đang mở Cổng nội bộ Rắn Band...
        </p>
      </div>
    </div>
  );
}
