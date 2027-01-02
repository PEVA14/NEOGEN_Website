"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";

import { arrivedFromResults } from "@/components/catalog/returnToResults";

/**
 * A step of the trail. When the product was opened from the list this step
 * names, it goes BACK to it — same filters, same place — instead of opening a
 * fresh one. Jumps within this page add to the history and are counted.
 */
export function TrailLink({ href, children }: { href: string; children: ReactNode }) {
  const back = useRef<{ path: string; depth: number } | null>(null);

  useEffect(() => {
    const path = takeArrival();
    back.current = path ? { path, depth: window.history.length } : null;
  }, []);

  return (
    <Link
      href={href}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (back.current?.path !== href) return;
        event.preventDefault();
        window.history.go(back.current.depth - window.history.length - 1);
      }}
    >
      {children}
    </Link>
  );
}

/* The trail has several steps and the note is read once: the first to ask
   keeps the answer for the others, for as long as this page is mounting. */
let arrival: { path: string | null } | null = null;
function takeArrival(): string | null {
  if (!arrival) {
    arrival = { path: arrivedFromResults() };
    window.setTimeout(() => {
      arrival = null;
    });
  }
  return arrival.path;
}
