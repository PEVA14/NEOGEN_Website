"use client";

import { useCallback, useEffect, useState } from "react";

import { intendedPresentation } from "./presentationIntent";

/**
 * THE PRESENTATION THE BUY BOX HAS SELECTED, for everything on a product page
 * that follows it — the gallery, the live label, the documentation.
 *
 * The buy box's own radios are the single source of truth: this listens to
 * their `change`, and `choose` clicks the matching radio. Everyone starts on
 * the presentation the opened card was showing, else the first: the buy box's
 * own rule (`presentationIntent.ts`).
 */
export function useSelectedPresentation(
  ids: readonly string[],
): [selected: string, choose: (id: string) => void] {
  const [selected, setSelected] = useState(() => intendedPresentation(ids) ?? ids[0] ?? "");
  const key = ids.join(" ");

  useEffect(() => {
    const known = new Set(key.split(" "));
    const change = (event: Event) => {
      const input = event.target;
      if (input instanceof HTMLInputElement && input.type === "radio" && known.has(input.value)) {
        setSelected(input.value);
      }
    };
    document.addEventListener("change", change);
    return () => document.removeEventListener("change", change);
  }, [key]);

  const choose = useCallback((id: string) => {
    const radio = [...document.querySelectorAll<HTMLInputElement>('input[type="radio"]')].find(
      (input) => input.value === id,
    );
    /* The buy box decides; its change event brings the choice back here. */
    if (radio) radio.click();
    else setSelected(id);
  }, []);

  return [selected, choose];
}
