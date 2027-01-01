"use client";

import { useFormStatus } from "react-dom";

import styles from "./SubmitButton.module.css";

import type { ReactNode } from "react";

/**
 * THE ONE ACTION THAT ENDS A STEP. While the server answers it says what is
 * happening and takes no second press.
 */
export function SubmitButton({
  children,
  busy,
  disabled = false,
  secondary = false,
}: {
  children: ReactNode;
  busy: string;
  disabled?: boolean;
  secondary?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={styles.submit}
      data-secondary={secondary ? "" : undefined}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
    >
      {pending ? busy : children}
    </button>
  );
}
