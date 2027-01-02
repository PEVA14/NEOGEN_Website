"use client";

import { useEffect, useState } from "react";

import { refresh } from "@/domain/bag/store";

import type { BagChanges, BagFacts } from "@/domain/bag/facts";

const SOURCE = "/api/carrito";
/** The endpoint itself is rebuilt every five minutes. */
const FRESH_MS = 60_000;
const GIVE_UP_MS = 8000;

let held: { facts: BagFacts; at: number } | null = null;
let asking: Promise<BagFacts> | null = null;

/** The answer a moment ago, or a new one; several askers share one request. */
function ask(): Promise<BagFacts> {
  if (held && Date.now() - held.at < FRESH_MS) return Promise.resolve(held.facts);
  asking ??= fetch(SOURCE, { signal: AbortSignal.timeout(GIVE_UP_MS) })
    .then((response) => {
      if (!response.ok) throw new Error("status");
      return response.json() as Promise<BagFacts>;
    })
    .then((facts) => {
      held = { facts, at: Date.now() };
      return facts;
    })
    .finally(() => {
      asking = null;
    });
  return asking;
}

/** Asked for as a hand reaches the button, so the summary opens complete. */
export function warmBagFacts(): void {
  void ask().catch(() => undefined);
}

/**
 * TODAY'S PRICES AND STOCK, for whatever shows the bag. Asked for each time it
 * comes into view; the bag is brought up to date with them, and what moved is
 * returned to be said out loud. Until they arrive, or if they cannot, the bag
 * stands on the prices it was filled with: the checkout reviews them anyway.
 */
export function useBagFacts(active: boolean): {
  facts: BagFacts;
  failed: boolean;
  changes: BagChanges | null;
} {
  const [facts, setFacts] = useState<BagFacts>(() => held?.facts ?? {});
  const [failed, setFailed] = useState(false);
  const [changes, setChanges] = useState<BagChanges | null>(null);

  useEffect(() => {
    if (!active) return;
    let wanted = true;
    ask()
      .then((next) => {
        if (!wanted) return;
        setFacts(next);
        setFailed(false);
        const moved = refresh(next);
        if (moved) setChanges(moved);
      })
      .catch(() => wanted && setFailed(true));
    return () => {
      wanted = false;
    };
  }, [active]);

  return { facts, failed, changes };
}
