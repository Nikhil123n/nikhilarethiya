"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";
import { focusSectionLink } from "./focusSectionLink";

type SketchButtonProps = {
  href: string;
  children: ReactNode;
  variant?: "primary" | "ghost" | "line";
  className?: string;
};

export function SketchButton({ href, children, variant = "primary", className = "" }: SketchButtonProps) {
  const reduceMotion = usePrefersReducedMotion();
  const rest = { y: 0, rotate: -0.7, scale: 1 };
  const surfaces = {
    rest,
    hover: reduceMotion ? rest : { y: -2.5, rotate: variant === "primary" ? -1.2 : 0.35, scale: 1 },
    press: reduceMotion ? rest : { y: 0.5, rotate: 0, scale: 0.96 },
  };
  const transition = { type: "spring" as const, stiffness: 430, damping: 30, mass: 0.65 };

  return (
    <motion.a
      className={`btn btn-${variant} sketch-button ${className}`}
      href={href}
      onClick={focusSectionLink}
      initial={false}
      animate="rest"
      whileHover="hover"
      whileTap="press"
    >
      <motion.span className="sketch-button__surface" data-button-surface aria-hidden="true" variants={surfaces} transition={transition} />
      <motion.span className="sketch-button__content" variants={surfaces} transition={transition}>
        {variant === "primary" ? <span className="sketch-button__mark" aria-hidden="true" /> : null}
        {children}
      </motion.span>
    </motion.a>
  );
}
