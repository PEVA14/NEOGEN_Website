"use client";

import { useLinkStatus } from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef } from "react";
import { useFormStatus } from "react-dom";

import styles from "./ops.module.css";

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
  disabled = false,
  name,
  value,
}: {
  children: React.ReactNode;
  className?: string;
  variant?: "quiet" | "danger";
  size?: "small";
  label?: string;
  disabled?: boolean;
  name?: string;
  value?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={className}
      data-variant={variant}
      data-size={size}
      aria-label={label}
      disabled={pending || disabled}
      name={name}
      value={value}
    >
      {pending ? "Un momento…" : children}
    </button>
  );
}

/**
 * A CONSEQUENTIAL ACTION ASKS ONCE, IN A WINDOW OF ITS OWN: what will happen,
 * and two buttons named for what they do. Use it inside the action's `<form>`.
 *
 * Only the window's own button sends `confirm=yes`, and the server refuses the
 * action without it, so a stray click, a double click or a form replayed by
 * hand does nothing. Without JavaScript there is no window: a required
 * checkbox takes its place.
 */
export function ConfirmSubmit({
  label,
  title,
  children,
  confirm,
  back = "No, volver",
  className,
  variant,
  size,
}: {
  /** The button on the page. */
  label: React.ReactNode;
  /** The question. */
  title: string;
  /** What will happen. */
  children?: React.ReactNode;
  /** The window's button: the act itself, never "Aceptar". */
  confirm: string;
  back?: string;
  className?: string;
  variant?: "quiet" | "danger";
  size?: "small";
}) {
  const { pending } = useFormStatus();
  const dialog = useRef<HTMLDialogElement>(null);
  const sent = useRef(false);
  const titleId = useId();

  /* The page that answers may be this same one: close when the act is done. */
  useEffect(() => {
    if (pending) sent.current = true;
    else if (sent.current) {
      sent.current = false;
      dialog.current?.close();
    }
  }, [pending]);

  return (
    <>
      <noscript>
        <label className={styles.check}>
          <input type="checkbox" name="confirm" value="yes" required />
          {title} {confirm}
        </label>
      </noscript>
      <button
        type="submit"
        className={className}
        data-variant={variant}
        data-size={size}
        disabled={pending}
        aria-haspopup="dialog"
        onClick={(event) => {
          event.preventDefault();
          /* What is missing in the form is said before asking anything. */
          if (event.currentTarget.form?.reportValidity() === false) return;
          dialog.current?.showModal();
        }}
      >
        {pending ? "Un momento…" : label}
      </button>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget && !pending) event.currentTarget.close();
        }}
      >
        <div className={styles.dialogBody}>
          <h2 id={titleId} className={styles.dialogTitle}>
            {title}
          </h2>
          {children ? <div className={styles.dialogText}>{children}</div> : null}
          <div className={styles.dialogActions}>
            <button
              type="button"
              className={styles.button}
              data-variant="quiet"
              disabled={pending}
              autoFocus
              onClick={() => dialog.current?.close()}
            >
              {back}
            </button>
            <button
              type="submit"
              name="confirm"
              value="yes"
              className={styles.button}
              data-variant={variant === "danger" ? "danger" : undefined}
              disabled={pending}
            >
              {pending ? "Un momento…" : confirm}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}

/**
 * THE END OF A WINDOW'S FORM: go back, or do it. The window has already said
 * what will happen, so this button is the confirmation the server asks for
 * (`confirm=yes`). The disabled button before it is the form's default one:
 * pressing Enter on a choice must not do the thing by itself.
 */
export function SheetActions({
  label,
  variant,
  back = "Volver",
}: {
  /** The act itself, never "Aceptar". */
  label: string;
  variant?: "danger";
  back?: string;
}) {
  const { pending } = useFormStatus();
  const row = useRef<HTMLDivElement>(null);
  const sent = useRef(false);

  /* The page that answers is this same one: close when the act is done. */
  useEffect(() => {
    if (pending) sent.current = true;
    else if (sent.current) {
      sent.current = false;
      row.current?.closest("dialog")?.close();
    }
  }, [pending]);

  return (
    <div ref={row} className={styles.sheetActions}>
      <button type="submit" disabled hidden aria-hidden="true" tabIndex={-1} />
      <button
        type="button"
        className={styles.button}
        data-variant="quiet"
        data-close
        disabled={pending}
      >
        {back}
      </button>
      <button
        type="submit"
        name="confirm"
        value="yes"
        className={styles.button}
        data-variant={variant}
        disabled={pending}
      >
        {pending ? "Un momento…" : label}
      </button>
    </div>
  );
}

/** Inside a section's link: says the page is on its way, from the first moment. */
export function NavLabel({ children }: { children: React.ReactNode }) {
  const { pending } = useLinkStatus();
  return (
    <span className={styles.navLabel} data-pending={pending || undefined}>
      {children}
    </span>
  );
}

/** A selector that goes where it says as soon as it changes. */
export function AutoSelect(props: React.ComponentProps<"select">) {
  return <select {...props} onChange={(event) => event.currentTarget.form?.requestSubmit()} />;
}

/**
 * OPEN WHAT A LINK POINTS AT. Rare actions live in windows (`Sheet`) and in
 * closed folds: a link to a window opens it, and if an anchor is a fold, or is
 * inside one, it is opened and brought into view. One listener for the page, so
 * the windows themselves need no code. Without JavaScript the browser shows a
 * window by its own anchor (`:target`, in the stylesheet).
 */
export function RevealTarget() {
  const pathname = usePathname();
  const search = useSearchParams();
  useEffect(() => {
    document.documentElement.dataset.js = "true";
    const show = (dialog: HTMLDialogElement) => {
      if (dialog.open) return;
      dialog.showModal();
      dialog.scrollTop = 0;
      dialog.querySelector<HTMLElement>("h2")?.focus();
    };
    const click = (event: MouseEvent) => {
      const from = event.target;
      if (!(from instanceof Element)) return;
      if (from instanceof HTMLDialogElement && from.matches("[data-sheet]")) {
        from.close();
        return;
      }
      const closes = from.closest("[data-close]");
      if (closes) {
        event.preventDefault();
        closes.closest("dialog")?.close();
        return;
      }
      const link = from.closest<HTMLAnchorElement>('a[href^="#"]');
      const target = link && document.getElementById(link.hash.slice(1));
      if (target instanceof HTMLDialogElement) {
        event.preventDefault();
        show(target);
      }
    };
    /* These links act as buttons, so the space bar works on them too. */
    const key = (event: KeyboardEvent) => {
      if (event.key !== " " || !(event.target instanceof HTMLAnchorElement)) return;
      if (event.target.getAttribute("role") !== "button") return;
      event.preventDefault();
      event.target.click();
    };
    document.addEventListener("click", click);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("click", click);
      document.removeEventListener("keydown", key);
    };
  }, []);
  useEffect(() => {
    const reveal = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      if (target instanceof HTMLDialogElement) {
        if (!target.open) target.showModal();
        return;
      }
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
