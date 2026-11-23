"use client";

/**
 * Site-wide motion choice. `system` follows the OS setting; `full` and `reduce`
 * override it. A `?motion=` URL value wins over the stored choice so links and tests
 * can pin a mode. The choice is mirrored to `<html data-motion>` for CSS.
 */
export type MotionPreference = "system" | "full" | "reduce";

const STORAGE_KEY = "notebook-motion";
const listeners = new Set<() => void>();
let current: MotionPreference | null = null;

function isPreference(value: unknown): value is MotionPreference {
  return value === "system" || value === "full" || value === "reduce";
}

function readStored(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null; // Storage can be blocked; the choice then lasts for this page only.
  }
}

export function getMotionPreference(): MotionPreference {
  if (current) return current;
  const params = new URLSearchParams(window.location.search);
  const fromUrl = params.get("motion") ?? params.get("experienceMotion");
  const stored = readStored();
  current = isPreference(fromUrl) ? fromUrl : isPreference(stored) ? stored : "system";
  document.documentElement.dataset.motion = current;
  return current;
}

export function setMotionPreference(next: MotionPreference) {
  current = next;
  document.documentElement.dataset.motion = next;
  try {
    if (next === "system") window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Keep the in-memory choice when storage is unavailable.
  }
  listeners.forEach((listener) => listener());
}

export function subscribeMotionPreference(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
