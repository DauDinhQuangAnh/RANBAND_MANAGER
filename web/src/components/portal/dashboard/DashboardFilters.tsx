import { useLayoutEffect, useRef } from "react";
import { pushDashboardView } from "@/lib/portal/navigation";
import { PortalLink } from "../NavFeedback";
import { TASK_KIND } from "@/lib/portal/format";
import { Filters } from "@/components/portal/Controls";
import { type DashboardModel } from "@/lib/portal/dashboard";

function updateField(key: string, value: string, replace = false) {
  const url = new URL(window.location.href);
  url.hash = "";
  if (value) url.searchParams.set(key, value);
  else url.searchParams.delete(key);
  pushDashboardView(url.href, replace);
}

function SearchInput({ query }: { query: string }) {
  const field = useRef<HTMLInputElement>(null);
  const typing = useRef(false);
  // Keep IME input and selection local while typing, and restore the visible
  // value after reset or Back/Forward without remounting the mobile dialog.
  useLayoutEffect(() => {
    if (field.current && field.current.value !== query) field.current.value = query;
  }, [query]);
  return (
    <input
      ref={field}
      id="rb-dashboard-search"
      type="search"
      aria-label="Tìm kiếm"
      name="q"
      defaultValue={query}
      placeholder="Tìm theo tên…"
      onChange={(event) => {
        updateField("q", event.currentTarget.value, typing.current);
        typing.current = true;
      }}
      onBlur={() => {
        typing.current = false;
      }}
    />
  );
}

export function DashboardFilters({ model }: { model: DashboardModel }) {
  const { view, team, code, query, q, filter, calendarDone, codes, teams, workflows } = model;
  return (
    <Filters key={view} active={!!(q || team || code || (view === "calendar" && filter))}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          event.currentTarget.closest("dialog")?.close();
        }}
        action="/portal"
        className="rb-filters"
      >
        <input type="hidden" name="view" value={view} />
        {calendarDone && <input type="hidden" name="history" value="1" />}
        <SearchInput query={query} />
        <select
          aria-label="Lọc theo Ban"
          name="team"
          value={team}
          onChange={(event) => updateField("team", event.currentTarget.value)}
        >
          <option value="">Tất cả Ban</option>
          {teams.map((t) => (
            <option key={t.id} value={t.slug}>
              {t.name}
            </option>
          ))}
        </select>
        {workflows && (
          <select
            aria-label="Mã đợt"
            name="code"
            value={code}
            onChange={(event) => updateField("code", event.currentTarget.value)}
          >
            <option value="">Tất cả đợt</option>
            {codes.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        )}
        {workflows && view === "calendar" ? (
          <select
            aria-label="Loại lịch"
            name="filter"
            value={filter}
            onChange={(event) => updateField("filter", event.currentTarget.value)}
          >
            <option value="">Tất cả lịch</option>
            {Object.entries(TASK_KIND).map(([k, v]) => (
              <option value={k} key={k}>
                {v}
              </option>
            ))}
          </select>
        ) : (
          <input type="hidden" name="filter" value={filter} />
        )}
        <button className="rb-primary">Lọc</button>
        <PortalLink className="rb-light" href={"/portal?view=" + view}>
          Đặt lại
        </PortalLink>
      </form>
    </Filters>
  );
}
