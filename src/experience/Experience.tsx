import { messages } from "../locales";
import { roleGraph } from "./roleGraph";
import s from "./experience.module.css";

export function Experience({ ru }: { ru: boolean }) {
  const text = messages(ru).experience;
  type Role = {
    id: string;
    organization: string;
    start: string;
    end?: string;
    title: string;
    courses: string;
    duties: string[];
  };
  const roles: Role[] = [
    {
      organization: text.university,
      start: "2026-10-16",
      id: "itmo-mentor",
      title: text.role,
      courses: text.courses,
      duties: [text.teaching, text.assessment],
    },
  ];
  const { head, entries } = roleGraph(roles);
  const multiple = entries.length > 1;
  const date = (iso: string) => (
    <time dateTime={iso}>
      {new Intl.DateTimeFormat(ru ? "ru-RU" : "en-GB", {
        dateStyle: "long",
        timeZone: "UTC",
      }).format(new Date(iso))}
    </time>
  );
  function pointers(label: string, targets: Role[]) {
    return (
      <div className={s.pointers}>
        {targets.length ? (
          targets.map((target, i) => (
            <button
              key={target.id}
              onClick={() => {
                const node = document.getElementById(target.id);
                node?.focus({ preventScroll: true });
                node?.scrollIntoView({ block: "center" });
              }}
            >
              {label}
              {targets.length > 1 && `[${i}]`} → {target.organization} ·{" "}
              {target.title}
            </button>
          ))
        ) : (
          <code>{label} → nullptr</code>
        )}
      </div>
    );
  }
  return (
    <div className={multiple ? s.roleList : s.experience}>
      {multiple ? pointers("head", head) : <code aria-hidden="true">head</code>}
      {entries.map(({ role, next }) => (
        <div className={s.entry} key={role.id} id={role.id} tabIndex={-1}>
          <div className={s.job}>
            <div className={s.employer}>
              <span>{role.organization}</span>
              <span>
                {date(role.start)} — {role.end ? date(role.end) : text.present}
              </span>
            </div>
            <h3>{role.title}</h3>
            <p>{role.courses}</p>
            <details>
              <summary>{text.responsibilities}</summary>
              <ul>
                {role.duties.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </details>
          </div>
          {multiple ? (
            pointers("next", next)
          ) : (
            <code className={s.next} aria-hidden="true">
              next
            </code>
          )}
        </div>
      ))}
      {!multiple && <code aria-hidden="true">nullptr</code>}
    </div>
  );
}
