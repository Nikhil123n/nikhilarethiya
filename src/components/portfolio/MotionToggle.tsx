"use client";

import { useEffect, useState } from "react";
import { setMotionPreference } from "./motionPreference";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

/** One switch for every animation on the page, including the Experience scroll story. */
export function MotionToggle() {
  const reduced = usePrefersReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null; // The server cannot know the visitor's setting.

  return (
    <button
      className="motion-toggle"
      type="button"
      aria-pressed={reduced}
      aria-label={`Motion: ${reduced ? "Reduced" : "Full"}. Activate to ${reduced ? "play animations" : "reduce motion"}.`}
      onClick={() => setMotionPreference(reduced ? "full" : "reduce")}
    >
      <svg viewBox="0 0 24 12" aria-hidden="true" focusable="false">
        <path d={reduced ? "M2 6h20" : "M2 7c2.5-6 5 5 7.5 0s5 5 7.5 0 3.5-3 5-2"} />
      </svg>
      Motion: {reduced ? "Reduced" : "Full"}
    </button>
  );
}
