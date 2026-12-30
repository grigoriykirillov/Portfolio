import { memo } from "react";
import { capacity } from "./buffer";
import s from "./home.module.css";

export const slots = Array.from({ length: capacity }, (_, i) => i);
const depth = 56;
const verticalScale = 0.63;
const halfSlot = 0.45;

function point(index: number, radius: number, offset = 0) {
  const angle = ((index + 0.5) * Math.PI * 2) / capacity;
  return [
    320 + radius * Math.cos(angle),
    201 + radius * verticalScale * Math.sin(angle) + offset,
  ];
}

function arc(index: number, radius: number, reverse = false, offset = 0) {
  const end = point(index + (reverse ? -halfSlot : halfSlot), radius, offset);
  return `A${radius} ${radius * verticalScale} 0 0 ${reverse ? 0 : 1} ${end}`;
}

export const drawOrder = [...slots].sort(
  (a, b) => point(a, 1)[1] - point(b, 1)[1],
);

export const Slot = memo(function Slot({
  i,
  active,
}: {
  i: number;
  active: boolean;
}) {
  const start = i - halfSlot;
  const end = i + halfSlot;
  const outer = 213;
  const inner = 119;
  const side = (index: number) =>
    [
      `M${point(index, outer)} L${point(index, inner)}`,
      `L${point(index, inner, depth)} L${point(index, outer, depth)} Z`,
    ].join(" ");
  const radius = i < capacity / 2 ? outer : inner;
  const wall = [
    `M${point(start, radius)} ${arc(i, radius)}`,
    `L${point(end, radius, depth)} ${arc(i, radius, true, depth)} Z`,
  ].join(" ");
  const top = [
    `M${point(start, outer)} ${arc(i, outer)}`,
    `L${point(end, inner)} ${arc(i, inner, true)} Z`,
  ].join(" ");
  const [x, y] = point(i, (outer + inner) / 2);
  const rotation =
    (((i % (capacity / 2)) + 0.5 - capacity / 4) * 216) / capacity;
  return (
    <g className={active ? s.filled : s.empty}>
      <path d={side(start)} fill="var(--edge)" />
      <path d={side(end)} fill="var(--edge)" />
      <path d={wall} fill="var(--wall)" />
      <path d={wall} fill="url(#hatch)" />
      <path d={top} fill="var(--top)" />
      <text
        x={x}
        y={y + 5}
        stroke="none"
        fill="#222"
        fontSize="16"
        transform={`rotate(${rotation} ${x} ${y})`}
      >
        {String(i).padStart(2, "0")}
      </text>
    </g>
  );
});

export function Pointer({ i, label }: { i: number; label: string }) {
  const [x, y] = point(i, 199);
  const width = label.length * 10 + 16;
  // Interpolate the label and its underline separately from the tip so
  // switching quadrants doesn't flip the whole pointer in a single frame.
  function anchor(index: number) {
    const [px, py] = point(index, 199);
    const dir = px < 320 ? -1 : 1;
    const elbow = px + dir * Math.min(49, 310 - Math.abs(px - 320) - width);
    return [elbow + (dir * width) / 2, py + (py < 201 ? -49 : 105)];
  }
  const base = Math.floor(i);
  const a = anchor(base),
    b = anchor(base + 1);
  const center = a[0] + (b[0] - a[0]) * (i - base);
  const endY = a[1] + (b[1] - a[1]) * (i - base);
  const left = center - width / 2;
  const elbow = Math.min(left + width, Math.max(left, x));
  return (
    <g>
      <path
        fill="none"
        d={`M${x} ${y} L${elbow} ${endY} M${left} ${endY}h${width}`}
      />
      <circle cx={x} cy={y} r="4" fill="currentColor" />
      <text
        textAnchor="start"
        x={left + 8}
        style={{ paintOrder: "stroke", stroke: "var(--bg)", strokeWidth: 5 }}
        y={endY - 9}
        fill="currentColor"
        stroke="none"
        fontSize="16"
      >
        {label}
      </text>
    </g>
  );
}
