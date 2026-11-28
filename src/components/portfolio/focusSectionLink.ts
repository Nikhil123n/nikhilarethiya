import type { MouseEvent } from "react";

export function focusSectionLink(event: MouseEvent<HTMLAnchorElement>) {
  const href = event.currentTarget.getAttribute("href");
  if (
    event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
    event.shiftKey || event.altKey || event.currentTarget.target === "_blank" || !href?.startsWith("#")
  ) return;

  const target = document.getElementById(href.slice(1));
  if (!target) return;
  if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
  target.focus({ preventScroll: true });
}
