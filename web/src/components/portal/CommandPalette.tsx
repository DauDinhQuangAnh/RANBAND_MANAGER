"use client";

import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type Ref,
} from "react";
import {
  ArrowUpRight,
  CheckSquare,
  Compass,
  FolderKanban,
  RefreshCw,
  Search,
  Users,
  X,
} from "lucide-react";
import { PROJECT_STATUS_META, TASK_STATUS_META, formatDateVN } from "@/lib/portal/format";
import { filterPaletteItems, type PaletteData, type PaletteItem } from "@/lib/portal/search";
import "@/styles/palette.css";

const sections = {
  navigation: { label: "Điều hướng nhanh", icon: Compass },
  teams: { label: "Các Ban", icon: Users },
  projects: { label: "Dự án", icon: FolderKanban },
  tasks: { label: "Công việc", icon: CheckSquare },
};

function paletteItems(data: PaletteData | null, isLead: boolean, workflows: boolean) {
  const shortcuts = [
    ["Tổng quan", "/portal"],
    ["Việc của tôi", "/portal?view=mine"],
    ["Dự án", "/portal?view=projects"],
    ["Lịch hoạt động", "/portal?view=calendar"],
    ["Kho tài liệu", "/portal?view=docs"],
    ["Việc quá hạn", "/portal?filter=late"],
    ["Việc cần phân công", "/portal?filter=unassigned"],
    ["Hồ sơ công khai", "/portal/settings/profile"],
    ["Đổi mật khẩu", "/portal/change-password"],
    ["Trang công khai", "/"],
  ];
  if (workflows) shortcuts.push(["Thông báo", "/portal?view=activity"]);
  if (isLead) shortcuts.push(["Quản trị", "/portal/admin"]);
  const items: PaletteItem[] = shortcuts.map(([title, href]) => ({
    group: "navigation",
    title,
    href,
  }));
  if (!data) return items;

  const teams = new Map(data.teams.map((team) => [team.id, team.name]));
  const projects = new Map(data.projects.map((project) => [project.id, project]));
  for (const team of data.teams) {
    items.push({ group: "teams", title: team.name, href: "/portal/teams/" + team.slug });
  }
  for (const project of data.projects) {
    const teamName = teams.get(project.team_id);
    items.push({
      group: "projects",
      title: project.title,
      href: "/portal/projects/" + project.id,
      workCode: project.work_code,
      teamName,
      detail: [project.work_code, teamName, PROJECT_STATUS_META[project.status].label]
        .filter(Boolean)
        .join(" · "),
    });
  }
  for (const task of data.tasks) {
    const project = projects.get(task.project_id);
    if (!project) continue;
    items.push({
      group: "tasks",
      title: task.title,
      href: "/portal/projects/" + project.id + "#task-" + task.id,
      workCode: project.work_code,
      teamName: teams.get(project.team_id),
      projectTitle: project.title,
      assigneeName: task.assignee_name,
      detail: [
        project.title,
        task.assignee_name ?? "Chưa giao",
        TASK_STATUS_META[task.status].label,
        task.due_at && formatDateVN(task.due_at),
      ]
        .filter(Boolean)
        .join(" · "),
    });
  }
  return items;
}

export type CommandPaletteHandle = { open: () => void };

