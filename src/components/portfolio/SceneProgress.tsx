"use client";

import { motion, useScroll } from "motion/react";

export function SceneProgress() {
  const { scrollYProgress } = useScroll();
  return (
    <div className="scene-progress" aria-hidden="true">
      <motion.span className="scene-progress-fill" style={{ scaleX: scrollYProgress, originX: 0 }} />
    </div>
  );
}
