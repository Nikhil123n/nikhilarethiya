"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useMotionValue, useTransform } from "motion/react";
import { assets } from "@/data/assets";
import { MotionReveal } from "./MotionReveal";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

const stats = [
  { icon: assets.doodles.briefcase, end: 2, suffix: "+", value: "2+", label: "Years of\nExperience" },
  { icon: assets.doodles.rocket, end: 10, suffix: "+", value: "10+", label: "Projects\nShipped" },
  { icon: assets.doodles.code, end: 5, suffix: "+", value: "5+", label: "Technologies\nMastered" },
  { icon: assets.doodles.puzzle, end: 1000, suffix: "+", value: "1000+", label: "Problems\nSolved" },
  { icon: assets.doodles.clock, end: 24, suffix: "/7", value: "24/7", label: "Always\nLearning" },
] as const;

const COUNT_DURATION = 1.4;
const STAT_STAGGER = 0.1;

type AnimatedStatValueProps = {
  end: number;
  suffix: string;
  start: boolean;
  hydrated: boolean;
  reduceMotion: boolean;
  delay: number;
  onComplete: () => void;
};

function AnimatedStatValue({ end, suffix, start, hydrated, reduceMotion, delay, onComplete }: AnimatedStatValueProps) {
  const value = useMotionValue(end);
  const displayedValue = useTransform(value, (latest) => `${Math.round(latest)}${suffix}`);
  const hasStarted = useRef(false);
  const hasCompleted = useRef(false);

  useEffect(() => {
    if (!hydrated) return;
    const finish = () => {
      value.set(end);
      if (hasCompleted.current) return;
      hasCompleted.current = true;
      onComplete();
    };
    if (reduceMotion) {
      hasStarted.current = true;
      finish();
      return;
    }
    if (!start || hasStarted.current) return;
    hasStarted.current = true;
    value.set(0);
    const controls = animate(value, end, {
      delay,
      duration: COUNT_DURATION,
      ease: [0.16, 1, 0.3, 1],
      onComplete: finish,
    });
    return () => {
      controls.stop();
      finish();
    };
  }, [delay, end, hydrated, onComplete, reduceMotion, start, value]);

  return <motion.span aria-hidden="true">{displayedValue}</motion.span>;
}

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const statsAreInView = useInView(statsRef, { once: false, amount: 0.2, margin: "0px 0px -10% 0px" });
  const [hasHydrated, setHasHydrated] = useState(false);
  const [completedStats, setCompletedStats] = useState(0);
  const processHasEntered = useInView(sectionRef, { once: true, amount: 0.16 });
  const countState = !hasHydrated || prefersReducedMotion || completedStats === stats.length ? "complete" : statsAreInView ? "counting" : "idle";
  const handleStatComplete = useCallback(() => {
    setCompletedStats((completed) => completed + 1);
  }, []);

  useEffect(() => setHasHydrated(true), []);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="scene section about-section"
      aria-labelledby="about-title"
      data-count-state={countState}
      data-count-cycle="0"
    >
      <MotionReveal className="about-spread" rotate={false}>
        <div className="about-narrative">
          <p className="folio-kicker">01 / Behind the work</p>
          <h2 id="about-title" className="folio-title">Curiosity, with<br /><span>follow-through.</span></h2>
          <p className="about-lead">I like the part where a messy idea starts to make sense.</p>
          <p>My work moves between backend systems, applied AI, and the interfaces that make them useful. I care about clear structure, thoughtful details, and software that holds up beyond the demo.</p>
          <p>For me, building is a loop: understand the problem, make something tangible, then keep asking what could be better.</p>
          <p className="about-margin-note">Think it through. Make it real.</p>
        </div>
        <div className="about-process" aria-labelledby="process-title">
          <p className="about-process-caption">Notes from the workbench</p>
          <h3 id="process-title">How an idea becomes useful</h3>
          <ol>
            {[
              { title: "Find the real question.", detail: "Listen, sketch, and make the complicated parts clear.", icon: assets.doodles.puzzle },
              { title: "Build with intention.", detail: "Connect the right pieces. Keep the structure understandable.", icon: assets.doodles.code },
              { title: "Test. Learn. Refine.", detail: "Follow the evidence until the details work together.", icon: assets.doodles.rocket },
            ].map((step, index) => (
              <li key={step.title}>
                <span className="process-number" aria-hidden="true">0{index + 1}
                  <svg viewBox="0 0 40 40" fill="none"><motion.path d="M33 9C20-3 3 8 5 25C7 40 34 36 35 20C36 9 23 3 13 7" pathLength={1} initial={false} animate={{ pathLength: prefersReducedMotion || processHasEntered ? 1 : 0 }} transition={{ duration: prefersReducedMotion ? 0 : 0.4, delay: prefersReducedMotion ? 0 : index * 0.27 }} /></svg>
                </span>
                <div><h4>{step.title}</h4><p>{step.detail}</p></div>
                <Image src={step.icon} alt="" width={42} height={42} />
              </li>
            ))}
          </ol>
          <span className="about-process-return" aria-hidden="true">
            <svg viewBox="0 0 46 30" fill="none"><motion.path d="M41 6C41 27 9 32 7 11M7 11L2 18M7 11L15 15" pathLength={1} initial={false} animate={{ pathLength: prefersReducedMotion || processHasEntered ? 1 : 0 }} transition={{ duration: prefersReducedMotion ? 0 : 0.45, delay: prefersReducedMotion ? 0 : 0.9 }} /></svg>
            always room for another iteration
          </span>
        </div>
      </MotionReveal>
      <p className="about-stats-caption">A few things collected along the way</p>
      <div ref={statsRef}>
        <MotionReveal className="stats-grid reveal-grid" rotate={false}>
          {stats.map((stat, index) => (
            <article className="stat-card" key={stat.value}>
              <div className="stat-card__content">
                <Image src={stat.icon} alt="" width={52} height={52} aria-hidden="true" />
                <strong aria-hidden="true">
                  <AnimatedStatValue
                    end={stat.end}
                    suffix={stat.suffix}
                    start={statsAreInView}
                    hydrated={hasHydrated}
                    reduceMotion={prefersReducedMotion}
                    delay={index * STAT_STAGGER}
                    onComplete={handleStatComplete}
                  />
                </strong>
                <span className="sr-only">{stat.value}</span>
                <span>
                  {stat.label.split("\n").map((line) => (
                    <span key={line}>
                      {line}
                      <br />
                    </span>
                  ))}
                </span>
              </div>
            </article>
          ))}
        </MotionReveal>
      </div>
    </section>
  );
}
