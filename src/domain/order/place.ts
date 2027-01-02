import { createHash } from "node:crypto";

import { newOrderId } from "./index";

import type { OrderRepository } from "./repository";
import type { Order } from "./types";

/**
 * ONE CHECKOUT, ONE ORDER — however many times the button is pressed.
 *
 * Two presses can reach the server together, and an answer can be lost on the
 * way back and the press repeated. Looking first and writing after cannot tell
 * those apart from two purchases. So the order's number comes from the checkout
 * itself: both presses try to write the SAME number, the store accepts one
 * (`create` refuses a taken id), and the other finds the order already there.
 *
 * Server only, and not in the domain's barrel: it uses Node's hash.
 */
type Checkout = { id: string; createdAt: string };

/** How many numbers a checkout can reach for when one is taken by another order. */
const ATTEMPTS = 4;

export function orderIdFor(checkout: Checkout, attempt = 0): string {
  const hash = createHash("sha256").update(`order:${attempt}:${checkout.id}`).digest();
  return newOrderId(Date.parse(checkout.createdAt), () => hash.readUInt32BE(0) / 2 ** 32);
}

/** Kept on the order. The checkout's id opens a session, so only its hash is. */
export function originOf(checkout: Checkout): string {
  return createHash("sha256").update(`origin:${checkout.id}`).digest("base64url").slice(0, 22);
}

/**
 * The order for this checkout: written now, or the one already written. An order
 * that says something else (the customer went back and changed it) is another
 * order, and takes the next number.
 */
export async function placeOnce(
  repository: Pick<OrderRepository, "create" | "get">,
  checkout: Checkout,
  build: (id: string) => Order | null,
): Promise<{ order: Order; repeated: boolean } | null> {
  const origin = originOf(checkout);
  for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
    const order = build(orderIdFor(checkout, attempt));
    if (!order) return null;
    const created = await repository.create({ ...order, origin });
    if (created.ok) return { order: created.order, repeated: false };
    const there = await repository.get(order.id);
    if (there?.origin === origin && agreement(there) === agreement(order)) {
      return { order: there, repeated: true };
    }
  }
  return null;
}

/** What was agreed: what, how many, at what price, for whom and how it gets there. */
function agreement(order: Order): string {
  return JSON.stringify([
    order.lines.map((l) => [l.variantId, l.quantity, l.unitPrice.amount, l.madeToOrder ?? false]),
    order.totals.total.amount,
    order.totals.shipping.amount,
    [order.contact.email, order.contact.name, order.contact.phone],
    [
      order.shipping.recipient,
      order.shipping.street,
      order.shipping.numeroExterior,
      order.shipping.numeroInterior,
      order.shipping.colonia,
      order.shipping.postalCode,
      order.shipping.city,
      order.shipping.state,
      order.shipping.notes,
    ],
  ]);
}
