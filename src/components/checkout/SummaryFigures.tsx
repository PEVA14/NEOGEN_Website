"use client";

import { ValueRoll } from "@/components/motion/ValueRoll";
import { formatPrice } from "@/data/commerce/format";

import { useChosenShipping } from "./chosenShipping";

/**
 * The order's shipping and total, as figures that answer a change of delivery
 * the moment it is chosen (`chosenShipping`), rolling to their new value.
 */
export function ShippingFigure({
  shipping,
  free,
  localeTag,
}: {
  shipping: number;
  free: string;
  localeTag: string;
}) {
  const amount = useChosenShipping() ?? shipping;
  return amount === 0 ? free : formatPrice({ amount, currency: "MXN" }, localeTag);
}

export function TotalFigure({
  subtotal,
  shipping,
  localeTag,
}: {
  subtotal: number;
  shipping: number;
  localeTag: string;
}) {
  const amount = subtotal + (useChosenShipping() ?? shipping);
  return <ValueRoll value={formatPrice({ amount, currency: "MXN" }, localeTag)} />;
}
