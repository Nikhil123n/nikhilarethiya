"use client";

import { useSyncExternalStore } from "react";
import { getMotionPreference, subscribeMotionPreference, type MotionPreference } from "./motionPreference";

const query = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const preference = window.matchMedia(query);
  preference.addEventListener("change", onChange);
  const unsubscribe = subscribeMotionPreference(onChange);
  return () => {
    preference.removeEventListener("change", onChange);
    unsubscribe();
  };
}

/** True when motion should be reduced: the site toggle wins, otherwise the OS setting. */
export function shouldReduceMotion() {
  const choice = getMotionPreference();
  return choice === "reduce" || (choice === "system" && window.matchMedia(query).matches);
}

export function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribe, shouldReduceMotion, () => true);
}

export function useMotionPreference(): MotionPreference {
  return useSyncExternalStore(subscribeMotionPreference, getMotionPreference, () => "system");
}
