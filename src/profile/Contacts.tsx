import { messages } from "../locales";
import { github } from "../shared/links";
import s from "./profile.module.css";

export function Contacts({ ru }: { ru: boolean }) {
  const text = messages(ru).contacts;
  const email = "grigoriykirill@gmail.com";
  const telegram = "veImut";
  const contacts = [
    { label: text.email, value: email, href: "mailto:" + email },
    {
      label: "Telegram",
      value: "@" + telegram,
      href: "https://t.me/" + telegram,
    },
    { label: "GitHub", value: "@" + github.split("/").pop(), href: github },
  ];
  return (
    <div className={s.contactRow}>
      <h3 id="contact-heading">{text.contacts}</h3>
      <address
        id="contact"
        className={s.contacts}
        aria-labelledby="contact-heading"
      >
        {contacts.map(({ label, value, href }) => (
          <a
            key={href}
            href={href}
            title={value}
            aria-label={label + " · " + value}
          >
            {label}
            <span aria-hidden="true">↗</span>
          </a>
        ))}
      </address>
    </div>
  );
}
