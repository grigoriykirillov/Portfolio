import { useEffect, useState, useSyncExternalStore } from "react";
import { messages } from "../locales";
import s from "../shared/layout.module.css";
import { Experience } from "../experience/Experience";
import { Home } from "../home/Home";
import { Profile } from "../profile/Profile";
import { Projects } from "../projects/Projects";
import { Technologies } from "../technologies/Technologies";
import { Boundary } from "../shared/Boundary";
import { github } from "../shared/links";
import { resolveRoute } from "./routes";
import { Header } from "./Header";
import { NotFound } from "./NotFound";

function preference(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function subscribeToLocation(notify: () => void) {
  window.addEventListener("popstate", notify);
  window.addEventListener("hashchange", notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener("hashchange", notify);
  };
}

function currentHash() {
  return location.hash;
}

export function App() {
  const hash = useSyncExternalStore(subscribeToLocation, currentHash);
  const { page, detail } = resolveRoute(
    hash,
    document.body.hasAttribute("data-missing"),
  );
  const contact = hash === "#contact";
  useEffect(() => {
    if (contact) {
      document.getElementById("contact")?.scrollIntoView({ block: "nearest" });
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    document.querySelector("main")?.focus({ preventScroll: true });
  }, [page, contact]);
  useEffect(() => {
    if (page !== "projects" || !detail) return;
    const row = document.getElementById("row-" + detail);
    if (row && document.activeElement !== row) {
      row.scrollIntoView({ block: "nearest" });
    }
  }, [page, detail]);
  const [ru, setRu] = useState(() => preference("lang") === "ru");
  const [dark, setDark] = useState(() => preference("theme") === "dark");
  const text = messages(ru).app;
  useEffect(() => {
    document.documentElement.lang = ru ? "ru" : "en";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try {
      localStorage.setItem("lang", document.documentElement.lang);
      localStorage.setItem("theme", document.documentElement.dataset.theme);
    } catch {
      /* Storage may be disabled for local files. */
    }
  }, [dark, ru]);
  const pages = [
    { id: "about", label: text.aboutMe, view: <Profile ru={ru} /> },
    {
      id: "experience",
      label: text.experience,
      view: <Experience ru={ru} />,
    },
    {
      id: "projects",
      label: text.projects,
      view: <Projects ru={ru} detail={detail} />,
    },
    {
      id: "technologies",
      label: text.technologies,
      view: <Technologies ru={ru} detail={detail} />,
    },
  ];
  const title =
    pages.find(({ id }) => id === page)?.label ?? (page === "404" ? "404" : "");
  useEffect(() => {
    document.title =
      (title ? title + " · " : "") + "George Kirillov — Portfolio";
  }, [title]);
  return (
    <>
      <Header
        page={page}
        pages={pages}
        ru={ru}
        dark={dark}
        onLanguageChange={() => setRu(!ru)}
        onThemeChange={() => setDark(!dark)}
      />
      <main tabIndex={-1}>
        <Boundary
          key={page}
          fallback={
            <div className={s.wrap}>
              <p role="alert">{text.sectionError}</p>
              <a href="#top">{text.home}</a> · <a href={github}>GitHub ↗</a>
            </div>
          }
        >
          {page === "top" ? (
            <Home ru={ru} />
          ) : (
            <div className={s.wrap}>
              {page === "404" && <NotFound ru={ru} />}
              {pages.map(
                ({ id, label, view }, index) =>
                  page === id && (
                    <section key={id} id={id}>
                      <h2>
                        <small>0{index + 1} /</small>
                        {label}
                      </h2>
                      {view}
                    </section>
                  ),
              )}
              <footer>
                © {text.name}
                <a href="#top">← {text.home}</a>
              </footer>
            </div>
          )}
        </Boundary>
      </main>
    </>
  );
}
