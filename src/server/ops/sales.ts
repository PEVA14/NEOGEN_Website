import "server-only";

import { TEST_REF_PREFIXES } from "@/payments";
import { signal } from "@/server/observe";
import { orderRepository } from "@/server/persistence";

import type { SalesRange, SalesReport } from "@/domain/order";

/**
 * The sales of these ranges, or null when they could not be read. Null is not
 * zero: the console says one or the other, and the rest of the page goes on.
 */
export async function salesFor(ranges: readonly SalesRange[]): Promise<SalesReport | null> {
  try {
    return await orderRepository().sales({ ranges, testRefPrefixes: TEST_REF_PREFIXES });
  } catch {
    signal("ops.sales_unavailable", "error", {});
    return null;
  }
}
