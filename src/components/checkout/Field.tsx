"use client";

import { FocusOnMount } from "./FocusOnMount";
import { useFieldError } from "./StepForm";

import styles from "./Field.module.css";

import type { ReactNode } from "react";

/**
 * CHECKOUT FORM PRIMITIVES.
 *
 * Plain HTML controls inside a plain `<form>`. They render on the server and
 * work without JavaScript; validation happens in the server action and its
 * result comes back as the next render. `StepForm` adds an answer while the
 * form is being filled in, from the same validator.
 *
 * THE LABEL NEVER MOVES. It stands above its box at full size, before, during
 * and after typing, so a filled form can be checked at a glance. Optional
 * fields say so; the rest are needed.
 *
 * ERROR ASSOCIATION IS THE POINT OF THIS FILE.
 * --------------------------------------------
 * A message sitting visually below an input is not connected to it for anyone
 * using a screen reader. So each field wires two things:
 *
 *   `aria-invalid` — states the condition, not just its colour.
 *   `aria-describedby` — points at the message AND the hint, so both are
 *     announced when focus lands, in that order.
 *   `aria-errormessage` is deliberately NOT used: support is still uneven, and
 *     `describedby` is announced reliably everywhere today.
 *
 * COLOUR IS NEVER THE ONLY SIGNAL. The invalid box's edge thickens, the
 * message is text with a mark, and `aria-invalid` carries it programmatically.
 */
export interface FieldCopy {
  label: string;
  hint?: string;
  /** "opcional" — only on a field that may be left empty. */
  optional?: string;
}

interface BaseFieldProps {
  name: string;
  copy: FieldCopy;
  /** Localized message, already resolved from the issue code. Null when valid. */
  error?: string | null;
  defaultValue?: string;
  required?: boolean;
  /** Of six columns; a phone folds them (see the CSS). */
  span?: "full" | "half" | "third" | "twoThirds";
  autoComplete?: string;
}

const ids = (name: string) => ({
  input: `f-${name}`,
  hint: `f-${name}-hint`,
  error: `f-${name}-error`,
});

export function Frame({
  name,
  copy,
  error,
  span = "full",
  children,
}: Pick<BaseFieldProps, "name" | "copy" | "span"> & {
  error: string | null;
  children: (aria: {
    id: string;
    "aria-invalid": true | undefined;
    "aria-describedby": string | undefined;
  }) => ReactNode;
}) {
  const id = ids(name);
  const described = [error ? id.error : null, copy.hint ? id.hint : null].filter(Boolean).join(" ");
  return (
    <div className={styles.field} data-span={span} data-invalid={error ? "true" : undefined}>
      <label className={styles.label} htmlFor={id.input}>
        {copy.label}
        {copy.optional ? <span className={styles.optional}> ({copy.optional})</span> : null}
      </label>
      {children({
        id: id.input,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": described || undefined,
      })}
      {error ? (
        <p className={styles.error} id={id.error}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM8 4.6v4.2m0 2.4v.1" />
          </svg>
          {error}
        </p>
      ) : null}
      {copy.hint ? (
        <p className={styles.hint} id={id.hint}>
          {copy.hint}
        </p>
      ) : null}
    </div>
  );
}

export function Field({
  name,
  copy,
  error,
  defaultValue,
  required,
  span,
  autoComplete,
  type = "text",
  inputMode,
  maxLength,
  autoCapitalize,
}: BaseFieldProps & {
  type?: "text" | "email" | "tel";
  inputMode?: "text" | "email" | "tel" | "numeric";
  maxLength?: number;
  autoCapitalize?: "none" | "words" | "characters";
}) {
  return (
    <Frame name={name} copy={copy} span={span} error={useFieldError(name, error)}>
      {(aria) => (
        <input
          {...aria}
          name={name}
          type={type}
          inputMode={inputMode}
          maxLength={maxLength}
          autoComplete={autoComplete}
          autoCapitalize={autoCapitalize}
          spellCheck={false}
          defaultValue={defaultValue}
          required={required}
          className={styles.input}
        />
      )}
    </Frame>
  );
}

export function SelectField({
  name,
  copy,
  error,
  defaultValue,
  required,
  span,
  autoComplete,
  options,
  placeholder,
}: BaseFieldProps & {
  options: readonly { value: string; label: string }[];
  placeholder: string;
}) {
  return (
    <Frame name={name} copy={copy} span={span} error={useFieldError(name, error)}>
      {(aria) => (
        <span className={styles.selectWrap}>
          <select
            {...aria}
            name={name}
            autoComplete={autoComplete}
            defaultValue={defaultValue ?? ""}
            required={required}
            className={styles.select}
          >
            {/* An empty first option rather than a pre-selected state: guessing
                someone's state is worse than asking, and a silently wrong
                default is the kind of error nobody re-reads. */}
            <option value="">{placeholder}</option>
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="m4 6 4 4 4-4" />
          </svg>
        </span>
      )}
    </Frame>
  );
}

export function TextareaField({
  name,
  copy,
  error,
  defaultValue,
  span,
  maxLength,
}: BaseFieldProps & { maxLength?: number }) {
  return (
    <Frame name={name} copy={copy} span={span} error={useFieldError(name, error)}>
      {(aria) => (
        <textarea
          {...aria}
          name={name}
          rows={2}
          maxLength={maxLength}
          defaultValue={defaultValue}
          className={styles.textarea}
        />
      )}
    </Frame>
  );
}

/**
 * A summary of everything wrong, above the form.
 *
 * `role="alert"` so it is announced when the step re-renders after a failed
 * submit — without it, a customer who cannot see the page gets a silent
 * reload and no idea why they are still on the same step. Each entry links to
 * its field, which is the only fast way to fix a long form by keyboard.
 */
export function ErrorSummary({
  title,
  entries,
}: {
  title: string;
  entries: readonly { field: string; label: string; message: string }[];
}) {
  if (entries.length === 0) return null;
  return (
    <div className={styles.summary} role="alert" id="checkout-errors" tabIndex={-1}>
      <FocusOnMount targetId="checkout-errors" />
      <p className={styles.summaryTitle}>{title}</p>
      <ul className={styles.summaryList}>
        {entries.map((entry) => (
          <li key={entry.field}>
            <a href={`#${ids(entry.field).input}`}>
              <strong>{entry.label}</strong>: {entry.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
