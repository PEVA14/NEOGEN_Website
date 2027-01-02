"use client";

import { useTransition } from "react";

import { beginCheckout } from "@/server/checkout/actions";

import type { BagLine } from "@/domain/bag";
import type { Locale } from "@/i18n/config";

/**
 * THE BAG → CHECKOUT HANDOFF.
 *
 * The one moment client state becomes server state, and the only thing the
 * browser is allowed to assert: variant ids, quantities, and the unit price it
 * displayed. The server reprices every line from the registry — the claimed
 * price is used ONLY to notice that a price has moved and tell the customer,
 * never to charge — and stores the result under a cookie id.
 *
 * So the bag is not sent to checkout. It is a proposal that the server accepts,
 * corrects or rejects, which is why a hand-edited `localStorage` cannot change
 * what anyone pays.
 */
export function useCheckout(locale: Locale): {
  busy: boolean;
  start: (lines: readonly BagLine[]) => void;
} {
  const [busy, startHandoff] = useTransition();
  return {
    busy,
    start: (lines) =>
      startHandoff(async () => {
        await beginCheckout(
          lines.map((line) => ({
            variantId: line.variantId,
            quantity: line.quantity,
            claimedUnitPrice: line.unitPrice.amount,
          })),
          locale,
        );
      }),
  };
}
