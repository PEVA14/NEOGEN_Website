"use client";

import Link from "next/link";

import { ValueRoll } from "@/components/motion/ValueRoll";
import { useBag } from "@/domain/bag";

/**
 * "Bag" and how many are in it — live.
 *
 * A client island of one element, so adding a product moves the header
 * immediately without the rest of the header leaving the server.
 *
 * WHY IT RENDERS `0` BEFORE HYDRATION RATHER THAN A SPINNER. The server cannot
 * know this browser's bag, so the prerendered markup says zero. Showing a
 * placeholder instead would replace one brief inaccuracy with a permanent
 * visual wobble on every page load, and the count is a secondary readout, not
 * a page's content. An empty bag shows no number at all, so for most visitors
 * there is nothing to correct.
 */
export function BagIndicator({
  href,
  label,
  ariaLabel,
  className,
}: {
  href: string;
  label: string;
  ariaLabel: string;
  /** The header's own link class — styling stays with the header. */
  className?: string;
}) {
  const { bag, hydrated } = useBag();

  return (
    <Link href={href} aria-label={`${ariaLabel}: ${bag.count}`} className={className}>
      {label}
      {/* The count rolls when something is added; it is never rolled in. */}
      <span data-bag-count={hydrated ? "live" : "pending"}>
        {bag.count > 0 ? <ValueRoll value={String(bag.count)} /> : null}
      </span>
    </Link>
  );
}
