"use client";

import { useEffect, useRef, useState } from "react";

import { cityFits, sameName, stateForPostalCode } from "@/domain/checkout/postal";
import { MX_STATES } from "@/domain/checkout/types";
import { digits } from "@/domain/checkout/validate";

import { watchPostalCode, type PostalAnswer } from "./postalPlaces";

import styles from "./PostalFill.module.css";

const nameOf = (code: string) => MX_STATES.find((s) => s.code === code)?.name ?? code;

export interface PostalFillCopy {
  /** "El código postal {cp} es de {place}." */
  postalPlace: string;
  /** "Cambiar a {place}" */
  postalUse: string;
  postalUnknown: string;
  postalFailed: string;
}

/** What is said under the postal code. At most one thing at a time. */
type Say =
  | { kind: "clash"; cp: string; state: string; city: string | null }
  | { kind: "unknown"; cp: string }
  | { kind: "failed" };

/** What the effect below lends to the button. */
type Use = (state: string, city: string | null) => void;

/**
 * THE POSTAL CODE PROPOSES THE STATE AND THE MUNICIPALITY, in the address form it
 * is placed in. (The colonia answers for itself: `ColoniaField`.)
 *
 * It fills what is empty, and what it filled follows it when it changes. What
 * somebody chose or wrote stays as they left it: if the two disagree that is
 * said, and they can take either. With no answer everything is written by hand,
 * and nothing that was written is touched.
 */
export function PostalFill({ copy }: { copy: PostalFillCopy }) {
  const here = useRef<HTMLParagraphElement>(null);
  const use = useRef<Use>(() => {});
  const [say, setSay] = useState<Say | null>(null);

  useEffect(() => {
    const form = here.current?.closest("form");
    const cp = form?.elements.namedItem("postalCode");
    const state = form?.elements.namedItem("state");
    const city = form?.elements.namedItem("city");
    if (
      !form ||
      !(cp instanceof HTMLInputElement) ||
      !(state instanceof HTMLSelectElement) ||
      !(city instanceof HTMLInputElement)
    )
      return;

    const first = digits(cp.value);
    let answer: PostalAnswer | null = null;
    /* Whether each one follows the postal code. One that came with the form does
       if it is what the postal code says. */
    let stateFollows = !state.value || state.value === stateForPostalCode(cp.value);
    let cityFollows = !city.value;
    let filling = false;

    /** As if it had been chosen: the form's own checks and the quote hear of it. */
    const fill = (field: HTMLInputElement | HTMLSelectElement, value: string) => {
      if (field.value === value) return;
      filling = true;
      field.value = value;
      field.dispatchEvent(new Event("input", { bubbles: true }));
      filling = false;
    };

    const settle = () => {
      const code = stateForPostalCode(cp.value);
      if (!code) return setSay(null);
      if (stateFollows) fill(state, code);
      const agrees = state.value === code;
      const now = digits(cp.value);
      /* While another one is being looked up, the last answer says nothing. */
      const found = answer?.cp === now ? answer : null;
      const place = found?.place ?? null;
      if (place && agrees && cityFollows) fill(city, place.city);

      /* A municipality that came with this same postal code was settled then. */
      const other = place && now !== first && !cityFits(city.value, place) ? place.city : null;
      if (!agrees || other) {
        setSay({ kind: "clash", cp: now, state: code, city: place?.city ?? null });
      } else if (found?.failed) setSay({ kind: "failed" });
      else if (found && !place) setSay({ kind: "unknown", cp: now });
      else setSay(null);
    };

    use.current = (code, name) => {
      stateFollows = true;
      fill(state, code);
      if (name) {
        cityFollows = true;
        fill(city, name);
      }
      settle();
    };

    const onInput = (event: Event) => {
      if (filling) return;
      if (event.target === state) stateFollows = !state.value;
      else if (event.target === city) {
        /* Corrected by hand, and so answered. */
        cityFollows = !city.value;
        setSay((now) => (now?.kind === "clash" && now.state === state.value ? null : now));
        return;
      } else if (event.target !== cp) return;
      settle();
    };
    form.addEventListener("input", onInput);
    settle();
    const stop = watchPostalCode(form, (next) => {
      if (next?.place && !answer && sameName(city.value, next.place.city)) cityFollows = true;
      answer = next;
      settle();
    });
    return () => {
      stop();
      form.removeEventListener("input", onInput);
    };
  }, []);

  const where = (clash: Extract<Say, { kind: "clash" }>) =>
    clash.city ? `${clash.city}, ${nameOf(clash.state)}` : nameOf(clash.state);

  return (
    <p ref={here} className={styles.say} role="status">
      {say?.kind === "clash" ? (
        <>
          {copy.postalPlace.replace("{cp}", say.cp).replace("{place}", where(say))}{" "}
          <button type="button" onClick={() => use.current(say.state, say.city)}>
            {copy.postalUse.replace("{place}", where(say))}
          </button>
        </>
      ) : null}
      {say?.kind === "unknown" ? copy.postalUnknown.replace("{cp}", say.cp) : null}
      {say?.kind === "failed" ? copy.postalFailed : null}
    </p>
  );
}
