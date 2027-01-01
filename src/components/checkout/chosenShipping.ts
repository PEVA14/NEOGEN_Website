"use client";

import { useSyncExternalStore } from "react";

/**
 * THE DELIVERY BEING CONSIDERED. Choosing a service changes the total before
 * it is submitted, and the total is shown in other parts of the page; this is
 * how they hear about it. Display only: the server prices the choice again
 * when the step is sent, and that is what is charged.
 */
let chosen: number | null = null;
const listeners = new Set<() => void>();

export function chooseShipping(amount: number | null): void {
  chosen = amount;
  for (const listener of listeners) listener();
}

export function useChosenShipping(): number | null {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => chosen,
    () => null,
  );
}
