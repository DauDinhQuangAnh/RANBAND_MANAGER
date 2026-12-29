export default function PortalLoading() {
  return (
    <div className="indie-paper-bg flex min-h-screen items-center justify-center px-4">
      <div className="flex flex-col items-center gap-3 text-zinc-800">
        <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-zinc-900/20 border-t-[#ff5722]" />
        <p className="text-xs font-bold tracking-wide text-zinc-700">
          Đang mở Cổng nội bộ Rắn Band...
        </p>
      </div>
    </div>
  );
}
