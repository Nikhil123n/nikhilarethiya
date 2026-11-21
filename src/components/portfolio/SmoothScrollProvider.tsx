"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

type SmoothScrollProviderProps = {
  children: ReactNode;
};

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const reduceMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reduceMotion) return;
    const lenis = new Lenis({
      autoRaf: true,
      duration: 0.9,
      easing: (time: number) => 1 - Math.pow(1 - time, 3),
      smoothWheel: true,
    });
    lenis.on("scroll", ScrollTrigger.update);
    return () => lenis.destroy();
  }, [reduceMotion]);

  return <>{children}</>;
}
