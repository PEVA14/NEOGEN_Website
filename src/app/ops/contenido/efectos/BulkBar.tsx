"use client";

import { useEffect, useRef, useState } from "react";

import styles from "../../ops.module.css";
import local from "./effects.module.css";

/* The row checkboxes on the list page name this id. */
const FORM = "bulk-status";
const boxes = () =>
  Array.from(
    document.querySelectorAll<HTMLInputElement>(
      `input[form="${FORM}"][name="slug"]:not(:disabled)`,
    ),
  );

/**
 * BULK STATUS — the bar above the list. The row checkboxes belong to this
 * form through their `form` attribute, so the table stays a plain table.
 * Works without JavaScript too; the script only adds "select all" and the
 * running count.
 */
export function BulkBar({
  action,
  vista,
  q,
}: {
  action: (form: FormData) => Promise<void>;
  vista: string;
  q: string;
}) {
  const [selected, setSelected] = useState(0);
  const [total, setTotal] = useState(0);
  /* Without JavaScript the count never arrives, so the buttons stay. */
  const [ready, setReady] = useState(false);
  const all = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const sync = () => {
      const list = boxes();
      const on = list.filter((b) => b.checked).length;
      setSelected(on);
      setTotal(list.length);
      setReady(true);
      if (all.current) {
        all.current.checked = list.length > 0 && on === list.length;
        all.current.indeterminate = on > 0 && on < list.length;
      }
    };
    sync();
    document.addEventListener("change", sync);
    return () => document.removeEventListener("change", sync);
  }, []);

  const toggleAll = (checked: boolean) => {
    for (const b of boxes()) b.checked = checked;
    document.dispatchEvent(new Event("change"));
  };

  return (
    <form id={FORM} action={action} className={local.bulkBar} aria-label="Cambiar estado en bloque">
      {vista ? <input type="hidden" name="vista" value={vista} /> : null}
      {q ? <input type="hidden" name="q" value={q} /> : null}
      <label className={styles.check}>
        <input
          ref={all}
          type="checkbox"
          disabled={total === 0}
          onChange={(e) => toggleAll(e.target.checked)}
        />
        Seleccionar todos los de esta vista ({total})
      </label>
      <span className={styles.muted} role="status">
        {ready && selected === 0
          ? "Marca uno o varios para aprobarlos juntos."
          : `${selected} seleccionado${selected === 1 ? "" : "s"}`}
      </span>
      <span className={local.bulkActions} hidden={ready && selected === 0}>
        <button type="submit" name="status" value="approved" className={styles.button}>
          Aprobar seleccionados
        </button>
        <button
          type="submit"
          name="status"
          value="draft"
          className={styles.button}
          data-variant="quiet"
        >
          Pasar a borrador
        </button>
      </span>
    </form>
  );
}
