import type { Project } from "@/data";
import { ProjectDiagram } from "./ProjectDiagram";
import { PushPin, type PushPinColor } from "./PushPin";
import { TiltCard } from "./TiltCard";

type ProjectCardProps = {
  project: Project;
  index: number;
  pinColor?: PushPinColor;
};

const caseNotes: Record<Project["sketch"], { title: string; body: string }> = {
  observability: {
    title: "Own the operating picture.",
    body: "Self-hosted Prometheus and Grafana keep telemetry in the same stack. That also leaves the team responsible for metrics storage, alert rules and dashboards. Runbooks connect those signals to an operator's next step.",
  },
  "case-graph": {
    title: "Make relationships explorable.",
    body: "Cases connect to organizations, AI systems, courts and source documents in Neo4j. A review queue holds lower-confidence extractions for human approval before they become part of the research graph.",
  },
  medical: {
    title: "Keep the source in view.",
    body: "The project brings hybrid retrieval, entity extraction and confidence scoring into one document workflow. This sketch follows the relationship between the source material, retrieved context and an answer.",
  },
  recommendation: {
    title: "Make a large set easier to compare.",
    body: "Julia supports the project's data processing, filtering and visualization of New York City Airbnb listings. The sketch follows that progression from the listing data to a smaller set of options to explore.",
  },
  pipeline: {
    title: "Keep the work visible as it moves.",
    body: "A guided wizard collects the recording and each processing step, from bad channels to sorting and post-processing. A separate SpikeInterface worker, run under Supervisord behind Nginx, does the sorting while the dashboard and job history keep each run visible. The sketch shows that flow without live job data.",
  },
};

export function ProjectCard({ project, index, pinColor = "blue" }: ProjectCardProps) {
  const demoHref = project.liveDemoUrl || project.demoUrl;
  const note = project.caseNote ?? caseNotes[project.sketch];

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

      <ProjectDiagram sketch={project.sketch} title={project.title} />

      <div className="project-folio__body">
        <p className="project-folio__description">{highlightPhrases(project.description, project.descriptionHighlights)}</p>
        <div className="project-folio__evidence">
          <strong>{project.evidence.value}</strong>
          <span>{project.evidence.label}</span>
        </div>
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
            {project.ctaLabel} <span aria-hidden="true">↗</span>
          </a>
        ) : (
          <span className="project-folio__no-source">{project.ctaLabel}</span>
        )}
        {demoHref ? (
          <a href={demoHref} target="_blank" rel="noreferrer">
            {project.liveDemoLabel || "Live demo"} <span aria-hidden="true">↗</span>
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
