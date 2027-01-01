"use client";

import { createContext, useContext, useState, type FormEvent, type ReactNode } from "react";

import { validateAddress, validateContact } from "@/domain/checkout/validate";

import type { IssueCode } from "@/domain/checkout";

const VALIDATORS = { contact: validateContact, shipping: validateAddress };

/** What the browser has checked so far: a code, or null for "this is fine". */
const Live = createContext<{
  checked: Readonly<Record<string, IssueCode | null>>;
  messages: Readonly<Record<IssueCode, string>> | null;
}>({ checked: {}, messages: null });

/**
 * A STEP'S FORM — a plain form post, with an answer while you type.
 *
 * The server action decides, with or without JavaScript. This adds two
 * courtesies, asking the SAME validator the action asks, so no rule exists
 * twice: a mistake is pointed out when its field is left (never while it is
 * being typed, and never for a field left empty), and a message goes away the
 * moment what it asked for is there.
 */
export function StepForm({
  action,
  step,
  messages,
  className,
  children,
}: {
  action: (form: FormData) => Promise<void>;
  step: keyof typeof VALIDATORS;
  messages: Readonly<Record<IssueCode, string>>;
  className?: string;
  children: ReactNode;
}) {
  const [checked, setChecked] = useState<Record<string, IssueCode | null>>({});

  const check = (event: FormEvent<HTMLFormElement>, leaving: boolean) => {
    const field = event.target as HTMLInputElement;
    if (!field.name) return;
    /* Emptied: nothing to check, so what the server said of it stands again. */
    if (!field.value) {
      setChecked((now) =>
        field.name in now
          ? Object.fromEntries(Object.entries(now).filter(([name]) => name !== field.name))
          : now,
      );
      return;
    }
    const marked = field.getAttribute("aria-invalid") === "true";
    if (!leaving && !marked) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const code = VALIDATORS[step](values).find((i) => i.field === field.name)?.code ?? null;
    /* While typing, a message is only ever taken away. */
    if (!leaving && code) return;
    setChecked((now) =>
      now[field.name] === code || (!code && !marked) ? now : { ...now, [field.name]: code },
    );
  };

  return (
    <form
      action={action}
      className={className}
      noValidate
      onInput={(event) => check(event, false)}
      onBlur={(event) => check(event, true)}
    >
      <Live.Provider value={{ checked, messages }}>{children}</Live.Provider>
    </form>
  );
}

/** The message a field shows: the browser's latest answer, else the server's. */
export function useFieldError(name: string, fromServer?: string | null): string | null {
  const { checked, messages } = useContext(Live);
  const code = checked[name];
  if (code === undefined || !messages) return fromServer ?? null;
  return code ? messages[code] : null;
}
