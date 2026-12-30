import { messages } from "../locales";
import s from "../shared/layout.module.css";

type HeaderProps = {
  page: string;
  pages: ReadonlyArray<{ id: string; label: string }>;
  ru: boolean;
  dark: boolean;
  onLanguageChange: () => void;
  onThemeChange: () => void;
};

export function Header({
  page,
  pages,
  ru,
  dark,
  onLanguageChange,
  onThemeChange,
}: HeaderProps) {
  const text = messages(ru).header;
  return (
    <header>
      <div className={s.wrap}>
        <nav>
          <a
            href="#top"
            aria-label={text.home}
            aria-current={page === "top" ? "page" : undefined}
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            >
              <path d="M3 10 12 3 21 10V21H15V14H9V21H3Z" />
            </svg>
          </a>
          {pages.map(({ id, label }) => (
            <a
              key={id}
              href={"#" + id}
              aria-current={id === page ? "page" : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className={s.settings}>
          <a
            className={s.resume}
            role="link"
            aria-disabled="true"
            tabIndex={0}
            aria-describedby="resume-note"
          >
            {text.cv}
            <svg
              width="16"
              height="16"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="M10 2v11m-4-4 4 4 4-4M3 14v3h14v-3" />
            </svg>
          </a>
          <span id="resume-note" className={s.resumeNote}>
            {text.cvNote}
          </span>
          <button aria-label={text.switchLanguage} onClick={onLanguageChange}>
            {ru ? "RU" : "EN"} <span>⇄</span>
          </button>
          <button aria-label={text.switchTheme} onClick={onThemeChange}>
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            >
              {dark ? (
                <>
                  <circle cx="12" cy="12" r="5" />
                  <path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4" />
                </>
              ) : (
                <path d="M21 14A9 9 0 0 1 10 3a8 8 0 0 0 11 11Z" />
              )}
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
