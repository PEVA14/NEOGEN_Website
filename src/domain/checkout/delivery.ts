import { siteConfig } from "@/config/site";

import type { Money } from "@/data/commerce";
import type { DeliveryMethod, DeliveryMethodId, DeliverySelection, MxAddress } from "./types";

const mxn = (amount: number): Money => ({ amount, currency: "MXN" });

/**
 * DELIVERY — the model, built to the confirmed facts and no further.
 *
 * WHAT IS CONFIRMED: national shipping exists; Guadalajara and Durango are
 * next-day; shipping is included in every order (owner, 2026-12-30). All three
 * are in `siteConfig`.
 *
 * WHAT IS NOT: whether anything needs cold chain.
 *
 * NO COURIER NAMES IN CHECKOUT. A method is a service level NEOGEN offers. The
 * customer learns the carrier when there is a parcel to track.
 */

/** Cities the owner named as next-day, matched accent- and case-insensitively. */
function normalise(value: string): string {
  return value
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim();
}

/**
 * Which fulfilment route an address falls into.
 *
 * Matched on CITY, and also on the state code for Durango and Jalisco: someone
 * in Guadalajara routinely writes "Zapopan" or "Tlaquepaque", which is the same
 * metropolitan area and the same next-day run. Widening to the state is the
 * closest honest approximation available without a coverage list, and it errs
 * toward the faster estimate for neighbouring municipalities rather than
 * against them.
 */
export function routeForAddress(
  address: Pick<MxAddress, "city" | "state">,
): "priority" | "national" {
  const city = normalise(address.city);
  const named = siteConfig.fulfilment.priorityCities.some((c) => city.includes(normalise(c)));
  /* JAL = Jalisco (Guadalajara), DUR = Durango. */
  const priorityState = address.state === "JAL" || address.state === "DUR";
  return named || priorityState ? "priority" : "national";
}

/**
 * WHAT SHIPPING COSTS BEFORE A SERVICE IS CHOSEN: nothing. It is included in
 * every order, so the summary can show a real total from the first step. Only
 * choosing the priority service changes it.
 */
export function provisionalShipping(): Money {
  return mxn(0);
}

/**
 * The service without a shipping provider: one, included, decided by the
 * address. Priority needs a carrier's quote (`./shipping`), so it is not
 * offered here.
 */
export function methodsFor(address: Pick<MxAddress, "city" | "state">): readonly DeliveryMethod[] {
  const route = routeForAddress(address);
  const id = route === "priority" ? "local-priority" : "national-standard";
  return [
    {
      id,
      kind: id,
      tier: "standard",
      route,
      estimateDays: siteConfig.fulfilment.estimateDays[route],
      price: provisionalShipping(),
      /* No cold chain (owner, 2026-12-31) — see siteConfig.tbd.coldChain. */
      handling: null,
    },
  ];
}

export function methodById(
  address: Pick<MxAddress, "city" | "state">,
  id: DeliveryMethodId,
): DeliveryMethod | null {
  return methodsFor(address).find((m) => m.id === id) ?? null;
}

/**
 * Freeze a method into the draft.
 *
 * The price travels with the selection rather than being recomputed at
 * display time, so the delivery cost shown on the review screen is the one
 * the customer chose — and any later divergence is a detectable mismatch
 * rather than a number that quietly moved.
 */
export function select(method: DeliveryMethod): DeliverySelection {
  return {
    methodId: method.kind,
    route: method.route,
    estimateDays: method.estimateDays,
    price: method.price,
  };
}

/** Whether an order carrying this selection can be totalled at all. */
export function isQuotable(selection: DeliverySelection | null): boolean {
  return selection !== null && selection.price !== null;
}
