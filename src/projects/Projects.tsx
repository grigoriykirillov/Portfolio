import { messages } from "../locales";
import { github } from "../shared/links";
import { projects, projectIds, type Project } from "./catalog";
import { ProjectTable } from "./ProjectTable";
import s from "./projects.module.css";

type Props = { ru: boolean };

export function Projects({ ru, detail }: Props & { detail?: string }) {
  const index = projectIds.indexOf(detail ?? "");
  const active = index < 0 ? null : index;
  const select = (row: number | null) => {
    location.hash = row === null ? "projects" : "projects/" + projectIds[row];
  };
  return (
    <ProjectTable projects={projects} active={active} select={select} ru={ru}>
      {active !== null && <ProjectDetails ru={ru} project={projects[active]} />}
    </ProjectTable>
  );
}

function ProjectDetails({ ru, project }: Props & { project: Project }) {
  const { projects: text, descriptions } = messages(ru);
  const description = descriptions[project.id];
  return (
    <article className={s.project} key={project.name}>
      <div className={s.links}>
        <h3>{project.name}</h3>
        <a href={github + "/" + project.name}>GitHub ↗</a>
      </div>
      <p className={s.overview}>{description.overview}</p>
      <div className={s.description}>
        <div>
          <h4>{text.implementation}</h4>
          <p>{description.design}</p>
        </div>
        <div>
          <h4>{text.features}</h4>
          <p>{description.features}</p>
        </div>
      </div>
      <p className={s.stack}>{project.stack}</p>
      {project.demo && (
        <div>
          <h4>{text.interactiveExample}</h4>
          <project.demo ru={ru} />
        </div>
      )}
    </article>
  );
}
