"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { scrollPace } from "@/components/experience/scrollQuiet";

/** The pointer has to travel this far, in pixels, after a scroll to count as pointing again. */
const INTENT = 4;

/**
 * WHICH PANEL IS POINTED AT — by moving the pointer, never by scrolling under it
 * (owner, 2026-12-31: the panels "se siente un poco raro cuando se deslizan…
 * cuando haces scroll dependiendo de la ubicación del mouse").
 *
 * `:hover` answers to whatever is under the pointer, so a page scrolled with the
 * mouse at rest opened one panel after another. Here only a movement of the
 * pointer, on a page that has stopped, opens or closes one; a scroll leaves the
 * panels as they are. CSS does the rest from `data-open` (`Polyptych.module.css`).
 * The keyboard needs none of it: a focused panel opens by `:focus-within`.
 */
export function PolyptychStage({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    let last: { x: number; y: number } | null = null;
    /** Where the pointer was left when the page last moved; null once it is pointing. */
    let rest: { x: number; y: number } | null = null;

    const open = (pane: string | undefined) => {
      if (node.dataset.open === pane) return;
      if (pane) node.dataset.open = pane;
      else delete node.dataset.open;
    };
    const onScroll = () => {
      rest ??= last;
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const now = { x: event.clientX, y: event.clientY };
      /* After a scroll the browser reports a move that the hand did not make. */
      if (last && last.x === now.x && last.y === now.y) return;
      last = now;
      if (scrollPace() !== "still") {
        rest = now;
        return;
      }
      if (rest && Math.hypot(now.x - rest.x, now.y - rest.y) < INTENT) return;
      rest = null;
      const pane = event.target instanceof Element ? event.target.closest("[data-pane]") : null;
      open(pane && node.contains(pane) ? pane.getAttribute("data-pane")! : undefined);
    };
    const onLeave = () => open(undefined);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={stage} className={className}>
      {children}
    </div>
  );
}
