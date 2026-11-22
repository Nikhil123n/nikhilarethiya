"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { NavItem } from "@/data";
import { focusSectionLink } from "./focusSectionLink";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

type NotebookRailProps = {
  items: NavItem[];
  activeTarget: string;
};

export function NotebookRail({ items, activeTarget }: NotebookRailProps) {
  const navRef = useRef<HTMLElement>(null);
  const reduceMotion = usePrefersReducedMotion();

  useEffect(() => {
    const revealCurrentChapter = () => {
      const nav = navRef.current;
      const current = nav?.querySelector<HTMLElement>('[aria-current="location"]');
      if (!nav || !current || !window.matchMedia("(max-width: 900px)").matches) return;
      const rail = nav.getBoundingClientRect();
      const tab = current.getBoundingClientRect();
      if (tab.left >= rail.left && tab.right <= rail.right) return;
      nav.scrollTo({
        left: nav.scrollLeft + tab.left - rail.left - (nav.clientWidth - tab.width) / 2,
        behavior: reduceMotion ? "instant" : "smooth",
      });
    };
    revealCurrentChapter();
    window.addEventListener("resize", revealCurrentChapter);
    return () => window.removeEventListener("resize", revealCurrentChapter);
  }, [activeTarget, reduceMotion]);

  return (
    <aside className="notebook-rail" aria-label="Section navigation">
      <div className="spiral" aria-hidden="true" />
      <a className="logo-mark" href="#home" aria-label="NA. Back to top" onClick={focusSectionLink}>
        NA<span>.</span>
      </a>
      <nav className="tab-nav" aria-label="Portfolio chapters" ref={navRef}>
        {items.map((item) => (
          <a
            key={item.id}
            className={`tab ${item.accentClass} ${activeTarget === item.id ? "active" : ""}`}
            href={item.href}
            aria-current={activeTarget === item.id ? "location" : undefined}
            onClick={focusSectionLink}
          >
            <Image src={item.icon} alt="" width={21} height={21} aria-hidden="true" />
            <span>{item.label}</span>
          </a>
        ))}
      </nav>
      <div className="scroll-note">
        <span>Scroll</span>
        <strong>down</strong>
      </div>
    </aside>
  );
}
