"use client";

import { useEffect, useId, useRef } from "react";
import { animate, motion, useMotionValue, useSpring } from "motion/react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

/*
 * Living eyes for the hero portrait. An SVG in the illustration's own 1300x1210 space
 * paints sclera over just the painted iris disc and lays the real iris (cut from the same
 * art) on top, inside a soft mask of the eye opening. The painted whites, lashes and
 * corners stay untouched; at rest the overlay matches the drawing, so server markup,
 * no-JS and reduced motion all show the original.
 */

const EYES = [
  {
    opening: "M531 242Q552 212 574 246Q554 260 531 242Z",
    lash: "M531 242Q554 260 574 246",
    iris: { href: "/assets/avatars/eyes/iris-left.webp", x: 543, y: 226, cx: 556, cy: 239.5, r: 12.6 },
    sclera: "#f2e1cc",
  },
  {
    opening: "M619 246Q635 226 652 246Q638 271 619 246Z",
    lash: "M619 246Q638 271 652 246",
    iris: { href: "/assets/avatars/eyes/iris-right.webp", x: 620, y: 235, cx: 633.5, cy: 248, r: 12.4 },
    sclera: "#efdcc4",
  },
] as const;
const IRIS_SIZE = 26;
const GAZE_CENTER = { x: 595, y: 244 }; // midpoint between the eyes, image px
const REACH = { x: 4, y: 2.5 }; // how far an iris can travel inside the opening, image px
const gazeSpring = { stiffness: 260, damping: 24, mass: 0.6 };
const between = (min: number, max: number) => min + Math.random() * (max - min);
const clamp = (value: number) => Math.max(-1, Math.min(1, value));

// Idle blinking and glancing rest this long after the visitor last moved the pointer or scrolled,
// so nothing moves on its own for more than 5 seconds (WCAG 2.2.2) without a Motion switch.
const IDLE_SETTLE_MS = 5000;

export function HeroEyes({ settleAfterIdle = false }: { settleAfterIdle?: boolean } = {}) {
  const id = useId().replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement>(null);
  const reduceMotion = usePrefersReducedMotion();
  const gazeX = useSpring(0, gazeSpring);
  const gazeY = useSpring(0, gazeSpring);
  const lid = useMotionValue(0);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || reduceMotion) {
      gazeX.jump(0);
      gazeY.jump(0);
      lid.jump(0);
      return;
    }

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    let inView = false;
    let lastPointer = 0;
    let lastScrollY = window.scrollY;
    let blinkTimer = 0;
    let idleTimer = 0;
    let scrollTimer = 0;
    let lastActivity = performance.now();
    let resting = false;
    const settled = () => settleAfterIdle && performance.now() - lastActivity > IDLE_SETTLE_MS;
    const rest = () => {
      window.clearTimeout(blinkTimer);
      window.clearTimeout(idleTimer);
      blinkTimer = idleTimer = 0;
      resting = true;
      look(0, 0);
    };

    const look = (x: number, y: number) => {
      gazeX.set(clamp(x) * REACH.x);
      gazeY.set(clamp(y) * REACH.y);
    };

    const blink = () => {
      if (settled()) return rest();
      const twice = Math.random() < 0.15;
      void animate(lid, twice ? [0, 1, 0, 1, 0] : [0, 1, 0], { duration: twice ? 0.38 : 0.17, ease: "easeInOut" });
      blinkTimer = window.setTimeout(blink, between(2800, 6500));
    };

    // Without a pointer to follow he glances around: mostly at you, sometimes at the laptop.
    const wander = () => {
      if (settled()) return rest();
      if (performance.now() - lastPointer > 3500) {
        const glanceAtLaptop = Math.random() < 0.35;
        look(glanceAtLaptop ? between(0.5, 0.9) : between(-0.35, 0.35), glanceAtLaptop ? between(0.6, 1) : between(-0.3, 0.3));
      }
      idleTimer = window.setTimeout(wander, between(1800, 3600));
    };

    // Any pointer move or scroll wakes the idle blinking and glancing again.
    const wake = () => {
      lastActivity = performance.now();
      if (!resting || !inView || document.hidden) return;
      resting = false;
      blinkTimer = window.setTimeout(blink, between(1200, 2600));
      idleTimer = window.setTimeout(wander, 1600);
    };

    const onPointerMove = (event: PointerEvent) => {
      wake();
      if (event.pointerType !== "mouse" || !finePointer.matches) return;
      lastPointer = performance.now();
      const rect = svg.getBoundingClientRect();
      const eyeX = rect.left + (GAZE_CENTER.x / 1300) * rect.width;
      const eyeY = rect.top + (GAZE_CENTER.y / 1210) * rect.height;
      look((event.clientX - eyeX) / (rect.width * 0.9), (event.clientY - eyeY) / (rect.height * 0.9));
    };

    // Scrolling down pulls his eyes toward the page; the next idle glance releases them.
    const onScroll = () => {
      wake();
      const direction = Math.sign(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      if (!direction || performance.now() - lastPointer < 1200) return;
      look(gazeX.get() / REACH.x, direction);
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => look(0, 0), 700);
    };

    const start = () => {
      if (blinkTimer) return;
      lastActivity = performance.now();
      resting = false;
      blinkTimer = window.setTimeout(blink, between(1200, 2600));
      idleTimer = window.setTimeout(wander, 1600);
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
    };
    const stop = () => {
      window.clearTimeout(blinkTimer);
      window.clearTimeout(idleTimer);
      window.clearTimeout(scrollTimer);
      blinkTimer = idleTimer = scrollTimer = 0;
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      look(0, 0);
      lid.set(0);
    };
    const sync = () => (inView && !document.hidden ? start() : stop());

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(svg);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      stop();
    };
  }, [gazeX, gazeY, lid, reduceMotion, settleAfterIdle]);

  return (
    <svg ref={svgRef} className="hero-eyes" viewBox="0 0 1300 1210" aria-hidden="true" focusable="false">
      <defs>
        <filter id={`${id}-soft`} x="-10%" y="-20%" width="120%" height="140%">
          <feGaussianBlur stdDeviation="0.7" />
        </filter>
        <linearGradient id={`${id}-skin`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6a866" />
          <stop offset="1" stopColor="#cf8f53" />
        </linearGradient>
        {EYES.map((eye, index) => (
          <mask id={`${id}-eye-${index}`} key={eye.opening} maskUnits="userSpaceOnUse">
            <path d={eye.opening} fill="#fff" filter={`url(#${id}-soft)`} />
          </mask>
        ))}
      </defs>
      {EYES.map((eye, index) => (
        <g mask={`url(#${id}-eye-${index})`} key={eye.opening}>
          <circle cx={eye.iris.cx} cy={eye.iris.cy} r={eye.iris.r} fill={eye.sclera} />
          <motion.image
            href={eye.iris.href}
            x={eye.iris.x}
            y={eye.iris.y}
            width={IRIS_SIZE}
            height={IRIS_SIZE}
            style={{ x: gazeX, y: gazeY }}
          />
          <motion.g style={{ scaleY: lid, originY: 0 }}>
            <path d={eye.opening} fill={`url(#${id}-skin)`} />
            <path d={eye.lash} fill="none" stroke="#2b1a0e" strokeWidth="2.4" strokeLinecap="round" />
          </motion.g>
        </g>
      ))}
    </svg>
  );
}
