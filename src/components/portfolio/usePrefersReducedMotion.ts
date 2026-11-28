"use client";

import { useSyncExternalStore } from "react";
import { getMotionPreference, subscribeMotionPreference, type MotionPreference } from "./motionPreference";

function subscribe(onChange: () => void) {
  return subscribeMotionPreference(onChange);
}

/**
 * True only when the site is pinned to reduced motion (`?motion=reduce`). The owner chose full
 * motion for every visitor, so the OS reduce-motion setting is deliberately not consulted.
 */
export function shouldReduceMotion() {
  return getMotionPreference() === "reduce";
}

export function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribe, shouldReduceMotion, () => true);
}

export function useMotionPreference(): MotionPreference {
  return useSyncExternalStore(subscribeMotionPreference, getMotionPreference, () => "system");
}
