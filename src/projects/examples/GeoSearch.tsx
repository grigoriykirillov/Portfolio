import { useState } from "react";
import { messages } from "../../locales";
import s from "./examples.module.css";

// Local offsets from the search origin in metres, on a fictional map.
const locations = [
  ["A", 120, -90],
  ["B", -240, 100],
  ["C", -210, -280],
  ["D", 400, 120],
  ["E", 360, -360],
] as const;

const cafes = locations
  .map(([name, x, y]) => ({ name, x, y, distance: Math.hypot(x, y) }))
  .sort((a, b) => a.distance - b.distance);

export function GeoSearch({ ru }: { ru: boolean }) {
  const text = messages(ru).geoSearch;
  const [radius, setRadius] = useState(300);
  const matches = cafes.filter(({ distance }) => distance <= radius);
  return (
    <div className={s.example}>
      <span>{text.instructions}</span>
      <svg className={s.map} viewBox="-850 -640 1700 1280" aria-hidden="true">
        <circle
          r={radius}
          fill="var(--accent)"
          fillOpacity=".12"
          stroke="var(--accent)"
          strokeWidth="7"
        />
        <path d="M-40 0H40M0 -40V40" stroke="currentColor" strokeWidth="8" />
        {cafes.map((cafe) => {
          const { name, x, y, distance } = cafe;
          return (
            <g key={name} transform={`translate(${x} ${y})`}>
              <circle
                r="50"
                fill={distance <= radius ? "var(--accent)" : "var(--bg)"}
                stroke="currentColor"
                strokeWidth="4"
              />
              <text
                textAnchor="middle"
                y="24"
                fontSize="70"
                fill={distance <= radius ? "#171717" : "currentColor"}
              >
                {name}
              </text>
            </g>
          );
        })}
      </svg>
      <label>
        {text.radius} · {radius} {text.meters}
        <input
          type="range"
          min="50"
          max="600"
          step="10"
          value={radius}
          onChange={(e) => setRadius(e.target.valueAsNumber)}
        />
      </label>
      <code>GEOSEARCH cafes FROMLONLAT 2.35 48.86 BYRADIUS {radius} m ASC</code>
      <output>
        {text.matches} · {matches.map(({ name }) => name).join(", ") || "∅"}
      </output>
    </div>
  );
}
