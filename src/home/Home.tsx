import { messages } from "../locales";
import { github } from "../shared/links";
import layout from "../shared/layout.module.css";
import { Ring } from "./Ring";
import s from "./home.module.css";

export function Home({ ru }: { ru: boolean }) {
  const text = messages(ru).home;
  return (
    <section className={s.hero}>
      <div className={`${layout.wrap} ${s.content}`}>
        <div className={s.intro}>
          <div className={layout.label}>{text.portfolio}</div>
          <h1>{text.name}</h1>
          <p>{text.introduction}</p>
          <div className={layout.actions}>
            <a href="#projects">
              {text.viewProjects} <span>→</span>
            </a>
            <a href={github}>
              GitHub <span>↗</span>
            </a>
          </div>
        </div>
        <Ring ru={ru} />
      </div>
    </section>
  );
}
