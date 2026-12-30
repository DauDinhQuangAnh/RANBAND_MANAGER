import { PortalLink } from "../NavFeedback";
import { formatDateTimeVN, DOC_TYPE_LABEL } from "@/lib/portal/format";
import { type DashboardModel, type DashboardProps, projectPath } from "@/lib/portal/dashboard";
import { EmptyResults } from "./EmptyResults";

export function DocumentList({
  model,
  docs,
}: {
  model: DashboardModel;
  docs: DashboardProps["docs"];
}) {
  const { byId, matching } = model;
  const visibleDocs = docs
    .filter(
      (d) => byId.has(d.project_id) && matching(d.title + " " + byId.get(d.project_id)?.title),
    )
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  return (
    <section className="rb-panel">
      <h2>Tài liệu các dự án · {visibleDocs.length}</h2>
      {!visibleDocs.length && <EmptyResults />}
      {visibleDocs.map((d) => (
        <PortalLink
          key={d.id}
          className="rb-line hover:text-[#ff5722]"
          href={projectPath(d.project_id) + "?tab=docs#doc-" + d.id}
        >
          <div className="flex-1">
            <small>
              {DOC_TYPE_LABEL[d.doc_type]} · {byId.get(d.project_id)?.title}
            </small>
            <p className="font-semibold">{d.title}</p>
          </div>
          <small>{formatDateTimeVN(d.updated_at)}</small>
        </PortalLink>
      ))}
    </section>
  );
}
