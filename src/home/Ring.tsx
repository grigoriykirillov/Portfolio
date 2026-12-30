import { useEffect, useState } from "react";
import { messages } from "../locales";
import { Boundary } from "../shared/Boundary";
import { reducedMotion } from "../shared/motion";
import { github } from "../shared/links";
import { capacity, createRing, initial } from "./buffer";
import { Slot, Pointer, slots, drawOrder } from "./RingDiagram";
import { usePosition } from "./usePosition";
import s from "./home.module.css";

type RingProps = { ru: boolean };

function StaticRing({ ru }: RingProps) {
  const text = messages(ru).ring;
  const angle = (1.8 * Math.PI) / capacity;
  const end = (r: number) => [r * Math.cos(angle), r * Math.sin(angle)];
  const sector = `M119 0 H213 A213 213 0 0 1 ${end(213)} L${end(119)} A119 119 0 0 0 119 0 Z`;
  return (
    <figure>
      <svg
        viewBox="0 0 640 458"
        role="img"
        aria-label={text.circularBufferDiagram}
      >
        <g transform="translate(320 229) scale(1 .63)" stroke="currentColor">
          <circle r="245" fill="none" strokeDasharray="5 6" opacity=".4" />
          {slots.map((i) => (
            <path
              key={i}
              transform={`rotate(${((i + 0.05) * 360) / capacity})`}
              d={sector}
              fill={
                (i - initial.head + capacity) % capacity < initial.size
                  ? "var(--accent)"
                  : "var(--grid)"
              }
              strokeWidth="2"
            />
          ))}
        </g>
      </svg>
      <figcaption>
        <a href={github + "/CircularBuffer"} target="_blank" rel="noopener">
          CircularBuffer · C++17 ↗
        </a>
      </figcaption>
    </figure>
  );
}

export function Ring(props: RingProps) {
  return (
    <Boundary fallback={<StaticRing {...props} />}>
      <InteractiveRing {...props} />
    </Boundary>
  );
}

function InteractiveRing({ ru }: RingProps) {
  const text = messages(ru).ring;
  const [reduced] = useState(reducedMotion);
  const [paused, setPaused] = useState(reduced);
  const [hover, setHover] = useState(false);
  const [keyboard, setKeyboard] = useState(false);
  const [hidden, setHidden] = useState(() => document.hidden);
  const [intro, setIntro] = useState(!paused);
  const [idleUntil, setIdleUntil] = useState(0);
  const [operate] = useState(() => createRing(paused ? initial.size : 0));
  const [state, setState] = useState(
    paused ? initial : { ...initial, size: 0 },
  );
  const [duration, setDuration] = useState(160);
  const [failed, setFailed] = useState(false);
  const dispatch = (action: Parameters<typeof operate>[0]) => {
    try {
      setState(operate(action));
    } catch {
      setFailed(true);
    }
  };
  const { head, size } = state;
  const tail = (head + size) % capacity;
  const movingHead = usePosition(head, reduced ? 0 : duration);
  const movingTail = usePosition(tail, reduced ? 0 : duration);
  const blocked = hover || keyboard || hidden || paused;

  useEffect(() => {
    const visibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, []);

  useEffect(() => {
    if (blocked || (!intro && !size)) return;
    const delay = intro ? 160 : Math.max(4000, idleUntil - Date.now());
    const timer = window.setTimeout(() => {
      if (intro) {
        setDuration(160);
        dispatch("push");
        if (size + 1 === initial.size) setIntro(false);
      } else {
        setDuration(740);
        dispatch("pop");
        dispatch("push");
      }
    }, delay);
    return () => window.clearTimeout(timer);
  }, [blocked, intro, idleUntil, state, size]);

  function finishIntro() {
    if (intro) {
      dispatch("reset");
      setIntro(false);
    }
  }
  function manual(action: "push" | "pop" | "reset") {
    finishIntro();
    setDuration(260);
    setIdleUntil(Date.now() + 8000);
    dispatch(action);
  }
  if (failed) throw new Error("Ring operation failed");
  const motionLabel = paused ? text.playAnimation : text.pauseAnimation;
  return (
    <figure
      style={{ "--slot-duration": duration + "ms" } as React.CSSProperties}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") {
          finishIntro();
          setHover(true);
        }
      }}
      onPointerLeave={() => setHover(false)}
      onFocus={(e) => {
        if (e.target.matches(":focus-visible")) {
          finishIntro();
          setKeyboard(true);
        }
      }}
      onBlur={() => setKeyboard(false)}
    >
      <svg
        viewBox="0 0 640 458"
        role="img"
        aria-label={text.circularBuffer}
        textAnchor="middle"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.5"
      >
        <defs>
          <pattern
            id="hatch"
            width="5"
            height="5"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M-1 1L1 -1M0 5L5 0M4 6L6 4"
              stroke="#111"
              strokeWidth=".8"
              opacity=".48"
            />
          </pattern>
        </defs>
        <g fill="none" strokeWidth="1" opacity=".4">
          <path
            strokeDasharray="5 6"
            d="M24 229H616M320 7V451M70 72L570 386M70 386L570 72"
          />
          {[201, 257].map((y) => (
            <ellipse
              key={y}
              cx="320"
              cy={y}
              rx="245"
              ry="154"
              strokeDasharray="4 5"
            />
          ))}
          {[72, 386].map((y) => (
            <path key={y} d={`M63 ${y}h14m-7 -7v14M563 ${y}h14m-7 -7v14`} />
          ))}
        </g>
        <ellipse
          cx="320"
          cy="271"
          rx="215"
          ry="135"
          fill="currentColor"
          opacity=".09"
          stroke="none"
        />
        {drawOrder.map((i) => (
          <Slot
            key={i}
            i={i}
            active={(i - head + capacity) % capacity < size}
          />
        ))}
        <Pointer i={movingHead} label={head === tail ? "head/tail" : "head"} />
        {head !== tail && <Pointer i={movingTail} label="tail" />}
      </svg>
      <figcaption>
        <a href={github + "/CircularBuffer"} target="_blank" rel="noopener">
          CircularBuffer · C++17 ↗
        </a>
        <span aria-live={blocked && !intro ? "polite" : "off"}>
          [ {size} / {capacity} ]
        </span>
        <button
          aria-label={motionLabel}
          title={motionLabel}
          onClick={() => {
            finishIntro();
            setPaused(!paused);
          }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              d={paused ? "M4 2L14 8L4 14Z" : "M3 2H6V14H3ZM10 2H13V14H10Z"}
            />
          </svg>
        </button>
      </figcaption>
      <div className={s.controls}>
        <button onClick={() => manual("push")}>
          <b>+</b> push_back
        </button>
        <button disabled={!size} onClick={() => manual("pop")}>
          <b>−</b> pop_front
        </button>
        <button onClick={() => manual("reset")} aria-label={text.reset}>
          ↺
        </button>
      </div>
    </figure>
  );
}
