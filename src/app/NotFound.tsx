import { messages } from "../locales";
import { reducedMotion } from "../shared/motion";
import { useEffect, useState } from "react";
import s from "../shared/layout.module.css";

const codes = [200, 301, 302, 400, 403, 500, 503];

function searchTrace(target: number) {
  const steps = [];
  let low = 0,
    high = codes.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    steps.push({ low, high, mid });
    if (codes[mid] === target) break;
    if (codes[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return steps;
}
const steps = searchTrace(404);

export function NotFound({ ru }: { ru: boolean }) {
  const text = messages(ru).notFound;
  const [index, setIndex] = useState(() =>
    reducedMotion() ? steps.length : 0,
  );
  const step = steps[index];
  useEffect(() => {
    if (!step) return;
    const timer = window.setTimeout(() => setIndex((i) => i + 1), 900);
    return () => window.clearTimeout(timer);
  }, [step]);
  return (
    <section className={s.missing}>
      <div className={s.label}>{text.binarySearch}</div>
      <h1>
        404 <span>— {text.pageNotFound}</span>
      </h1>
      <div className={s.codes} aria-hidden="true">
        {codes.map((code, i) => (
          <span
            key={code}
            data-excluded={!step || i < step.low || i > step.high}
            data-current={step?.mid === i}
          >
            {code}
          </span>
        ))}
      </div>
      <code>
        binary_search(404) →{" "}
        {step
          ? `${codes[step.mid]} ${codes[step.mid] < 404 ? "<" : ">"} 404`
          : "false"}
      </code>
      <div className={s.actions}>
        <a href="#top">← {text.home}</a>
        <button disabled={!!step} onClick={() => setIndex(0)}>
          {text.replay} ↻
        </button>
      </div>
    </section>
  );
}
