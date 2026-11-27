import type { Project } from "@/data";
import { ProjectDiagram } from "./ProjectDiagram";
import { PushPin, type PushPinColor } from "./PushPin";
import { TiltCard } from "./TiltCard";

type ProjectCardProps = {
  project: Project;
  index: number;
  pinColor?: PushPinColor;
};

export function ProjectCard({ project, index, pinColor = "blue" }: ProjectCardProps) {
  // Without a demo URL, Live demo points to the repository (backlog: real demos).
  const demoHref = project.liveDemoUrl || project.demoUrl || project.githubUrl;
  const note = project.caseNote;

  return (
    <article
      id={`project-${project.id}`}
      className={`project-folio project-folio--${project.sketch}${index === 0 ? " project-folio--featured" : ""}`}
      aria-labelledby={`project-title-${project.id}`}
      tabIndex={-1}
    >
      <PushPin color={pinColor} className="project-card__pin project-folio__pin" />
      <TiltCard className="project-folio__paper" surfaceClassName="project-folio__surface" baseRotate={index % 2 === 0 ? "0.3deg" : "-0.25deg"} pinned>
      <span className="project-folio__sheet" aria-hidden="true" />
      <header className="project-folio__header">
        <p className="project-folio__category">
          <span className="project-folio__number">{String(index + 1).padStart(2, "0")}</span>
          {project.category}
        </p>
        <h3 id={`project-title-${project.id}`}>{project.title}</h3>
      </header>

      <ProjectDiagram sketch={project.sketch} />

      <div className="project-folio__body">
        <p className="project-folio__description">{highlightPhrases(project.description, project.descriptionHighlights)}</p>
        <ul className="project-folio__technologies" aria-label="Technologies">
          {project.tags.map((tag) => <li key={tag}>{tag}</li>)}
        </ul>
        <details className="project-case-note">
          <summary>Case note <span className="project-case-note__mark" aria-hidden="true" /></summary>
          <div className="project-case-note__body">
            <strong>{note.title}</strong>
            <p>{note.body}</p>
          </div>
        </details>
      </div>

      <footer className="project-folio__actions">
        {project.githubUrl ? (
          <a href={project.githubUrl} target="_blank" rel="noreferrer">
            {project.ctaLabel} <span aria-hidden="true">→</span>
          </a>
        ) : (
          <span className="project-folio__no-source">{project.ctaLabel}</span>
        )}
        {demoHref ? (
          <a href={demoHref} target="_blank" rel="noreferrer">
            {project.liveDemoLabel || "Live demo"} <span aria-hidden="true">→</span>
          </a>
        ) : null}
      </footer>
      </TiltCard>
    </article>
  );
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Wrap each phrase in a pencil-underline mark; longest first, so a phrase inside another never splits it.
// split() with one capture group puts the matches at the odd indexes.
function highlightPhrases(text: string, phrases: readonly string[] = []) {
  if (phrases.length === 0) return text;
  const pattern = new RegExp(`(${[...phrases].sort((a, b) => b.length - a.length).map(escapeRegExp).join("|")})`);
  return text.split(pattern).map((part, index) => (index % 2 === 1 ? <span className="project-description-mark" key={index}>{part}</span> : part));
}
