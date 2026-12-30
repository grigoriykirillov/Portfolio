import { useState } from "react";
import { messages } from "../locales";
import { Contacts } from "./Contacts";
import s from "./profile.module.css";

const regions = [
  ["0x00", "M2 9l10-5 10 5-10 5z M6 11v6q6 5 12 0v-6 M22 9v8"],
  [
    "0x20",
    "M2 5h12 M8 2v3 M11 5q-1 8-9 12 M5 9q2 4 6 6 M12 21l5-12 5 12 M14 17h6",
  ],
  [
    "0x40",
    "M8 6a4 4 0 0 1 8 0v5a4 4 0 0 1-8 0z M5 11a7 7 0 0 0 14 0 M12 18v4 M9 22h6",
  ],
  ["0x60", "M8 7l-6 5 6 5 M16 7l6 5-6 5 M14 3l-4 18"],
] as const;

export function Profile({ ru }: { ru: boolean }) {
  const text = messages(ru).profile;
  const fields = [
    [
      text.education,
      text.university,
      text.program,
      text.dates,
      text.year,
      text.graduation,
    ],
    [text.languages, text.proficiency],
    [text.conferences, "HighLoad++ 2026", text.attendee],
    [text.interests, text.focus, text.otherInterests],
  ];
  const [selected, select] = useState(0);
  const [label, title, ...lines] = fields[selected];
  return (
    <>
      <div className={s.identity}>
        <h3>{text.name}</h3>
        <span>{text.city}</span>
      </div>
      <div className={s.profile}>
        <div className={s.memory} role="group" aria-label={text.memoryMap}>
          {regions.map(([address, path], i) => (
            <button
              key={address}
              aria-pressed={i === selected}
              aria-controls="region"
              onClick={() => select(i)}
            >
              <span aria-hidden="true">
                <code>{address}</code>
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={path} />
                </svg>
              </span>
              {fields[i][0]}
            </button>
          ))}
        </div>
        <div id="region" aria-live="polite" aria-atomic="true">
          <div className={s.bio} key={selected}>
            <span>
              <code>{regions[selected][0]}</code>
              {label}
            </span>
            <h3>{title}</h3>
            {lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </div>
      </div>
      <Contacts ru={ru} />
    </>
  );
}
