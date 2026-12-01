"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * False during server render and before hydration, true after.
 * Auth forms stay disabled until then: with Partial Prerendering, a form posted before
 * JavaScript loads gets a response without the page shell (blank page).
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
