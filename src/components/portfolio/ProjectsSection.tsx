import type { Project, SiteConfig } from "@/data";
import { MotionReveal } from "./MotionReveal";
import { ProjectCard } from "./ProjectCard";
import type { PushPinColor } from "./PushPin";

type ProjectsSectionProps = {
  projects: Project[];
  site: SiteConfig;
  lab?: boolean;
};

const pinColors: readonly PushPinColor[] = ["blue", "green", "purple"];

export function ProjectsSection({ projects, site, lab = false }: ProjectsSectionProps) {
  return (
    <section id="projects" className="scene section projects-section projects-premium" aria-labelledby="projects-title">
      <div className="project-notebook">
        <MotionReveal className="project-heading" rotate={false}>
          <div>
            <p className="folio-kicker project-heading__kicker">03 / Selected work</p>
            <h2 id="projects-title" className="folio-title">Ideas, made useful.</h2>
          </div>
          <p className="folio-intro project-heading__intro">
            Five projects, each about making a complex system easier to understand and depend on.
          </p>
        </MotionReveal>

        <nav className="project-index" aria-label="Project index">
          {projects.map((project, index) => (
            <a href={`#project-${project.id}`} key={project.id}>
              <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              {project.category}
            </a>
          ))}
        </nav>

        <div className="project-folios" data-project-grid>
          {projects.map((project, index) => (
            <MotionReveal className={`project-folio-wrap${index === 0 ? " project-folio-wrap--featured" : ""}`} rotate={false} key={project.id}>
              <ProjectCard project={project} index={index} pinColor={pinColors[index % pinColors.length]} />
            </MotionReveal>
          ))}
        </div>

        {lab ? (
          // Lab proposal: the deployed site's centred "View all projects" and its two paper notes.
          <div className="project-notebook__footer project-notebook__footer--notes">
            <a className="project-more-link" href={site.githubUrl} target="_blank" rel="noreferrer">
              View all projects <span aria-hidden="true">→</span>
            </a>
            <div className="project-footer-notes">
              <p className="project-footer-note project-footer-note--yellow">
                <span>Engineer by profession,<br />creator by passion.</span>
                <span className="project-footer-note__icon project-footer-note__icon--camera" aria-hidden="true" />
              </p>
              <a className="project-footer-note project-footer-note--blue" href="#contact">
                <span>Let&apos;s build something awesome!</span>
                <span className="project-footer-note__icon project-footer-note__icon--sparkle" aria-hidden="true" />
              </a>
            </div>
          </div>
        ) : (
          <div className="project-notebook__footer">
            <a href={site.githubUrl} target="_blank" rel="noreferrer">
              More from my GitHub <span aria-hidden="true">↗</span>
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
