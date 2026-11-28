"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import type { SceneMeta } from "@/data";
import { PushPin } from "./PushPin";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

type ReactiveAvatarProps = {
  scene: SceneMeta;
};

// The finished scene tears off the pin and drops away; the next sheet is already underneath.
const tearOff = {
  rotate: -11,
  x: -16,
  y: 26,
  opacity: 0,
  zIndex: 2,
  transition: { duration: 0.38, ease: [0.4, 0, 0.6, 1] as const },
};

export function ReactiveAvatar({ scene }: ReactiveAvatarProps) {
  const reduceMotion = usePrefersReducedMotion();
  return (
    <motion.div
      className="reactive-avatar"
      aria-hidden="true"
      initial={false}
      animate={{ rotate: reduceMotion ? 0 : activeRotation(scene.id) }}
      transition={{ duration: reduceMotion ? 0 : 0.32, ease: "easeOut" }}
    >
      <PushPin color="red" className="reactive-avatar__pin" />
      <AnimatePresence initial={false} mode="popLayout">
        <motion.div
          key={scene.id}
          className="reactive-avatar__sheet"
          style={{ transformOrigin: "50% 0%" }}
          exit={reduceMotion ? { opacity: 0, transition: { duration: 0 } } : tearOff}
        >
          <Image src={scene.avatar} alt="" width={180} height={180} sizes="80px" />
          <p>{scene.caption}</p>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}

function activeRotation(id: string) {
  const rotations: Record<string, number> = {
    home: 0,
    about: -1,
    toolkit: 1,
    projects: -2,
    experience: 1.5,
    education: -1,
    contact: 2,
  };
  return rotations[id] ?? 0;
}
