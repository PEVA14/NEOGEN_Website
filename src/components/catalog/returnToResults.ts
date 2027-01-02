"use client";

/**
 * BACK TO THE SAME RESULTS (UX-03). Opening a product from a list leaves a note
 * here; the product page reads it once and turns its "Productos" into a step
 * back, which returns the visitor to the list they left: its search, its
 * filters, everything they had opened, and the same place on the page.
 *
 * In memory and for one navigation only. Anyone who arrived another way gets
 * the plain link.
 */
const WINDOW_MS = 8000;

let left: { path: string; at: number } | null = null;

export function leaveResults(): void {
  left = { path: window.location.pathname, at: performance.now() };
}

/** The list this page was opened from, if it was just now. Asked once. */
export function arrivedFromResults(): string | null {
  const from = left && performance.now() - left.at < WINDOW_MS ? left.path : null;
  left = null;
  return from;
}
