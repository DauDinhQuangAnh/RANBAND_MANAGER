import { useEffect, useRef } from "react";
import { Columns3, List, Search, SlidersHorizontal, UserRound } from "lucide-react";
import { TASK_KIND } from "@/lib/portal/format";
import type { ProjectDetailView } from "@/lib/portal/queries";
import { Dialog } from "./Controls";

export interface BoardFilterState {
  query: string;
  person: string;
  kind: string;
}

interface ToolbarProps {
  filters: BoardFilterState;
  onFiltersChange: (next: BoardFilterState) => void;
  currentUserId: string;
  members: ProjectDetailView["members"];
  tasks: ProjectDetailView["tasks"];
  list: boolean;
  dragging: boolean;
  editable: boolean;
  filtering: boolean;
}
export function BoardToolbar({
  filters,
  onFiltersChange,
  currentUserId,
  members,
  tasks,
  list,
  dragging,
  editable,
  filtering,
}: ToolbarProps) {
  const { query, person, kind } = filters;
  const setFilters = (patch: Partial<BoardFilterState>) =>
    onFiltersChange({ ...filters, ...patch });
  const searchInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function searchShortcut(event: KeyboardEvent) {
      if (
        event.key !== "/" ||
        event.isComposing ||
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        dragging ||
        document.querySelector("dialog[open]") ||
        !searchInput.current?.getClientRects().length ||
        (event.target instanceof HTMLElement &&
          (event.target.isContentEditable || event.target.closest("input,textarea,select")))
      )
        return;
      event.preventDefault();
      searchInput.current.focus();
    }
    window.addEventListener("keydown", searchShortcut);
    return () => window.removeEventListener("keydown", searchShortcut);
  }, [dragging]);
  const secondaryFilterCount = (person ? 1 : 0) + (kind ? 1 : 0);
  const mine = person === currentUserId;
  const people = new Map(members.map((m) => [m.id, m]));
  for (const t of tasks) if (t.assignee) people.set(t.assignee.id, t.assignee);

  function changeLayout(layout: "board" | "list") {
    if ((layout === "list") === list) return;
    const url = new URL(window.location.href);
    url.searchParams.set("layout", layout);
    window.history.pushState(null, "", url);
  }

  const mineButton = (mobile: boolean) => (
    <button
      type="button"
      className={mobile ? (mine ? "rb-primary w-full" : "rb-light w-full") : "rb-mine"}
      aria-pressed={mine}
      onClick={() => setFilters({ person: mine ? "" : currentUserId })}
    >
      <UserRound size={16} aria-hidden /> Việc của tôi
    </button>
  );
  const assigneeFilter = (mobile: boolean) => (
    <select
      name={mobile ? "board_person_mobile" : "board_person"}
      aria-label={mobile ? undefined : "Lọc người phụ trách"}
      value={person}
      onChange={(e) => setFilters({ person: e.target.value })}
    >
      <option value="">{mobile ? "Tất cả thành viên" : "Người phụ trách"}</option>
      <option value="none">Chưa giao</option>
      {!people.has(currentUserId) && <option value={currentUserId}>Việc của tôi</option>}
      {Array.from(people.values(), (m) => (
        <option key={m.id} value={m.id}>
          {m.display_name} · {m.member_code}
        </option>
      ))}
    </select>
  );
  const kindFilter = (mobile: boolean) => (
    <select
      name={mobile ? "board_kind_mobile" : "board_kind"}
      aria-label={mobile ? undefined : "Lọc loại việc"}
      value={kind}
      onChange={(e) => setFilters({ kind: e.target.value })}
    >
      <option value="">{mobile ? "Tất cả loại việc" : "Loại việc"}</option>
      {Object.entries(TASK_KIND).map(([id, label]) => (
        <option value={id} key={id}>
          {label}
        </option>
      ))}
    </select>
  );
  return (
    <>
      <div className="rb-board-tools">
        <label className="rb-board-search" htmlFor="rb-board-search">
          <Search size={17} aria-hidden />
          <input
            id="rb-board-search"
            name="board_q"
            type="search"
            aria-label="Tìm theo tiêu đề thẻ"
            ref={searchInput}
            aria-keyshortcuts="/"
            placeholder="Tìm thẻ… (/)"
            value={query}
            onChange={(e) => setFilters({ query: e.target.value })}
          />
        </label>
        <div className="rb-board-inline-filters">
          {mineButton(false)}
          {assigneeFilter(false)}
          {kindFilter(false)}
        </div>
        <div className="rb-board-mobile-filter">
          <Dialog
            title="Lọc bảng công việc"
            highlight={secondaryFilterCount > 0}
            label={
              <>
                <SlidersHorizontal size={16} aria-hidden />
                {secondaryFilterCount > 0 ? `Lọc (${secondaryFilterCount})` : "Lọc"}
              </>
            }
          >
            {(close) => (
              <div className="rb-form grid gap-3">
                {mineButton(true)} <label>Người phụ trách{assigneeFilter(true)}</label>
                <label>Loại việc{kindFilter(true)}</label>
                <div className="rb-actions pt-1">
                  <button type="button" className="rb-primary flex-1" onClick={close}>
                    Áp dụng
                  </button>
                  {filtering && (
                    <button
                      type="button"
                      className="rb-light"
                      onClick={() => {
                        setFilters({ query: "", person: "", kind: "" });
                        close();
                      }}
                    >
                      Xóa lọc
                    </button>
                  )}
                </div>
              </div>
            )}
          </Dialog>
        </div>
        <div className="rb-layout-choice" role="group" aria-label="Chế độ xem">
          <button type="button" aria-pressed={!list} onClick={() => changeLayout("board")}>
            <Columns3 size={16} aria-hidden /> Bảng Kanban
          </button>
          <button type="button" aria-pressed={list} onClick={() => changeLayout("list")}>
            <List size={16} aria-hidden /> Danh sách
          </button>
        </div>
      </div>
      {filtering && (
        <div className="rb-row">
          <small>
            {!list && editable
              ? "Đang bật bộ lọc — kéo thẻ sang cột khác sẽ xếp vào cuối cột"
              : "Đang bật bộ lọc"}
          </small>
          <button
            type="button"
            className="rb-link"
            onClick={() => setFilters({ query: "", person: "", kind: "" })}
          >
            Xóa bộ lọc
          </button>
        </div>
      )}
    </>
  );
}
