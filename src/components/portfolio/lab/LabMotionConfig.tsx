"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { usePrefersReducedMotion } from "../usePrefersReducedMotion";

/** Same site-wide Motion setup as PortfolioShell, for review pages without the shell. */
export function LabMotionConfig({ children }: { children: ReactNode }) {
  const reduceMotion = usePrefersReducedMotion();
  return <MotionConfig reducedMotion={reduceMotion ? "always" : "never"}>{children}</MotionConfig>;
}
