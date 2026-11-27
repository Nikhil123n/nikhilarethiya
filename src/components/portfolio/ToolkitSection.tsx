import { assets, type Certification, type Project, type SkillGroup } from "@/data";
import { MotionReveal } from "./MotionReveal";
import { PushPin } from "./PushPin";

type ToolkitSectionProps = {
  skills: SkillGroup[];
  certifications: Certification[];
  projects: Project[];
  lab?: boolean;
};

function ToolFace({ symbol, label }: { symbol: string; label: string }) {
  return <span className="toolkit-tool-face"><svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><use href={`${assets.sprites.toolkit}#${symbol}`} /></svg><span>{label}</span></span>;
}

export function ToolkitSection({ skills, certifications, projects, lab = false }: ToolkitSectionProps) {
  return (
    <section id="toolkit" className="scene toolkit-strip-section toolkit-premium" aria-labelledby="toolkit-title">
      <MotionReveal className="chapter-heading" rotate={false}>
        <p className="folio-kicker">02 / Tools of the trade</p>
        <h2 id="toolkit-title" className="folio-title">My Toolkit</h2>
        <p className="folio-intro">Different problems. A well-used set of tools.</p>
      </MotionReveal>
      <div className="toolkit-spread">
        <MotionReveal className="toolkit-ledger" rotate={false}>
          <div className="toolkit-ledger-caption"><span>From an idea to a working system</span></div>
          <div className="toolkit-ledger-grid">
            {skills.map((group, index) => (
              <div className="toolkit-family" key={group.title}>
                <h3><span aria-hidden="true">0{index + 1}</span>{group.title}</h3>
                <ul className="toolkit-tools" aria-label={group.title}>
                  {group.iconIds.map((icon) => {
                    const examples = projects.filter((project) => project.tags.includes(icon.label));
                    if (lab && examples.length) {
                      // Lab proposal: a native popover note anchored under the tool. It floats, so
                      // nothing reflows; outside click and Escape close it; one is open at a time.
                      const popoverId = `tool-${icon.symbol}`;
                      const anchor = `--${popoverId}`;
                      return <li className="toolkit-tool" data-label={icon.label} key={icon.symbol}>
                        <button type="button" className="toolkit-tool-button" popoverTarget={popoverId} style={{ anchorName: anchor }}>
                          <ToolFace {...icon} /><span className="toolkit-tool-cue" aria-hidden="true">{examples.length}</span><span className="sr-only"> — used in {examples.length} {examples.length === 1 ? "project" : "projects"}</span>
                        </button>
                        <div id={popoverId} popover="auto" className="toolkit-popover" style={{ positionAnchor: anchor }}>
                          <p>{icon.label} in the work</p>
                          <ul>{examples.map((project) => <li key={project.id}><a href={`#project-${project.id}`}>{project.title}</a></li>)}</ul>
                        </div>
                      </li>;
                    }
                    return <li className="toolkit-tool" data-label={icon.label} key={icon.symbol}>
                      {examples.length ? (
                        <details className="toolkit-evidence" data-tool={icon.label}>
                          <summary><ToolFace {...icon} /><span className="toolkit-tool-cue" aria-hidden="true">{examples.length}</span><span className="sr-only"> — used in {examples.length} {examples.length === 1 ? "project" : "projects"}</span></summary>
                          <div className="toolkit-evidence-note">
                            <p>{icon.label} in the work</p>
                            <ul>{examples.map((project) => <li key={project.id}><a href={`#project-${project.id}`}>{project.title}</a></li>)}</ul>
                          </div>
                        </details>
                      ) : <ToolFace {...icon} />}
                    </li>;
                  })}
                </ul>
              </div>
            ))}
          </div>
          <p className="toolkit-ledger-footer">A circled number opens the projects that use that tool.</p>
        </MotionReveal>
        <MotionReveal className="certifications-showcase" delay={0.08} rotate={false}>
          <article className="certifications-card certifications-card--toolkit">
            <PushPin color="purple" className="certifications-card__pin" />
            <div className="certifications-card__content">
              <h3 className="certifications-title">Certifications</h3>
              <ul className="certifications-list" aria-label="Certifications">
                {certifications.map((certification) => (
                  <li className="certification-item" key={certification.title}>
                    <span className="certification-check" aria-hidden="true" />
                    <span className="certification-copy">
                      <span>{certification.title}</span>
                      {certification.provider ? <span className="certification-provider">{certification.provider}</span> : null}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </MotionReveal>
      </div>
    </section>
  );
}
