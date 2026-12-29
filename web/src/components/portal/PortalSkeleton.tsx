import { NavigationPending } from "./NavFeedback";

export function PortalSkeleton({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-label={label} className="rb-skeleton animate-pulse space-y-6">
      <NavigationPending />
      <div aria-hidden className="space-y-3">
        <div className="h-4 w-24 rounded bg-amber-200" />
        <div className="h-8 w-72 max-w-full rounded-lg bg-zinc-900/15" />
      </div>
      {children}
    </div>
  );
}

export function CardFrame({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={"rb-placeholder space-y-3 " + className}>
      <div className="h-4 w-1/3 rounded bg-amber-200/60" />
      <div className="h-4 w-4/5 rounded bg-zinc-900/10" />
      <div className="h-3 w-1/2 rounded bg-zinc-900/10" />
    </div>
  );
}

export function ProjectGridFrame() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {[0, 1, 2, 3].map((i) => (
        <CardFrame key={i} className="min-h-44" />
      ))}
    </div>
  );
}

export function ListFrame({ count }: { count: number }) {
  return (
    <div aria-hidden className="rb-placeholder space-y-3">
      <div className="h-5 w-36 rounded bg-amber-200/70" />
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex h-12 items-center gap-4 rounded-xl bg-[#fffdf7] px-2">
          <span className="h-5 w-14 rounded bg-zinc-900/10" />
          <span className="h-3 w-1/2 rounded bg-zinc-900/10" />
        </div>
      ))}
    </div>
  );
}
