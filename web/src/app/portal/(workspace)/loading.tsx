export default function WorkspaceLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-7 w-64 rounded-lg bg-slate-200" />
        <div className="h-4 w-96 max-w-full rounded bg-slate-200/80" />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
        <div className="h-4 w-48 rounded bg-slate-200" />
        <div className="h-10 w-full rounded-lg bg-slate-100" />
        <div className="h-10 w-full rounded-lg bg-slate-100" />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="h-44 rounded-xl border border-slate-200 bg-white p-5" />
        <div className="h-44 rounded-xl border border-slate-200 bg-white p-5" />
      </div>
    </div>
  );
}
