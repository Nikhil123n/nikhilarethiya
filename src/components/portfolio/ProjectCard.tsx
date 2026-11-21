import type { Project } from "@/data";
import { ProjectDiagram } from "./ProjectDiagram";
import { PushPin, type PushPinColor } from "./PushPin";

type ProjectCardProps = {
  project: Project;
  index: number;
  pinColor?: PushPinColor;
};

export function ProjectCard({ project, index, pinColor = "blue" }: ProjectCardProps) {
  const demoHref = project.liveDemoUrl || project.demoUrl;

  return (
    <article
      id={`project-${project.id}`}
      className={`project-folio project-folio--${project.sketch}${index === 0 ? " project-folio--featured" : ""}`}
      aria-labelledby={`project-title-${project.id}`}
      tabIndex={-1}
    >
      <PushPin color={pinColor} className="project-card__pin project-folio__pin" />
      <header className="project-folio__header">
        <p className="project-folio__category">
          <span className="project-folio__number">{String(index + 1).padStart(2, "0")}</span>
          {project.category}
        </p>
        <h3 id={`project-title-${project.id}`}>{project.title}</h3>
      </header>

      <ProjectDiagram sketch={project.sketch} />

      <div className="project-folio__body">
        <p className="project-folio__description">{project.description}</p>
        <div className="project-folio__evidence">
          <strong>{project.evidence.value}</strong>
          <span>{project.evidence.label}</span>
        </div>
        <ul className="project-folio__technologies" aria-label="Technologies">
          {project.tags.map((tag) => <li key={tag}>{tag}</li>)}
        </ul>
      </div>

      <footer className="project-folio__actions">
        <a href={project.githubUrl} target="_blank" rel="noreferrer">
          {project.ctaLabel} <span aria-hidden="true">↗</span>
        </a>
        {demoHref ? (
          <a href={demoHref} target="_blank" rel="noreferrer">
            {project.liveDemoLabel || "Live demo"} <span aria-hidden="true">↗</span>
          </a>
        ) : null}
        <span className="project-folio__annotation" aria-hidden="true">a closer look ↗</span>
      </footer>
    </article>
  );
}
