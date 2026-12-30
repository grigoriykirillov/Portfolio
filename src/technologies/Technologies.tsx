import { messages } from "../locales";
import { topicIds } from "./topics";
import { github } from "../shared/links";
import s from "./technologies.module.css";

function Fields({ items }: { items: string[][] }) {
  return (
    <dl className={s.fields}>
      {items.map(([name, value]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

const positions = [
  [46, 67],
  [82, 33],
  [18, 90],
  [18, 10],
  [82, 88],
  [46, 33],
];
const edges = [
  [0, 5, "CMake"],
  [0, 2, "ValStore"],
  [0, 4, "OOP"],
  [1, 4, "SOLID · GRASP"],
  [3, 5, "Logisim Evolution"],
  [1, 5, "Git"],
] as const;

export function Technologies({ ru, detail }: { ru: boolean; detail?: string }) {
  const selected = Math.max(0, topicIds.indexOf(detail ?? ""));
  const planning = detail === "plans";
  const setSelected = (index: number) => {
    location.hash = "technologies/" + topicIds[index];
  };
  const { technologies: text, topicDetails: list } = messages(ru);
  const topic = list[selected];
  return (
    <>
      <div className={s.switcher}>
        <button
          aria-pressed={!planning}
          onClick={() => {
            if (planning) location.hash = "technologies";
          }}
        >
          {text.skills}
        </button>
        <button
          aria-pressed={planning}
          onClick={() => {
            location.hash = "technologies/plans";
          }}
        >
          {text.learningPlans}
        </button>
      </div>
      {!planning ? (
        <div className={s.browser}>
          <div className={s.graph} role="group" aria-label={text.topics}>
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              {edges.map(([a, b, label]) => {
                const lit = selected === a || selected === b;
                return (
                  <path
                    key={label}
                    fill="none"
                    d={"M" + positions[a] + "L" + positions[b]}
                    stroke={lit ? "var(--accent)" : "var(--line)"}
                    strokeWidth={lit ? 2 : 1.5}
                    vectorEffect="non-scaling-stroke"
                  />
                );
              })}
            </svg>
            {list.map((item, i) => (
              <button
                key={i}
                style={{
                  left: positions[i][0] + "%",
                  top: positions[i][1] + "%",
                }}
                aria-pressed={selected === i}
                aria-controls="topic"
                data-linked={edges.some(
                  ([a, b]) =>
                    (a === selected && b === i) || (b === selected && a === i),
                )}
                onClick={() => setSelected(i)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className={s.topic} id="topic" aria-live="polite">
            <h3>{topic.title}</h3>
            <Fields items={topic.fields} />
            {selected === 0 && (
              <div className={s.matches}>
                {["ValStore", "CircularBuffer"].map((name) => (
                  <a href={github + "/" + name} key={name}>
                    {name} ↗
                  </a>
                ))}
              </div>
            )}
            <div className={s.related}>
              {edges
                .filter(([a, b]) => a === selected || b === selected)
                .map(([a, b, label]) => {
                  const target = a === selected ? b : a;
                  return (
                    <button key={label} onClick={() => setSelected(target)}>
                      {label === "OOP" ? text.oop : label}{" "}
                      <span aria-hidden="true">→</span> {list[target].label}
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      ) : (
        <div className={s.plans}>
          <Fields
            items={[
              [text.backendDevelopment, ".NET · ASP.NET"],
              [text.concurrency, text.asyncProgramming],
              [text.messaging, "Kafka · RabbitMQ"],
              [text.infrastructure, "Docker · GitHub Actions · CI/CD"],
            ]}
          />
          <p>
            {text.alsoConsidering} <strong>Go</strong>
          </p>
        </div>
      )}
    </>
  );
}
