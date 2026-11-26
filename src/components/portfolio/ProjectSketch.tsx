"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useAnimate } from "motion/react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

export type SketchStep = {
  label: string;
  path: string;
  points: readonly (readonly [number, number])[];
  focus: readonly [number, number, number];
};

type ProjectSketchProps = {
  children: ReactNode;
  sketch: string;
  title: string;
  caption: string;
  steps: readonly SketchStep[];
};

export function ProjectSketch({ children, sketch, title, caption, steps }: ProjectSketchProps) {
  const [scope, animate] = useAnimate<HTMLElement>();
  const [ready, setReady] = useState(false);
  const [playback, setPlayback] = useState<"idle" | "running" | "complete">("idle");
  const [step, setStep] = useState(-1);
  const [showSteps, setShowSteps] = useState(false);
  const [animationFailed, setAnimationFailed] = useState(false);
  const generation = useRef(0);
  const animations = useRef<ReturnType<typeof animate>[]>([]);
  const reduceMotion = usePrefersReducedMotion();

  const clearIllustration = useCallback(() => {
    if (!scope.current) return;
    // Use Motion for resets too: a pending render can overwrite direct DOM changes.
    animate(".project-sketch__token, .project-sketch__focus, .project-sketch__route", { opacity: 0 }, { duration: 0 });
    animate(".project-sketch__route", { strokeDashoffset: 1 }, { duration: 0 });
  }, [animate, scope]);

  const stop = useCallback(() => {
    if (animations.current.length === 0) return;
    generation.current += 1;
    animations.current.forEach((animation) => animation.stop());
    animations.current = [];
    clearIllustration();
    setPlayback("complete");
    setStep(-1);
  }, [clearIllustration]);

  useEffect(() => {
    setReady(true);
    const figure = scope.current;
    if (!figure) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stop();
    });
    const onVisibility = () => { if (document.hidden) stop(); };
    observer.observe(figure);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      generation.current += 1;
      animations.current.forEach((animation) => animation.stop());
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [scope, stop]);

  useEffect(() => {
    if (reduceMotion && animations.current.length > 0) {
      stop();
      setShowSteps(true);
    }
    if (!reduceMotion) setShowSteps(false);
  }, [reduceMotion, stop]);

  async function play() {
    if (playback === "running") { stop(); return; }
    if (reduceMotion || animationFailed) {
      setShowSteps((visible) => !visible);
      return;
    }
    const current = ++generation.current;
    setPlayback("running");
    setShowSteps(true);
    try {
      clearIllustration();
      for (const [index, phase] of steps.entries()) {
        if (generation.current !== current || !scope.current) return;
        setStep(index);
        const duration = 1.15;
        animations.current = [];
        animations.current = [animate(`[data-sketch-route="${index}"]`, { opacity: [0, 0.85], strokeDashoffset: [1, 0] }, { duration, ease: "easeInOut" })];
        animations.current = [...animations.current, animate(`[data-sketch-focus="${index}"]`, { opacity: [0, 0.2, 0.12] }, { duration, ease: "easeOut" })];
        animations.current = [...animations.current, animate(".project-sketch__token", {
          transform: phase.points.map(([x, y]) => `translate(${x}px, ${y}px)`),
          opacity: [0, 1, 1, 0],
        }, { duration, ease: "easeInOut" })];
        await Promise.all(animations.current);
      }
      if (generation.current !== current) return;
      animations.current = [];
      clearIllustration();
      setStep(-1);
      setPlayback("complete");
    } catch (error) {
      if (generation.current !== current) return;
      generation.current += 1;
      animations.current.forEach((animation) => animation.stop());
      animations.current = [];
      setAnimationFailed(true);
      setShowSteps(true);
      setStep(-1);
      setPlayback("complete");
      console.error(`Project sketch could not play: ${sketch}`, error);
    }
  }

  const staticMode = reduceMotion || animationFailed;
  const action = staticMode ? showSteps ? "Hide steps" : "Show steps" : playback === "running" ? "Stop sketch" : playback === "complete" ? "Replay sketch" : "Run sketch";

  return (
    <figure ref={scope} className={`project-diagram project-diagram--${sketch}`} data-sketch-playback={playback} data-sketch-static={staticMode}>
      <span className="project-diagram__label">Illustrative system sketch</span>
      {children}
      <figcaption>{caption}</figcaption>
      {ready ? (
        <div className="project-sketch__controls">
          <button type="button" onClick={() => { void play(); }} aria-label={`${action}: ${title}`} aria-expanded={staticMode ? showSteps : undefined} aria-controls={staticMode ? `sketch-steps-${sketch}` : undefined}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              {staticMode ? <path d="M3 4h3v3H3Zm5 0h9v2H8ZM3 9h3v3H3Zm5 0h9v2H8ZM3 14h3v3H3Zm5 0h9v2H8Z" /> : playback === "running" ? <path d="M5 5h10v10H5Z" /> : <path d="m6 4 10 6-10 6Z" />}
            </svg>
            {action}
          </button>
          <p className="project-sketch__status" data-step={step >= 0 ? step + 1 : undefined}>
            {animationFailed ? "The animation couldn't play. The steps are still available." : staticMode ? "Follow the steps at your own pace." : step >= 0 ? steps[step].label : playback === "complete" ? "The whole picture, ready to explore." : "Follow the idea through the system."}
          </p>
        </div>
      ) : null}
      <ol className="project-sketch__steps" id={`sketch-steps-${sketch}`} hidden={!showSteps}>
        {steps.map((phase) => <li key={phase.label}>{phase.label}</li>)}
      </ol>
    </figure>
  );
}
