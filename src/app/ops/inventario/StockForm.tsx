"use client";

import { useState } from "react";

import { stockAction } from "@/server/ops/actions";

import { Submit } from "../client";
import styles from "../ops.module.css";

/**
 * WHAT HAPPENED IN THE WAREHOUSE, in a person's words.
 *
 * The inventory has two kinds of change (a count and an adjustment), signed
 * quantities and seven reasons. Someone opening a box should not need to know
 * that, so each choice below stands for one exact combination, and the form
 * posts the very fields `stockAction` has always read: `mode`, `reason` and
 * a signed `quantity`. The server checks everything again.
 */
interface Choice {
  id: string;
  title: string;
  hint: string;
  ask: string;
  mode: "count" | "adjustment";
  reason: string;
  sign: 1 | -1 | 0;
}

const COUNT: Choice = {
  id: "count",
  title: "Conté lo que hay",
  hint: "Escribes el total.",
  ask: "¿Cuántas unidades hay en total?",
  mode: "count",
  reason: "cycle_count",
  sign: 1,
};

const CHOICES: readonly Choice[] = [
  COUNT,
  {
    id: "receipt",
    title: "Llegó mercancía",
    hint: "Se suma a lo que hay.",
    ask: "¿Cuántas unidades llegaron?",
    mode: "adjustment",
    reason: "receipt",
    sign: 1,
  },
  {
    id: "damaged",
    title: "Se dañó",
    hint: "Se resta de lo que hay.",
    ask: "¿Cuántas unidades se dañaron?",
    mode: "adjustment",
    reason: "damaged",
    sign: -1,
  },
  {
    id: "expired",
    title: "Caducó",
    hint: "Se resta de lo que hay.",
    ask: "¿Cuántas unidades caducaron?",
    mode: "adjustment",
    reason: "expired",
    sign: -1,
  },
  {
    id: "return",
    title: "Regresó de un cliente",
    hint: "Se suma, si se puede volver a vender.",
    ask: "¿Cuántas unidades regresaron?",
    mode: "adjustment",
    reason: "return_restock",
    sign: 1,
  },
  {
    id: "correction",
    title: "Corregir un error",
    hint: "Suma, o resta con un signo menos.",
    ask: "¿Cuántas unidades corriges? (−3 resta tres)",
    mode: "adjustment",
    reason: "correction",
    sign: 0,
  },
];

const units = (n: number) => `${n} ${n === 1 ? "unidad" : "unidades"}`;

export interface StockLevel {
  onHand: number;
  reserved: number;
}

export function StockForm({
  variantId,
  level,
  lots,
  formKey,
}: {
  variantId: string;
  /** Null when nobody has counted this product yet. */
  level: StockLevel | null;
  lots: readonly string[];
  /** The idempotency key: a double submit records one change. */
  formKey: string;
}) {
  const [choice, setChoice] = useState<Choice>(COUNT);
  const [raw, setRaw] = useState("");

  const typed = Number(raw);
  const valid =
    raw.trim() !== "" &&
    Number.isInteger(typed) &&
    (choice.sign === 0 ? typed !== 0 : choice.mode === "count" ? typed >= 0 : typed > 0);
  const quantity = choice.sign === -1 ? -typed : typed;
  const after = choice.mode === "count" ? quantity : (level?.onHand ?? 0) + quantity;
  /* The server's own rule (`canLeave`): below zero only on the way back up. */
  const short = valid && after < 0 && after <= (level?.onHand ?? 0);
  const free = after - (level?.reserved ?? 0);
  const reason = choice.mode === "count" && !level ? "initial_count" : choice.reason;

  return (
    <form action={stockAction} className={styles.form}>
      <input type="hidden" name="key" value={formKey} />
      <input type="hidden" name="variantId" value={variantId} />
      <input type="hidden" name="mode" value={choice.mode} />
      <input type="hidden" name="reason" value={reason} />
      {/* Never an empty string: the server would read it as zero units. */}
      <input type="hidden" name="quantity" value={valid ? quantity : "sin-cantidad"} />

      {level ? (
        <fieldset className={styles.choices}>
          <legend className={styles.labelText}>¿Qué pasó?</legend>
          {CHOICES.map((c) => (
            <label key={c.id} className={styles.choice}>
              <input
                type="radio"
                name="que"
                value={c.id}
                checked={c.id === choice.id}
                onChange={() => setChoice(c)}
              />
              <span className={styles.choiceTitle}>{c.title}</span>
              <span className={styles.choiceHint}>{c.hint}</span>
            </label>
          ))}
        </fieldset>
      ) : (
        <p className={styles.sentence}>
          Nadie ha contado este producto, así que la tienda lo ofrece con envío normal aunque no
          haya. Cuéntalo, aunque sea cero: sin unidades, se vende sobre pedido.
        </p>
      )}

      <label className={styles.label}>
        <span className={styles.labelText}>{choice.ask}</span>
        <input
          type="number"
          step={1}
          min={choice.sign === 0 ? undefined : choice.mode === "count" ? 0 : 1}
          required
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          className={styles.input}
          style={{ maxInlineSize: "12rem" }}
          autoComplete="off"
        />
      </label>

      <p className={styles.outcome} data-tone={short ? "bad" : undefined} aria-live="polite">
        {!valid ? (
          level ? (
            `Ahora hay ${units(level.onHand)}.`
          ) : (
            "Todavía no hay un conteo."
          )
        ) : short ? (
          `No se puede: solo hay ${units(level?.onHand ?? 0)}.`
        ) : (
          <>
            {level ? `Hay ${level.onHand} → quedarán ` : "Quedarán "}
            <strong>{units(after)}</strong>
            {level && level.reserved > 0
              ? free < 0
                ? `. Los pedidos necesitan ${level.reserved}: ${free === -1 ? "falta 1" : `faltan ${-free}`}.`
                : `, ${free} para vender (${level.reserved} ${level.reserved === 1 ? "apartada" : "apartadas"}).`
              : "."}
          </>
        )}
      </p>

      <div className={styles.formRow}>
        {lots.length > 0 ? (
          <label className={styles.label}>
            <span className={styles.labelText}>Lote (opcional)</span>
            <select name="lotId" className={styles.select}>
              <option value="">Sin indicar</option>
              {lots.map((id) => (
                <option key={id} value={id}>
                  {id}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <label className={styles.label}>
          <span className={styles.labelText}>Nota (opcional)</span>
          <input name="note" className={styles.input} maxLength={300} />
        </label>
      </div>
      <div>
        <Submit className={styles.button} disabled={short}>
          Guardar
        </Submit>
      </div>
    </form>
  );
}
