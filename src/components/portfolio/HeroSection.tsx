"use client";

import { useEffect, useRef, useState } from "react";
import { useAnimate } from "motion/react";
import Image from "next/image";
import { assets, type SiteConfig } from "@/data";
import { MotionReveal } from "./MotionReveal";
import { PushPin } from "./PushPin";
import { SketchButton } from "./SketchButton";
import { TiltCard } from "./TiltCard";
import { focusSectionLink } from "./focusSectionLink";
import { HeroEyes } from "./HeroEyes";
import { subscribeMotionPreference } from "./motionPreference";
import { shouldReduceMotion } from "./usePrefersReducedMotion";

type HeroSectionProps = {
  site: SiteConfig;
};

function useHeroSettling() {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const [phase, setPhase] = useState("static");
  const played = useRef(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stage = scope.current;
    if (!stage) return;
    const snapToRest = () => {
      for (const element of stage.querySelectorAll<HTMLElement>(".hero-settle")) element.style.transform = "none";
    };
    const rect = stage.getBoundingClientRect();
    if (played.current || shouldReduceMotion() || document.hidden || rect.bottom <= 0 || rect.top >= window.innerHeight) {
      played.current = true;
      snapToRest();
      setPhase("settled");
      return;
    }
    let mounted = true;
    let controls: ReturnType<typeof animate> | undefined;
    const frame = requestAnimationFrame(() => {
      played.current = true;
      setPhase("playing");
      // Use the live preference checked above rather than the conservative server snapshot.
      controls = animate([
        [".hero-settle--portrait", { y: [12, 0], rotate: [-0.65, 0] }, { duration: 0.72, ease: [0.22, 1, 0.36, 1] }],
        [".hero-settle--code", { x: [-4, 0], y: [8, 0] }, { at: 0.12, duration: 0.56, ease: [0.22, 1, 0.36, 1] }],
        [".hero-settle--plan", { y: [-5, 0], rotate: [1.5, 0] }, { at: 0.24, duration: 0.65, ease: [0.22, 1, 0.36, 1] }],
      ], { reduceMotion: false });
      void controls.then(() => { if (mounted) setPhase("settled"); });
    });
    const settle = () => {
      cancelAnimationFrame(frame);
      played.current = true;
      controls?.stop();
      snapToRest();
      if (mounted) setPhase("settled");
    };
    const onPreference = () => { if (shouldReduceMotion()) settle(); };
    const onVisibility = () => { if (document.hidden) settle(); };
    preference.addEventListener("change", onPreference);
    const unsubscribeChoice = subscribeMotionPreference(onPreference);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      mounted = false;
      cancelAnimationFrame(frame);
      controls?.stop();
      snapToRest();
      preference.removeEventListener("change", onPreference);
      unsubscribeChoice();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [animate, scope]);

  return { scope, phase };
}

export function HeroSection({ site }: HeroSectionProps) {
  const settling = useHeroSettling();

  return (
    <section id="home" className="scene hero" aria-labelledby="hero-title">
      <MotionReveal className="hero-copy">
        <p className="hero-edition folio-kicker">A working notebook / by</p>
        <p className="hero-kicker">Hi, I’m</p>
        <div className="hero-name-wrap">
          <h1 id="hero-title" className="hero-name">
            {site.displayName}
          </h1>
        </div>
        <p className="hero-role">
          Software Engineer.
          <br />
          <span className="role-underlined">Data. Backend.</span> <span className="accent">AI infrastructure.</span>
        </p>
        <p className="hero-description">I build the systems people rely on without seeing them: data pipelines, backend services, and the infrastructure around AI. A little curiosity. A lot of care.</p>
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
        <a className="hero-page-turn" href="#about" onClick={focusSectionLink}>
          <span aria-hidden="true">↓</span> There’s a story behind the code
        </a>
      </MotionReveal>

      <MotionReveal className="hero-stage" delay={0.08}>
        <div className="hero-stage-card" ref={settling.scope} data-hero-motion={settling.phase}>
          <div className="hero-portrait-paper">
            <p className="hero-portrait-label">
              <span>FIELD NOTES</span><span>No. 01 / the maker</span>
            </p>
            <div className="hero-settle hero-settle--portrait">
              <TiltCard className="hero-portrait-motion" surfaceClassName="hero-portrait-window" baseRotate="0deg">
              <Image
                className="hero-avatar"
                src="/assets/avatars/working-at-desk-cutout.webp"
                alt="Hand-drawn avatar working at a laptop"
                width={1300}
                height={1210}
                loading="eager"
                fetchPriority="high"
                sizes="(min-width: 1220px) 560px, (min-width: 901px) 46vw, (min-width: 600px) 560px, calc(100vw - 32px)"
              />
              <HeroEyes />
              </TiltCard>
            </div>
            <p className="hero-portrait-caption">Somewhere between a first sketch<br />and something that works.</p>
          </div>
          <div className="hero-desk-notes">
            <div className="hero-settle hero-settle--code">
              <TiltCard className="hero-code-card" surfaceClassName="code-note floating-note" baseRotate="2deg">
              <span className="code-note-label">A small operating principle</span>
              <pre>{`while (curious) {
  sketch();
  build();
  makeItBetter();
}`}</pre>
              <span>// repeat with care</span>
              </TiltCard>
            </div>
            <div className="hero-note-anchor hero-settle hero-settle--plan">
              <PushPin color="green" className="plan-note__pin" />
              <TiltCard className="hero-plan-card" surfaceClassName="certifications-card plan-note" baseRotate="-5deg" pinned>
              <article className="certifications-card__content plan-note__content" aria-labelledby="today-plan-title">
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
              </article>
              </TiltCard>
            </div>
          </div>
          <Image className="doodle doodle-spark" src={assets.doodles.sparkle} alt="" width={82} height={82} aria-hidden="true" />
        </div>
      </MotionReveal>
    </section>
  );
}
