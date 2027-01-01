"use client";

import { useEffect, useRef } from "react";

import { destinationOf } from "@/domain/checkout/validate";

/** Corrections are normal; asking without end is not. */
const MOST = 3;

/**
 * A HEAD START ON THE SHIPPING QUOTE. Placed inside the address form, it asks
 * the server to start quoting as soon as the postal code, state, city and
 * colonia are in, so the next step has little left to wait for. It shows
 * nothing, holds nothing up, and a failure changes nothing.
 *
 * It looks when a field is left, or when a whole value arrives at once (a list,
 * or the browser filling the form). Never on a keystroke: half a colonia is not
 * a destination.
 */
export function EarlyQuote() {
  const here = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const form = here.current?.closest("form");
    if (!form) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let asked = "";
    let left = MOST;

    const look = () => {
      const destination = destinationOf(Object.fromEntries(new FormData(form)));
      if (!destination) return;
      const body = JSON.stringify(destination);
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (body === asked || left === 0) return;
        asked = body;
        left -= 1;
        fetch("/api/shipping/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
          keepalive: true,
        }).catch(() => {});
      }, 250);
    };
    const onInput = (event: Event) => {
      if (!(event instanceof InputEvent)) look();
    };
    /* Sent: the delivery step asks for itself. */
    const onSubmit = () => clearTimeout(timer);

    form.addEventListener("focusout", look);
    form.addEventListener("input", onInput);
    form.addEventListener("submit", onSubmit);
    /* Filled before this was listening. */
    look();
    return () => {
      clearTimeout(timer);
      form.removeEventListener("focusout", look);
      form.removeEventListener("input", onInput);
      form.removeEventListener("submit", onSubmit);
    };
  }, []);

  return <span ref={here} hidden />;
}
