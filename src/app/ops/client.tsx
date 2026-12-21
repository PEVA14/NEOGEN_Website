"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useFormStatus } from "react-dom";

/**
 * THE CONSOLE'S SMALL CLIENT PIECES. Each one only adds comfort: without
 * JavaScript every form still posts and every fold still opens by hand.
 */

/**
 * A submit button that says it is working. Some actions call the carrier or
 * Mercado Pago and take seconds; without this a person clicks again.
 */
export function Submit({
  children,
  className,
  variant,
  size,
  label,
}: {
  children: React.ReactNode;
  className?: string;
  variant?: "quiet" | "danger";
  size?: "small";
  label?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={className}
      data-variant={variant}
      data-size={size}
      aria-label={label}
      disabled={pending}
    >
      {pending ? "Un momento…" : children}
    </button>
  );
}

/**
 * OPEN WHAT A LINK POINTS AT. Rare actions live in closed folds, and an
 * action returns to its section by `#anchor`: if the anchor is a fold, or is
 * inside one, open it and bring it into view.
 */
export function RevealTarget() {
  const pathname = usePathname();
  const search = useSearchParams();
  useEffect(() => {
    const reveal = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      let opened = false;
      for (let el: Element | null = target; el; el = el.parentElement) {
        if (el instanceof HTMLDetailsElement && !el.open) {
          el.open = true;
          opened = true;
        }
      }
      if (opened) target.scrollIntoView({ block: "start" });
    };
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, [pathname, search]);
  return null;
}

/** Print the page. The browser's own shortcut works too. */
export function PrintButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.print()}>
      Imprimir
    </button>
  );
}
