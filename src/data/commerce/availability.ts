import type { Availability } from "./types";

/**
 * AVAILABILITY — owner-maintained, not generated.
 *
 * What the warehouse holds is counted in `/ops/inventario` and corrects this
 * map (`server/availability.ts`): a counted product with no units left is sold
 * as "made-to-order" without anything being written here. This file is for
 * what a count cannot say. `unavailable` is the one way to STOP a sale: a
 * product the supplier no longer provides.
 *
 * KEYED BY VARIANT, not by product. A 5 mg vial being available says nothing
 * about the 60 mg one.
 *
 * ABSENT MEANS NOT DETERMINED, and is the state of every variant today. An
 * absent entry renders no availability line at all — the honest reading, since
 * we cannot claim stock we have not checked. It does NOT mean "out of stock",
 * which is a claim of its own.
 *
 *   "reta-5mg": "in-stock",
 *   "reta-60mg": "made-to-order",
 *   "semaglutide-30mg": "unavailable",
 */
export const AVAILABILITY: Readonly<Record<string, Availability>> = {};