export function CommandPalette({
  ref,
  isLead,
  workflows,
  onNavigate,
}: {
  ref: Ref<CommandPaletteHandle>;
  isLead: boolean;
  workflows: boolean;
  onNavigate: (href: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const request = useRef<AbortController | null>(null);
  const fetchedAt = useRef(0);
  const [data, setData] = useState<PaletteData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);

  // This cache belongs only to the mounted member's shell. Never persist it.
  const refresh = useCallback(async () => {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setError("");
    setData(null);
    setActive(0);
    try {
      const response = await fetch("/api/portal/search", {
        signal: controller.signal,
        cache: "no-store",
      });
      if (response.status === 401) {
        setError("Phiên làm việc đã thay đổi. Tải lại trang để tiếp tục.");
        return;
      }
      if (!response.ok) throw new Error();
      const result: PaletteData = await response.json();
      setData(result);
      fetchedAt.current = Date.now();
    } catch {
      if (!controller.signal.aborted) setError("Không tải được dữ liệu tìm nhanh. Hãy thử lại.");
    } finally {
      request.current = null;
      setLoading(false);
    }
  }, []);

  const open = useCallback(() => {
    if (!dialog.current?.open) {
      setQuery("");
      setActive(0);
      setVisible(true);
      dialog.current?.showModal();
      if (Date.now() - fetchedAt.current > 30_000) void refresh();
    }
    input.current?.focus();
    input.current?.select();
  }, [refresh]);
  useImperativeHandle(ref, () => ({ open }), [open]);
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (
        (event.ctrlKey || event.metaKey) &&
        !event.altKey &&
        !event.shiftKey &&
        !event.isComposing &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        open();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => {
      window.removeEventListener("keydown", shortcut);
      request.current?.abort();
    };
  }, [open]);

  const items = useMemo(() => paletteItems(data, isLead, workflows), [data, isLead, workflows]);
  const results = useMemo(() => {
    // Group in order of the best hit, so Enter always opens the top match.
    const groups = new Map<PaletteItem["group"], PaletteItem[]>();
    for (const item of filterPaletteItems(items, query)) {
      if (!groups.has(item.group)) groups.set(item.group, []);
      groups.get(item.group)!.push(item);
    }
    return Array.from(groups.values()).flat();
  }, [items, query]);

  useLayoutEffect(() => {
    if (!visible || !list.current) return;
    if (active === 0) list.current.scrollTop = 0;
    else list.current.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [active, visible, query]);

  function choose(item: PaletteItem) {
    dialog.current?.close();
    onNavigate(item.href);
  }

  return (
    <dialog
      ref={dialog}
      className="rb-dialog rb-palette"
      aria-label="Tìm nhanh"
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
        const { clientX: x, clientY: y } = event;
        if (x < left || x >= right || y < top || y >= bottom) event.currentTarget.close();
      }}
      onClose={() => setVisible(false)}
    >
      <header>
        <Search size={20} aria-hidden />
        <input
          id="rb-palette-search"
          name="palette_q"
          ref={input}
          role="combobox"
          aria-label="Tìm nhanh"
          aria-expanded={visible}
          aria-controls="rb-palette-results"
          aria-autocomplete="list"
          aria-activedescendant={results[active] ? "rb-option-" + active : undefined}
          placeholder="Tìm Ban, dự án, công việc…"
          autoComplete="off"
          value={query}
          onChange={(event) => {
            setQuery(event.currentTarget.value);
            setActive(0);
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing || !results.length) return;
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              const step = event.key === "ArrowDown" ? 1 : -1;
              setActive((i) => (i + step + results.length) % results.length);
            } else if (event.key === "Enter" && results[active]) {
              event.preventDefault();
              choose(results[active]);
            }
          }}
        />
        <button
          type="button"
          aria-label="Làm mới kết quả"
          disabled={loading}
          onClick={() => {
            input.current?.focus();
            void refresh();
          }}
        >
          <RefreshCw size={17} aria-hidden />
        </button>
        <button type="button" aria-label="Đóng" onClick={() => dialog.current?.close()}>
          <X size={19} aria-hidden />
        </button>
      </header>
      {error && <p role="alert">{error}</p>}
      {loading && <p role="status">Đang tải dự án và công việc…</p>}
      {!loading && !error && !results.length && (
        <p role="status">Không tìm thấy kết quả phù hợp.</p>
      )}
      <div ref={list} id="rb-palette-results" role="listbox" aria-label="Kết quả tìm nhanh">
        {visible &&
          results.map((item, index) => {
            const { label, icon: Icon } = sections[item.group];
            return (
              <div key={item.href} role="presentation">
                {results[index - 1]?.group !== item.group && <h3>{label}</h3>}
                <button
                  id={"rb-option-" + index}
                  role="option"
                  type="button"
                  aria-selected={index === active}
                  tabIndex={-1}
                  onMouseMove={() => setActive(index)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(item)}
                >
                  <Icon size={17} aria-hidden />
                  <span>
                    <strong>{item.title}</strong>
                    {item.detail && <small>{item.detail}</small>}
                  </span>
                  {active === index && <ArrowUpRight size={17} aria-hidden />}
                </button>
              </div>
            );
          })}
      </div>
      <footer>↑ ↓ Chọn · Enter mở · Esc đóng</footer>
    </dialog>
  );
}
