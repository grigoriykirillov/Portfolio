import { useLayoutEffect, useRef, useState } from "react";
import { capacity } from "./buffer";

export function usePosition(target: number, duration: number) {
  const [position, setPosition] = useState(target);
  const positionRef = useRef(target);
  useLayoutEffect(() => {
    const from = positionRef.current;
    // Keep 11 → 0 a single step around the ellipse.
    const delta =
      target - from - capacity * Math.round((target - from) / capacity);
    if (!duration || Math.abs(delta) < 0.001) {
      positionRef.current = target;
      setPosition(target);
      return;
    }
    const start = performance.now();
    let frame: number;
    function tick(now: number) {
      const t = Math.max(0, Math.min(1, (now - start) / duration));
      positionRef.current =
        t === 1 ? target : from + delta * t * t * (3 - 2 * t);
      setPosition(positionRef.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
  return position;
}
