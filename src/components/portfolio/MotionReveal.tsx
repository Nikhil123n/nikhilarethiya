"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motion, useAnimationControls, type HTMLMotionProps } from "motion/react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

type MotionRevealProps = Omit<HTMLMotionProps<"div">, "children" | "ref" | "animate" | "initial" | "whileInView" | "viewport" | "transition"> & {
  children: ReactNode;
  delay?: number;
  rotate?: boolean;
};

export function MotionReveal({ children, className, delay = 0, rotate = true, ...props }: MotionRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const controls = useAnimationControls();
  const reduceMotion = usePrefersReducedMotion();

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const visible = { opacity: 1, y: 0, rotate: 0 };

    // Only arm offscreen entrances: the server-rendered page is always readable.
    if (reduceMotion || element.getBoundingClientRect().top < window.innerHeight) {
      controls.set(visible);
      return;
    }

    controls.set({ opacity: 0, y: 18, rotate: rotate ? -0.6 : 0 });
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      void controls.start({
        ...visible,
        transition: { duration: 0.48, ease: [0.2, 0.7, 0.2, 1], delay },
      });
      observer.disconnect();
    }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
    const revealOnFocus = () => {
      controls.set(visible);
      observer.disconnect();
    };
    observer.observe(element);
    element.addEventListener("focusin", revealOnFocus);
    return () => {
      observer.disconnect();
      element.removeEventListener("focusin", revealOnFocus);
      controls.stop();
    };
  }, [controls, delay, reduceMotion, rotate]);

  return (
    <motion.div
      {...props}
      ref={ref}
      className={className}
      initial={false}
      animate={controls}
    >
      {children}
    </motion.div>
  );
}
