"use client";

/**
 * THE PRESENTATION A CARD WAS SHOWING WHEN IT WAS OPENED.
 *
 * A card can show 40 mg and its product page opens on 5 mg: the label would
 * change in the visitor's hand. So a card leaves its choice here as it is
 * opened, and the product page starts on it — the flight's first picture
 * included. Kept in memory for one navigation only; the page then writes the
 * choice into its own address (`?presentacion=`), which is what a reload, a
 * shared link or the back button reads.
 */
const WINDOW_MS = 8000;
export const PRESENTATION_PARAM = "presentacion";

let intent: { id: string; at: number } | null = null;

export function intendPresentation(id: string | undefined): void {
  intent = id ? { id, at: performance.now() } : null;
}

/** The choice a card just made, when it is one of these. Null while hydrating. */
export function intendedPresentation(ids: readonly string[]): string | null {
  if (typeof window === "undefined" || !intent) return null;
  return performance.now() - intent.at < WINDOW_MS && ids.includes(intent.id) ? intent.id : null;
}

/** The choice in the page's address, when it is one of these. */
export function addressedPresentation(ids: readonly string[]): string | null {
  const id = new URLSearchParams(window.location.search).get(PRESENTATION_PARAM);
  return id && ids.includes(id) ? id : null;
}

/** Keeps the address in step with the choice; the default needs no address. */
export function addressPresentation(id: string, isDefault: boolean): void {
  const url = new URL(window.location.href);
  if (isDefault) url.searchParams.delete(PRESENTATION_PARAM);
  else url.searchParams.set(PRESENTATION_PARAM, id);
  if (url.href !== window.location.href) window.history.replaceState(null, "", url);
}
