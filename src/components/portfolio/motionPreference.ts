"use client";

/**
 * Site-wide motion mode. `system` follows the visitor's OS reduce-motion setting; there is no
 * on-page switch. A `?motion=full|reduce` URL value pins a mode for links and tests. The mode is
 * mirrored to `<html data-motion>` for CSS.
 */
export type MotionPreference = "system" | "full" | "reduce";

let current: MotionPreference | null = null;

function isPreference(value: unknown): value is MotionPreference {
  return value === "system" || value === "full" || value === "reduce";
}

export function getMotionPreference(): MotionPreference {
  if (current) return current;
  const params = new URLSearchParams(window.location.search);
  const fromUrl = params.get("motion") ?? params.get("experienceMotion");
  current = isPreference(fromUrl) ? fromUrl : "system";
  document.documentElement.dataset.motion = current;
  return current;
}

/** The mode never changes after load; kept so hooks can subscribe the same way as before. */
export function subscribeMotionPreference(_listener: () => void) {
  return () => {};
}
