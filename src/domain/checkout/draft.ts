import { hasMadeToOrder } from "@/domain/fulfilment";

import { tierOf } from "./shipping";

import type { CheckoutDraft, PriceSnapshot } from "./types";

/**
 * DRAFT LIFECYCLE — pure. No storage, no request, no cookie.
 *
 * Kept separate from the session module on purpose: how a draft CHANGES is a
 * domain rule and is worth testing, while where it is kept is infrastructure
 * that will be replaced. `src/server/checkout/session.ts` owns the second and
 * calls into this for the first.
 */

const EMPTY_SNAPSHOT: PriceSnapshot = {
  lines: [],
  subtotal: { amount: 0, currency: "MXN" },
  pricedAt: "1970-01-01T00:00:00.000Z",
  fingerprint: "",
};

/**
 * A draft id.
 *
 * NOT the order id, and not derived from it. This one addresses a cookie and
 * is never shown to anyone, so it is long random hex rather than something
 * readable: a guessable draft id would expose one customer's address to
 * another. 128 bits from the platform CSPRNG.
 */
export function newDraftId(random: () => string = cryptoRandom): string {
  return random();
}

function cryptoRandom(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function createDraft(id: string, at: string = new Date().toISOString()): CheckoutDraft {
  return {
    id,
    createdAt: at,
    updatedAt: at,
    contact: {},
    address: { country: "MX" },
    delivery: null,
    acknowledged: [],
    snapshot: EMPTY_SNAPSHOT,
    adjustments: [],
    attempted: {},
    orderId: null,
  };
}

/** Every mutation goes through here, so `updatedAt` cannot be forgotten. */
export function touch(
  draft: CheckoutDraft,
  changes: Partial<Omit<CheckoutDraft, "id" | "createdAt">>,
  at: string = new Date().toISOString(),
): CheckoutDraft {
  return { ...draft, ...changes, updatedAt: at };
}

/**
 * Replace the price snapshot. The delivery choice stands: shipping is included
 * whatever the subtotal (owner, 2026-12-30), so changing the bag cannot make a
 * chosen service wrong. A quote that has aged is caught by `selectionCurrent`.
 */
export function withSnapshot(
  draft: CheckoutDraft,
  snapshot: PriceSnapshot,
  adjustments: CheckoutDraft["adjustments"],
  at?: string,
): CheckoutDraft {
  /*
   * No paid priority on an order that waits about two weeks for its product:
   * a day less in transit is not worth what it costs. A choice made before is
   * dropped, and the delivery step says so.
   */
  const dropped =
    draft.delivery !== null &&
    tierOf(draft.delivery) === "priority" &&
    hasMadeToOrder(snapshot.lines);
  return touch(
    draft,
    {
      snapshot,
      adjustments,
      ...(dropped ? { delivery: null, deliveryNotice: "unavailable" as const } : {}),
    },
    at,
  );
}

export function markAttempted(
  draft: CheckoutDraft,
  step: keyof CheckoutDraft["attempted"],
  at?: string,
): CheckoutDraft {
  return touch(draft, { attempted: { ...draft.attempted, [step]: true } }, at);
}

/**
 * THE DRAFT ONCE ITS ORDER EXISTS. It stays only to answer "was this already
 * ordered?" when the same press arrives twice or the answer to it was lost, so
 * everything personal leaves it: that lives in the order now.
 */
export function spent(draft: CheckoutDraft, orderId: string, at?: string): CheckoutDraft {
  const { id, createdAt, snapshot, acknowledged } = draft;
  return touch({ ...createDraft(id, createdAt), snapshot, acknowledged }, { orderId }, at);
}

/** Whether the snapshot still describes what the registry says today. */
export function snapshotMatches(draft: CheckoutDraft, fresh: PriceSnapshot): boolean {
  return draft.snapshot.fingerprint === fresh.fingerprint;
}

export { EMPTY_SNAPSHOT };
