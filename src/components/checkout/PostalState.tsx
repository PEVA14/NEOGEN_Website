"use client";

import { useEffect, useRef, useState } from "react";

import { stateForPostalCode } from "@/domain/checkout/postal";
import { MX_STATES } from "@/domain/checkout/types";
import { digits } from "@/domain/checkout/validate";

import styles from "./PostalState.module.css";

const nameOf = (code: string) => MX_STATES.find((s) => s.code === code)?.name ?? code;

/**
 * THE POSTAL CODE PROPOSES THE STATE, in the address form it is placed in.
 *
 * It fills the list only while nobody has answered it: a state chosen by hand
 * stays, and if the two disagree the customer is told and can take either. With
 * no JavaScript the list is simply answered by hand.
 */
export function PostalState({ copy }: { copy: { postalState: string; postalUse: string } }) {
  const here = useRef<HTMLParagraphElement>(null);
  const [clash, setClash] = useState<{ cp: string; code: string } | null>(null);

  const fields = () => {
    const form = here.current?.closest("form");
    const cp = form?.elements.namedItem("postalCode");
    const state = form?.elements.namedItem("state");
    return cp instanceof HTMLInputElement && state instanceof HTMLSelectElement
      ? { form: form!, cp, state }
      : null;
  };
  /** As if it had been chosen: the form's own checks and the quote hear of it. */
  const choose = (state: HTMLSelectElement, code: string) => {
    state.value = code;
    state.dispatchEvent(new Event("input", { bubbles: true }));
  };

  useEffect(() => {
    const found = fields();
    if (!found) return;
    const { form, cp, state } = found;
    let proposed = "";
    const look = (event?: Event) => {
      if (event && event.target !== cp && event.target !== state) return;
      const code = stateForPostalCode(cp.value);
      if (code && state.value !== code && (!state.value || state.value === proposed)) {
        proposed = code;
        choose(state, code);
        return;
      }
      setClash(code && state.value && state.value !== code ? { cp: digits(cp.value), code } : null);
    };
    form.addEventListener("input", look);
    look();
    return () => form.removeEventListener("input", look);
  }, []);

  return (
    <p ref={here} className={styles.clash} role="status">
      {clash ? (
        <>
          {copy.postalState.replace("{cp}", clash.cp).replace("{state}", nameOf(clash.code))}{" "}
          <button
            type="button"
            onClick={() => {
              const found = fields();
              if (found) choose(found.state, clash.code);
            }}
          >
            {copy.postalUse.replace("{state}", nameOf(clash.code))}
          </button>
        </>
      ) : null}
    </p>
  );
}
