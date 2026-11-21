"use client";

import Image from "next/image";
import type { MouseEvent } from "react";
import type { NavItem } from "@/data";

type NotebookRailProps = {
  items: NavItem[];
  activeTarget: string;
};

export function NotebookRail({ items, activeTarget }: NotebookRailProps) {
  const handleTabClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !href.startsWith("#")) return;

    const target = document.getElementById(href.slice(1));
    if (!target) return;

    if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
    target.focus({ preventScroll: true });
  };

  return (
    <aside className="notebook-rail" aria-label="Section navigation">
      <div className="spiral" aria-hidden="true" />
      <a className="logo-mark" href="#home" aria-label="NA. Back to top" onClick={(event) => handleTabClick(event, "#home")}>
        NA<span>.</span>
      </a>
      <nav className="tab-nav" aria-label="Portfolio chapters">
        {items.map((item) => (
          <a
            key={item.id}
            className={`tab ${item.accentClass} ${activeTarget === item.id ? "active" : ""}`}
            href={item.href}
            aria-current={activeTarget === item.id ? "location" : undefined}
            onClick={(event) => handleTabClick(event, item.href)}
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
