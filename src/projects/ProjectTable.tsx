import { useState, Fragment, type ReactNode } from "react";
import { messages } from "../locales";
import type { Project } from "./catalog";
import s from "./table.module.css";

type Props = {
  children: ReactNode;
  projects: Project[];
  active: number | null;
  select: (index: number | null) => void;
  ru: boolean;
};

export function ProjectTable({
  projects,
  active,
  select,
  ru,
  children,
}: Props) {
  type Filter = "category" | "language";
  const [panel, setPanel] = useState<Filter | null>(null);
  const [filters, setFilters] = useState({ category: "", language: "" });
  // A history entry may reopen a project excluded by a later filter.
  const [previous, setPrevious] = useState(active);
  if (previous !== active) {
    setPrevious(active);
    if (active !== null) {
      const p = projects[active];
      if (
        (filters.category && filters.category !== p.category) ||
        (filters.language && filters.language !== p.language)
      )
        setFilters({ category: "", language: "" });
    }
  }
  const { category, language } = filters;
  const [sort, setSort] = useState<{
    field: "name" | "id" | "category" | "language";
    desc: boolean;
  } | null>(null);
  const text = messages(ru).projectTable;
  const rows = projects.map((p, id) => ({ ...p, slug: p.id, id }));
  const result = rows.filter(
    (p) =>
      (!category || p.category === category) &&
      (!language || p.language === language),
  );
  const options = panel ? [...new Set(rows.map((p) => p[panel]))].sort() : [];
  const labels = new Map([
    ["database", text.databases],
    ["library", text.libraries],
  ]);
  const filterLabel = (field: Filter) =>
    field === "category" ? text.category : text.language;
  if (sort)
    result.sort((a, b) => {
      const x = a[sort.field],
        y = b[sort.field];
      return (x === y ? 0 : x < y ? -1 : 1) * (sort.desc ? -1 : 1);
    });
  const button = (id: number) => ({
    "aria-expanded": active === id,
    "aria-controls": "details-" + projects[id].id,
    onClick: () => {
      select(active === id ? null : id);
    },
  });
  const symbol = (id: number) => (
    <span className={s.symbol} aria-hidden="true">
      {active === id ? "−" : "+"}
    </span>
  );
  return (
    <div className={s.views}>
      <div className={s.toolbar}>
        <code className={s.query}>
          <b>SELECT</b> * <b>FROM</b> projects
          {(category || language) && (
            <>
              {" "}
              <b>WHERE</b>
              {category && ` category = '${category.replaceAll("'", "''")}'`}
              {category && language && (
                <>
                  {" "}
                  <b>AND</b>
                </>
              )}
              {language && ` language = '${language.replaceAll("'", "''")}'`}
            </>
          )}
          {sort && (
            <>
              {" "}
              <b>ORDER BY</b> {sort.field} <b>{sort.desc ? "DESC" : "ASC"}</b>
            </>
          )}
          ;
        </code>
        {(category || language) && (
          <button
            className={s.reset}
            onClick={() => {
              setFilters({ category: "", language: "" });
              setPanel(null);
            }}
          >
            {text.resetFilters} ×
          </button>
        )}
      </div>
      <div className={s.columns}>
        {(["id", "name", "language", "category"] as const).map((field) => (
          <div key={field}>
            <button
              onClick={() =>
                setSort({ field, desc: sort?.field === field && !sort.desc })
              }
            >
              {field}
              <span>
                {sort?.field === field ? (sort.desc ? "↓" : "↑") : "↕"}
              </span>
            </button>
            {(field === "category" || field === "language") && (
              <button
                className={s.toggle}
                aria-label={filterLabel(field)}
                aria-expanded={panel === field}
                data-active={!!filters[field]}
                onClick={() => setPanel(panel === field ? null : field)}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M1 3h14M3 8h10M6 13h4" />
                </svg>
              </button>
            )}
          </div>
        ))}
      </div>
      {panel && (
        <div className={s.filters} role="group" aria-label={filterLabel(panel)}>
          {["", ...options].map((value) => (
            <button
              key={value}
              aria-pressed={filters[panel] === value}
              onClick={() => {
                setFilters({ ...filters, [panel]: value });
                if (active !== null && value && rows[active][panel] !== value)
                  select(null);
              }}
            >
              {!value
                ? text.all
                : panel === "category"
                  ? (labels.get(value) ?? value)
                  : value}
            </button>
          ))}
        </div>
      )}
      {result.map((p) => (
        <Fragment key={p.slug}>
          <button id={"row-" + p.slug} className={s.row} {...button(p.id)}>
            <code>{p.id}</code>
            <strong>{p.name}</strong>
            <code>{p.language}</code>
            <code>{p.category}</code>
            {symbol(p.id)}
          </button>
          <div id={"details-" + p.slug} hidden={active !== p.id}>
            {active === p.id && children}
          </div>
        </Fragment>
      ))}
      <div className={s.note} role="status">
        ({result.length} {result.length === 1 ? "row" : "rows"})
      </div>
    </div>
  );
}
