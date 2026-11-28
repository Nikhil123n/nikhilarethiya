import Image from "next/image";
import type { NavItem } from "@/data";
import { focusSectionLink } from "./focusSectionLink";

type NotebookRailProps = {
  items: NavItem[];
  activeTarget: string;
};

export function NotebookRail({ items, activeTarget }: NotebookRailProps) {
  return (
    <aside className="notebook-rail" aria-label="Section navigation">
      <div className="spiral" aria-hidden="true" />
      <a className="logo-mark" href="#home" aria-label="NA. Back to top" onClick={focusSectionLink}>
        NA<span>.</span>
      </a>
      <nav className="tab-nav" aria-label="Portfolio chapters">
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
