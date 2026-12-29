export default function WorkspaceLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-7 w-64 rounded-xl bg-amber-200/70" />
        <div className="h-4 w-96 max-w-full rounded-lg bg-zinc-900/10" />
      </div>

      <div className="rounded-2xl border-2 border-zinc-900/20 bg-white p-5 space-y-3 shadow-[3px_3px_0px_rgba(24,24,27,0.12)]">
        <div className="h-4 w-48 rounded-lg bg-amber-200/60" />
        <div className="h-10 w-full rounded-xl bg-[#fffdf7]" />
        <div className="h-10 w-full rounded-xl bg-[#fffdf7]" />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="h-44 rounded-2xl border-2 border-zinc-900/20 bg-white p-5 shadow-[3px_3px_0px_rgba(24,24,27,0.12)]" />
        <div className="h-44 rounded-2xl border-2 border-zinc-900/20 bg-white p-5 shadow-[3px_3px_0px_rgba(24,24,27,0.12)]" />
      </div>
    </div>
  );
}
