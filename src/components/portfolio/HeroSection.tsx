import Image from "next/image";
import { assets, type SiteConfig } from "@/data";
import { MotionReveal } from "./MotionReveal";
import { PushPin } from "./PushPin";
import { SketchButton } from "./SketchButton";
import { TiltCard } from "./TiltCard";

type HeroSectionProps = {
  site: SiteConfig;
};

export function HeroSection({ site }: HeroSectionProps) {
  return (
    <section id="home" className="scene hero" aria-labelledby="hero-title">
      <MotionReveal className="hero-copy">
        <p className="hero-edition folio-kicker">A working notebook / by</p>
        <p className="hero-kicker">Hi, I&apos;m</p>
        <div className="hero-name-wrap">
          <h1 id="hero-title" className="hero-name">
            {site.displayName}
          </h1>
        </div>
        <p className="hero-role">
          Software Engineer.
          <br />
          <span className="role-underlined">Problem Solver.</span> <span className="accent">Builder.</span> Storyteller.
        </p>
        <p className="hero-description">I turn rough ideas into reliable systems and thoughtful digital experiences. A little curiosity. A lot of care.</p>
        <p className="hero-mantra">
          Code is my tool.
          <br />
          Impact is my goal.
        </p>
        <div className="hero-actions">
          <SketchButton href="#projects">View Projects</SketchButton>
          <SketchButton href="#about" variant="ghost">
            Browse Sketchbook
          </SketchButton>
          <SketchButton href="#contact" variant="line">
            Contact Me
          </SketchButton>
        </div>
        <a className="hero-page-turn" href="#about">
          <span aria-hidden="true">↓</span> There&apos;s a story behind the code
        </a>
      </MotionReveal>

      <MotionReveal className="hero-stage" delay={0.08}>
        <TiltCard className="hero-stage-card">
          <div className="hero-portrait-paper">
            <p className="hero-portrait-label">
              <span>FIELD NOTES</span><span>No. 01 / the maker</span>
            </p>
            <div className="hero-portrait-window">
              <Image
                className="hero-avatar"
                src="/assets/avatars/working-at-desk-cutout.webp"
                alt="Hand-drawn avatar working at a laptop"
                width={1300}
                height={1210}
                priority
                sizes="(min-width: 1220px) 560px, (min-width: 901px) 46vw, (min-width: 600px) 560px, calc(100vw - 32px)"
              />
            </div>
            <p className="hero-portrait-caption">Somewhere between a first sketch<br />and something that works.</p>
          </div>
          <div className="hero-desk-notes">
            <div className="code-note floating-note">
              <span className="code-note-label">A small operating principle</span>
              <pre>{`while (curious) {
  sketch();
  build();
  makeItBetter();
}`}</pre>
              <span>// repeat with care</span>
            </div>
            <article className="certifications-card plan-note" aria-labelledby="today-plan-title">
              <PushPin color="green" className="plan-note__pin" />
              <div className="certifications-card__content plan-note__content">
                <h2 id="today-plan-title" className="certifications-title plan-note__title">
                  Worth building.
                </h2>
                <ul className="certifications-list plan-note__list" aria-label="Build focus">
                  {["Clear in purpose", "Careful in detail", "Useful in the real world"].map((item) => (
                    <li className="certification-item plan-note__item" key={item}>
                      <span className="certification-check" aria-hidden="true" />
                      <span className="certification-copy">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </div>
          <Image className="doodle doodle-spark" src={assets.doodles.sparkle} alt="" width={82} height={82} aria-hidden="true" />
        </TiltCard>
      </MotionReveal>
    </section>
  );
}
