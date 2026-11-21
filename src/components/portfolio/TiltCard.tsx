"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

type TiltCardProps = {
  children: ReactNode;
  className?: string;
  baseRotate?: string;
};

export function TiltCard({
  children,
  className,
  baseRotate = "var(--tilt-base-rotate, 0deg)",
}: TiltCardProps) {
  const reduceTiltMotion = usePrefersReducedMotion();

  return (
    <motion.div
      className={className}
      style={{
        rotate: baseRotate,
        transformPerspective: 1100,
        transformStyle: "preserve-3d",
      }}
      animate={{ y: 0, rotateX: 0, rotateY: 0, scale: 1 }}
      whileHover={
        reduceTiltMotion
          ? undefined
          : {
              y: -5,
              rotateX: 0.45,
              rotateY: -0.4,
            }
      }
      whileTap={reduceTiltMotion ? undefined : { y: -2, scale: 0.997 }}
      transition={reduceTiltMotion ? { duration: 0 } : {
        type: "spring",
        stiffness: 145,
        damping: 20,
        mass: 0.88,
        restDelta: 0.001,
      }}
    >
      {children}
    </motion.div>
  );
}
