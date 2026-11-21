import { assets, type Certification, type SkillGroup } from "@/data";
import { MotionReveal } from "./MotionReveal";
import { PushPin } from "./PushPin";

type ToolkitSectionProps = {
  skills: SkillGroup[];
  certifications: Certification[];
};

export function ToolkitSection({ skills, certifications }: ToolkitSectionProps) {
  return (
    <section id="toolkit" className="scene toolkit-strip-section toolkit-premium" aria-labelledby="toolkit-title">
      <MotionReveal className="chapter-heading" rotate={false}>
        <p className="folio-kicker">02 / Tools of the trade</p>
        <h2 id="toolkit-title" className="folio-title">My Toolkit</h2>
        <p className="folio-intro">Different problems. A well-used set of tools.</p>
      </MotionReveal>
      <div className="toolkit-spread">
        <MotionReveal className="toolkit-ledger" rotate={false}>
          <div className="toolkit-ledger-caption"><span>From an idea to a working system</span><span aria-hidden="true">↗</span></div>
          <div className="toolkit-ledger-grid">
            {skills.map((group, index) => (
              <div className="toolkit-family" key={group.title}>
                <h3><span aria-hidden="true">0{index + 1}</span>{group.title}</h3>
                <ul className="toolkit-tools" aria-label={group.title}>
                  {group.iconIds.map((icon) => (
                    <li className="toolkit-tool" key={icon.symbol}>
                      <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
                        <use href={`${assets.sprites.toolkit}#${icon.symbol}`} />
                      </svg>
                      <span>{icon.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="toolkit-ledger-footer">The right tool is the one that helps the idea hold up in practice.</p>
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
