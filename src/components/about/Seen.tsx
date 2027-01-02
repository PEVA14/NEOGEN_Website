"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Says once that the reader has reached it (`data-seen`); the stylesheet does
 * the rest. `at` is how far up the window its top must come, from 0 to 1.
 */
export function Seen({
  children,
  className,
  as: Tag = "div",
  at = 0.3,
  onSeen,
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "p" | "span";
  at?: number;
  onSeen?: (el: HTMLElement) => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const tell = useRef(onSeen);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const watch = new IntersectionObserver(
      ([entry]) => {
        /* One already above the window has been passed: it counts too. */
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
        el.dataset.seen = "";
        tell.current?.(el);
        watch.disconnect();
      },
      { rootMargin: `0px 0px -${Math.round(at * 100)}% 0px` },
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, [at]);

  return (
    <Tag ref={ref as never} className={className}>
      {children}
    </Tag>
  );
}
