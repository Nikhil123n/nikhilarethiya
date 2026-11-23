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

    const onAnchorClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      if (
        !link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || link.hasAttribute("download") || (link.target && link.target !== "_self")
      ) return;

      let target: HTMLElement | null;
      try { target = document.getElementById(decodeURIComponent(link.hash.slice(1))); }
      catch { return; } // Leave malformed fragments to native navigation.
      if (!target) return;

      // One scroll owner: native anchor scrolling can fight active wheel inertia.
      event.preventDefault();
      if (window.location.hash !== link.hash) window.history.pushState(window.history.state, "", link.hash);
      if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
      target.focus({ preventScroll: true });
      lenis.scrollTo(target);
    };
    const onHistoryNavigation = () => {
      // Let browser history restore its position without an old animation resuming.
      lenis.stop();
      lenis.start();
    };
    window.addEventListener("click", onAnchorClick);
    window.addEventListener("popstate", onHistoryNavigation);
    return () => {
      window.removeEventListener("click", onAnchorClick);
      window.removeEventListener("popstate", onHistoryNavigation);
      lenis.destroy();
    };
  }, [reduceMotion]);

  return <>{children}</>;
}
