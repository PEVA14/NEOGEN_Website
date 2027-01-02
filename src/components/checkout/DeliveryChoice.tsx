"use client";

import { useEffect, useRef, useState } from "react";

import { destinationOf } from "@/domain/checkout/validate";

import { BlockNotice } from "./BlockNotice";
import { DeliveryOptions, type DeliveryCopy } from "./DeliveryOptions";
import { QuoteWait } from "./QuoteWait";

import styles from "./DeliveryChoice.module.css";

import type { DeliveryAnswer } from "@/domain/checkout";

export interface DeliveryChoiceCopy {
  before: string;
  later: string;
  options: DeliveryCopy & {
    quoted: {
      errorTitle: string;
      errors: Record<NonNullable<DeliveryAnswer["error"]>, string>;
      retry: string;
      loading: { title: string; note: string };
    };
  };
}

type State =
  | { kind: "before" }
  | { kind: "asking" }
  | { kind: "later" }
  | { kind: "answer"; answer: DeliveryAnswer };

/** Corrections are normal; asking without end is not. */
const MOST = 5;

/**
 * HOW IT ARRIVES, in the same form as where it goes.
 *
 * As soon as the postal code, state, city and colonia are in, it asks the server
 * what it can offer there, and shows it here. Before that it says what is
 * missing and promises no date. A carrier can take ten seconds: the rest of the
 * form is written meanwhile, and sending it does not wait for the answer.
 *
 * It looks when a field is left, or when a whole value arrives at once (a list,
 * or the browser filling the form). Never on a keystroke: half a colonia is not
 * a destination.
 *
 * Nothing here decides anything. The form carries the id of what was chosen, and
 * the server looks it up in the quote it kept. Without JavaScript the included
 * service is settled at the review.
 */
export function DeliveryChoice({
  initial,
  selected,
  copy,
  localeTag,
  madeToOrder,
}: {
  /** What is already known for the address in the form. */
  initial: DeliveryAnswer | null;
  selected: string | null;
  copy: DeliveryChoiceCopy;
  localeTag: string;
  madeToOrder: boolean;
}) {
  const here = useRef<HTMLDivElement>(null);
  const again = useRef<() => void>(() => {});
  const [state, setState] = useState<State>(
    initial ? { kind: "answer", answer: initial } : { kind: "before" },
  );
  const known = useRef(initial !== null);

  useEffect(() => {
    const form = here.current?.closest("form");
    if (!form) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let asked = "";
    let left = MOST;
    /* Only the last question counts, whatever order the answers arrive in. */
    let turn = 0;

    const destination = () => {
      const found = destinationOf(Object.fromEntries(new FormData(form)));
      return found ? JSON.stringify(found) : "";
    };
    const ask = async (body: string, retry: boolean) => {
      const mine = ++turn;
      asked = body;
      if (left === 0) return setState({ kind: "later" });
      left -= 1;
      setState({ kind: "asking" });
      let answer: DeliveryAnswer | null = null;
      try {
        const response = await fetch("/api/shipping/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: retry ? JSON.stringify({ ...JSON.parse(body), again: true }) : body,
          keepalive: true,
        });
        answer = ((await response.json()) as { answer: DeliveryAnswer | null }).answer;
      } catch {
        /* The review asks for itself. */
      }
      if (mine === turn) setState(answer ? { kind: "answer", answer } : { kind: "later" });
    };
    const look = () => {
      clearTimeout(timer);
      const body = destination();
      if (body === asked) return;
      if (!body) {
        turn += 1;
        asked = "";
        setState({ kind: "before" });
        return;
      }
      timer = setTimeout(() => void ask(body, false), 250);
    };
    const onInput = (event: Event) => {
      if (!(event instanceof InputEvent)) look();
    };
    again.current = () => {
      left = Math.max(left, 1);
      if (asked) void ask(asked, true);
    };

    form.addEventListener("focusout", look);
    form.addEventListener("input", onInput);
    /* Answered by the server already, or filled before this was listening. */
    if (known.current) asked = destination();
    else look();
    return () => {
      turn += 1;
      clearTimeout(timer);
      form.removeEventListener("focusout", look);
      form.removeEventListener("input", onInput);
    };
  }, []);

  const { quoted } = copy.options;
  const methods = state.kind === "answer" ? state.answer.methods : [];
  const error = state.kind === "answer" ? state.answer.error : null;
  const refused = error === "invalid_address" || error === "no_coverage";

  return (
    <div ref={here} className={styles.choice} aria-live="polite">
      {state.kind === "before" ? <p className={styles.say}>{copy.before}</p> : null}
      {state.kind === "later" ? <p className={styles.say}>{copy.later}</p> : null}
      {state.kind === "asking" ? (
        <QuoteWait title={quoted.loading.title} note={quoted.loading.note} />
      ) : null}

      {error ? (
        <>
          <BlockNotice title={quoted.errorTitle} body={quoted.errors[error]} quiet={!refused} />
          {refused ? null : (
            <button type="button" className={styles.again} onClick={() => again.current()}>
              {quoted.retry}
            </button>
          )}
        </>
      ) : null}

      {state.kind === "answer" && !error ? (
        <>
          <DeliveryOptions
            key={methods.map((m) => m.id).join()}
            methods={methods}
            selected={selected}
            copy={copy.options}
            localeTag={localeTag}
            madeToOrder={madeToOrder}
          />
          {/* So the server can say "the faster one is gone" and not just lose it. */}
          <input
            type="hidden"
            name="priority"
            value={methods.find((m) => m.tier === "priority")?.id ?? ""}
          />
        </>
      ) : null}
    </div>
  );
}
