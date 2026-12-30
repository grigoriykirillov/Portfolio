import { useState } from "react";
import { messages } from "../../locales";
import s from "./examples.module.css";

const capacity = 4;

export function PixelHistory({ ru }: { ru: boolean }) {
  const text = messages(ru).pixelHistory;
  const [history, save] = useState([0]);
  const current = history.at(-1)!;
  return (
    <div className={s.example}>
      <span>{text.instructions}</span>
      <div className={s.pixels}>
        {Array.from({ length: 25 }, (_, i) => (
          <button
            key={i}
            aria-label={`${text.pixel} ${i + 1}`}
            aria-pressed={!!(current & (1 << i))}
            onClick={() =>
              save([...history, current ^ (1 << i)].slice(-capacity))
            }
          />
        ))}
      </div>
      <div className={s.frames} aria-live="polite">
        {Array.from({ length: capacity }, (_, j) => (
          <svg
            key={j}
            viewBox="0 0 5 5"
            aria-label={`${text.state} ${j + 1}`}
            data-active={j === history.length - 1}
            data-empty={j >= history.length}
          >
            {Array.from({ length: 25 }, (_, i) =>
              history[j] & (1 << i) ? (
                <rect
                  key={i}
                  x={i % 5}
                  y={Math.floor(i / 5)}
                  width="1"
                  height="1"
                  fill="currentColor"
                />
              ) : null,
            )}
          </svg>
        ))}
      </div>
      <div className={s.tools}>
        <button
          disabled={history.length === 1}
          onClick={() => save(history.slice(0, -1))}
        >
          {text.undo} ({history.length - 1})
        </button>
        <button onClick={() => save([0])}>{text.clear}</button>
      </div>
    </div>
  );
}
