import "server-only";

import { getAvailability } from "@/data/commerce";
import { customerAvailability } from "@/domain/inventory";
import { signal } from "@/server/observe";
import { inventoryStore } from "@/server/persistence";

import type { Availability } from "@/data/commerce";
import type { StockLevel } from "@/domain/inventory";

/**
 * STOCK STATE FOR CUSTOMERS — the curated map, corrected by the real counts.
 *
 * Every customer-facing read of availability (catalogue, product page,
 * checkout) comes through here, so "Sobre pedido" means the same everywhere
 * and checkout never promises the normal shipping time for what the shelf no
 * longer has. Quantities never leave this function: callers get a state.
 * `quantities` is what a bag asks for; without it the question is one unit.
 *
 * If the inventory store cannot be read, the curated map is returned alone —
 * a page must not fail because stock could not be counted, and the payment
 * path still holds stock (and flags a shortage) on its own.
 */
export async function availabilityFor(
  variantIds: readonly string[],
  quantities?: ReadonlyMap<string, number>,
): Promise<Map<string, Availability | null>> {
  return (await readAvailability(variantIds, quantities)).states;
}

/**
 * The same, and whether the shelf could be READ. Without it, a `null` state says
 * two things: counted with units to send, or nobody could look. Whoever promises
 * a time from the state (the bag) has to tell them apart.
 */
export async function readAvailability(
  variantIds: readonly string[],
  quantities?: ReadonlyMap<string, number>,
): Promise<{ states: Map<string, Availability | null>; read: boolean }> {
  const curated = await getAvailability(variantIds);
  let levels: readonly StockLevel[];
  try {
    levels = await inventoryStore().levels();
  } catch {
    signal("inventory.sync_failed", "warn", { view: "availability" });
    return { states: curated, read: false };
  }
  const byId = new Map(levels.map((l) => [l.variantId, l]));
  const states = new Map(
    variantIds.map((id) => [
      id,
      customerAvailability(curated.get(id) ?? null, byId.get(id) ?? null, quantities?.get(id)),
    ]),
  );
  return { states, read: true };
}
