"use client";

import { useEffect, useReducer, useRef } from "react";

import { coloniaAfter, type ColoniaEvent, type ColoniaState } from "@/domain/checkout/postal";

import { Frame, type FieldCopy } from "./Field";
import { watchPostalCode } from "./postalPlaces";
import { useFieldError } from "./StepForm";

import styles from "./Field.module.css";

export interface ColoniaCopy extends FieldCopy {
  /** "Elige tu colonia" */
  choose: string;
  /** "No está en la lista" */
  other: string;
  /** "Elegir de la lista" */
  back: string;
}

const NAME = "colonia";
/** The last choice of the list. It is never the field's value. */
const OTHER = "*";

/** `told`: changes the form has to hear of. `moved`: times it was swapped by hand. */
type State = ColoniaState & { told: number; moved: number };

function next(state: State, event: ColoniaEvent): State {
  const after = coloniaAfter(state, event);
  return {
    ...after,
    told: state.told + Number(event.type !== "set" && after.value !== state.value),
    moved: state.moved + Number(event.type === "write" || event.type === "choose"),
  };
}

/**
 * THE COLONIA — chosen from those of the postal code, or written.
 *
 * It is rendered as a box to write in, and works as one without a list. Once the
 * postal code is found it becomes the list of its colonias, already answered when
 * there is only one. What is not on the list can be written: new developments
 * take years to reach it. The rules are `coloniaAfter`.
 */
export function ColoniaField({
  copy,
  error,
  defaultValue = "",
}: {
  copy: ColoniaCopy;
  error?: string | null;
  defaultValue?: string;
}) {
  const control = useRef<HTMLInputElement & HTMLSelectElement>(null);
  const [state, dispatch] = useReducer(next, {
    value: defaultValue,
    list: null,
    writing: true,
    told: 0,
    moved: 0,
  });

  useEffect(() => {
    const field = control.current;
    if (!field?.form) return;
    /* The browser may have put something back before this was listening. */
    if (field.value) dispatch({ type: "set", value: field.value });
    return watchPostalCode(field.form, (answer) => {
      if (answer) dispatch({ type: "place", colonias: answer.place?.colonias ?? null });
    });
  }, []);

  /* As if it had been chosen: the form's own checks and the quote hear of it. */
  useEffect(() => {
    if (state.told) control.current?.dispatchEvent(new Event("input", { bubbles: true }));
  }, [state.told]);

  useEffect(() => {
    if (state.moved) control.current?.focus();
  }, [state.moved]);

  /* A form that was sent is emptied by React, and a list would lose its answer. */
  useEffect(() => {
    const form = control.current?.form;
    const keep = () =>
      setTimeout(() => {
        if (control.current) control.current.value = state.value;
      });
    form?.addEventListener("reset", keep);
    return () => form?.removeEventListener("reset", keep);
  }, [state.value]);

  return (
    <Frame name={NAME} copy={copy} span="half" error={useFieldError(NAME, error)}>
      {(aria) =>
        state.writing ? (
          <>
            <input
              {...aria}
              ref={control}
              name={NAME}
              autoComplete="shipping address-level3"
              maxLength={120}
              spellCheck={false}
              required
              className={styles.input}
              value={state.value}
              onChange={(event) => dispatch({ type: "set", value: event.target.value })}
            />
            {state.list ? (
              <button
                type="button"
                className={styles.swap}
                onClick={() => dispatch({ type: "choose" })}
              >
                {copy.back}
              </button>
            ) : null}
          </>
        ) : (
          <span className={styles.selectWrap}>
            <select
              {...aria}
              ref={control}
              name={NAME}
              autoComplete="shipping address-level3"
              required
              className={styles.select}
              value={state.value}
              onChange={(event) =>
                dispatch(
                  event.target.value === OTHER
                    ? { type: "write" }
                    : { type: "set", value: event.target.value },
                )
              }
            >
              <option value="">{copy.choose}</option>
              {state.list?.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
              <option value={OTHER}>{copy.other}</option>
            </select>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m4 6 4 4 4-4" />
            </svg>
          </span>
        )
      }
    </Frame>
  );
}
