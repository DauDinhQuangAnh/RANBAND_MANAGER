"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { buildProjectFingerprint, shouldApplyLiveSync } from "@/lib/portal/live-sync";
import type { ProjectDetailView } from "@/lib/portal/queries";

// Read at response time, including drafts that started while the poll was in flight.
function editingProject() {
  return !!(
    document.querySelector(
      'dialog[open], form[aria-busy="true"], .rb-detail[data-has-draft="true"], ' +
        '.rb-detail [aria-busy="true"], .rb-detail [data-dragging="true"], .rb-detail .rb-task-quick',
    ) || document.querySelector<HTMLTextAreaElement>("#reply-body")?.value
  );
}

type Notice = { baseline: string; state: "defer" | "blocked" | "refresh" };

export function ProjectLiveSync({ detail }: { detail: ProjectDetailView }) {
  const router = useRouter();
  const id = detail.project.id;
  const fingerprint = useMemo(() => buildProjectFingerprint(detail), [detail]);
  const [notice, setNotice] = useState<Notice>();
  const [refreshing, startTransition] = useTransition();
  const lastCheck = useRef(0);

  const refresh = useCallback(() => {
    if (editingProject()) {
      setNotice({ baseline: fingerprint, state: "blocked" });
      return;
    }
    setNotice({ baseline: fingerprint, state: "refresh" });
    startTransition(() => router.refresh());
  }, [fingerprint, router]);

  useEffect(() => {
    if (refreshing) return;
    let request: AbortController | undefined;
    async function check() {
      if (document.visibilityState !== "visible" || request) return;
      lastCheck.current = Date.now();
      const controller = new AbortController();
      request = controller;
      const timeout = window.setTimeout(() => controller.abort(), 12000);
      try {
        const response = await fetch("/api/portal/projects/" + id + "/fingerprint", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) return;
        const { fingerprint: incoming } = await response.json();
        if (controller.signal.aborted || typeof incoming !== "string") return;
        const decision = shouldApplyLiveSync(fingerprint, incoming, editingProject());
        if (decision === "refresh") refresh();
        if (decision === "defer") setNotice({ baseline: fingerprint, state: "defer" });
      } catch {
        // Offline or interrupted. Keep the displayed data and retry on the next tick.
      } finally {
        window.clearTimeout(timeout);
        if (request === controller) request = undefined;
      }
    }
    function onVisibility() {
      if (document.visibilityState === "visible") void check();
      else {
        request?.abort();
        request = undefined;
      }
    }
    function onFocus() {
      if (Date.now() - lastCheck.current >= 5000) void check();
    }
    const interval = window.setInterval(check, 15000);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      request?.abort();
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [fingerprint, id, refresh, refreshing]);

  // Only acknowledge an update once the rendered project really changed.
  useEffect(() => {
    if (notice?.state !== "refresh" || refreshing) return;
    const timer = window.setTimeout(() => setNotice(undefined), 3500);
    return () => window.clearTimeout(timer);
  }, [notice, refreshing]);

  if (!notice) return null;
  if (notice.state === "refresh") {
    return notice.baseline !== fingerprint ? (
      <div className="rb-undo rb-sync-notice" role="status">
        Đã đồng bộ cập nhật mới từ nhóm
      </div>
    ) : null;
  }
  if (notice.baseline !== fingerprint) return null;
  return (
    <div className="rb-undo rb-sync-notice">
      <span role="status">
        Nhóm vừa có cập nhật mới
        {notice.state === "blocked" && (
          <span className="block text-xs">Hãy lưu hoặc đóng phần đang sửa trước.</span>
        )}
      </span>
      <button type="button" className="rb-light shrink-0" onClick={refresh}>
        Tải lại
      </button>
    </div>
  );
}
