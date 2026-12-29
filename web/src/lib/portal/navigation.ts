export function isCoreView(view: string | null) {
  return !view || ["overview", "mine", "projects", "calendar"].includes(view);
}

// The four core views share one payload. Resources and activity need their
// own server data, but can still be filtered locally once loaded.
export function canReuseDashboard(current: URL, target: URL) {
  if (
    current.origin !== target.origin ||
    current.pathname !== "/portal" ||
    target.pathname !== "/portal"
  )
    return false;
  const from = current.searchParams.get("view");
  const to = target.searchParams.get("view");
  return (
    (isCoreView(from) && isCoreView(to)) ||
    (from === to && (from === "docs" || from === "activity"))
  );
}

export function pushDashboardView(href: string, replace = false) {
  const current = new URL(window.location.href);
  const target = new URL(href, current);
  if (!canReuseDashboard(current, target)) return false;

  if (current.href !== target.href) {
    if (replace) window.history.replaceState(null, "", target);
    else window.history.pushState(null, "", target);
  }
  if (target.hash === "#projects") {
    document.getElementById("projects")?.scrollIntoView({ block: "start" });
  } else if (current.searchParams.get("view") !== target.searchParams.get("view")) {
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  return true;
}
