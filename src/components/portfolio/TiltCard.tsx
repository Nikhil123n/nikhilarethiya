"use client";

import { useCallback, useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { motion, useInView, useSpring, useTransform } from "motion/react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

type TiltCardProps = {
  children: ReactNode;
  className?: string;
  surfaceClassName?: string;
  baseRotate?: string;
  pinned?: boolean;
};

const paperSpring = { stiffness: 280, damping: 28, mass: 0.7, restDelta: 0.001 };

function usePaperMotion(pinned: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.02 });
  const reduceMotion = usePrefersReducedMotion();
  const pitch = useSpring(0, paperSpring);
  const yaw = useSpring(0, paperSpring);
  const roll = useSpring(0, paperSpring);
  const lift = useSpring(0, paperSpring);
  const depth = useSpring(0, paperSpring);
  const scale = useSpring(1, paperSpring);
  const shadowY = useTransform(depth, [0, 1], [0, 5]);

  const reset = useCallback((immediate = false) => {
    for (const value of [pitch, yaw, roll, lift, depth]) {
      if (immediate) value.jump(0);
      else value.set(0);
    }
    if (immediate) scale.jump(1);
    else scale.set(1);
  }, [depth, lift, pitch, roll, scale, yaw]);

  useEffect(() => {
    if (reduceMotion || !inView) reset(true);
    const onVisibilityChange = () => { if (document.hidden) reset(true); };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [inView, reduceMotion, reset]);

  function followPointer(event: PointerEvent<HTMLDivElement>) {
    if (reduceMotion || event.pointerType !== "mouse" || document.hidden) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
    const y = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1));
    pitch.set(-y * (pinned ? 0.7 : 1.4));
    yaw.set(x * (pinned ? 0.7 : 1.8));
    roll.set(pinned ? x * 0.65 : 0);
    lift.set(pinned ? 0 : -3);
    depth.set(1);
  }

  function press(event: PointerEvent<HTMLDivElement>) {
    if (!reduceMotion && (event.target as Element).closest("a, button, summary")) scale.set(0.996);
  }

  return { ref, pitch, yaw, roll, lift, depth, scale, shadowY, followPointer, press, reset };
}

export function TiltCard({ children, className = "", surfaceClassName = "", baseRotate = "var(--tilt-base-rotate, 0deg)", pinned = false }: TiltCardProps) {
  const paper = usePaperMotion(pinned);

  return (
    <div
      ref={paper.ref}
      className={`paper-card ${className}`}
      data-paper-card
      data-paper-pinned={pinned || undefined}
      onPointerEnter={paper.followPointer}
      onPointerMove={paper.followPointer}
      onPointerLeave={() => paper.reset()}
      onPointerCancel={() => paper.reset()}
      onPointerDown={paper.press}
      onPointerUp={() => paper.scale.set(1)}
    >
      <motion.div className="paper-card__shadow" aria-hidden="true" style={{ opacity: paper.depth, y: paper.shadowY, rotate: baseRotate }} />
      <motion.div
        className={`paper-card__surface ${surfaceClassName}`}
        data-paper-surface
        style={{
          rotate: baseRotate, rotateX: paper.pitch, rotateY: paper.yaw, rotateZ: paper.roll,
          y: paper.lift, scale: paper.scale,
          transformOrigin: pinned ? "var(--paper-pivot, 50% 18px)" : "50% 50%",
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
