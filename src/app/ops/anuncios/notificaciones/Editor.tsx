"use client";

import { useActionState, useState } from "react";

import { ACTIVITY, eligible, FACTS, NOTICE_LIMITS, publicNotices } from "@/domain/notices";
import { saveNoticesAction } from "@/server/ops/notices";

import { ConfirmSubmit, Submit } from "../../client";
import panel from "../../ops.module.css";
import styles from "./notificaciones.module.css";
import { Preview } from "./Preview";

import type {
  ActivityKind,
  NoticeCatalogue,
  NoticeCopy,
  NoticeKind,
  NoticeSettings,
} from "@/domain/notices";
import type { ProductDemand } from "@/domain/order";

const KIND: Record<NoticeKind, { label: string; hint: string }> = {
  popular: {
    label: "Entre los 5 más pedidos",
    hint: "Para los cinco productos con más pedidos en 30 días.",
  },
  month: {
    label: "Pedidos del mes",
    hint: "Redondeados hacia abajo: 47 pedidos se leen «Más de 40».",
  },
  recent: {
    label: "Pedido reciente",
    hint: "Cuándo fue el último, si tiene menos de dos días. Nunca dice quién compró.",
  },
  shipping: { label: "Envío incluido", hint: "A todo México." },
  gift: { label: "Agua de regalo", hint: "Bacteriostática, con cada producto." },
  range: { label: "Tamaño del catálogo", hint: "Cuántos compuestos y presentaciones hay hoy." },
};

const MIN_LABEL: Record<ActivityKind, string> = {
  popular: "Mínimo de pedidos en 30 días",
  month: "Mínimo de pedidos en 30 días",
  recent: "Mínimo de pedidos en 7 días",
};

const REFUSED = {
  confirm_required: "No se guardó: confirma que quieres encenderlas.",
  conflict: "No se guardó: alguien cambió esto mientras tanto. Recarga la página para verlo.",
  unavailable:
    "No se guardó: la base de datos no respondió. Si sigue pasando, avisa a quien administra el sitio.",
} as const;

/** The form on one side, what it does on the other. */
export function Editor({
  saved,
  version,
  demand,
  catalogue,
  copy,
  now,
}: {
  saved: NoticeSettings;
  version: number;
  /** Null when the orders could not be read. */
  demand: ProductDemand[] | null;
  catalogue: NoticeCatalogue;
  copy: Record<"es" | "en", NoticeCopy>;
  now: number;
}) {
  const [s, setS] = useState(saved);
  const [state, action] = useActionState(saveNoticesAction, { fields: [], form: null, at: 0 });

  const listed = (demand ?? []).filter((d) => Object.hasOwn(catalogue.products, d.slug));
  const over = eligible(s, listed, now);
  const shown = { ...s, enabled: true };
  const real = {
    es: publicNotices(shown, demand, catalogue, copy.es, now),
    en: publicNotices(shown, demand, catalogue, copy.en, now),
  };

  const flip = (kind: NoticeKind) => setS({ ...s, on: { ...s.on, [kind]: !s.on[kind] } });
  const wrong = (field: string) => state.fields.includes(field);
  const range = (name: string, limits: { from: number; to: number }) => ({
    type: "number" as const,
    name,
    min: limits.from,
    max: limits.to,
    required: true,
    inputMode: "numeric" as const,
    className: `${panel.input} ${panel.inputNarrow}`,
    "aria-invalid": wrong(name) || undefined,
  });

  const today = (kind: ActivityKind): string => {
    if (!s.on[kind]) return "Apagada.";
    if (demand === null) return "No se pudieron leer los pedidos. Mientras tanto no sale.";
    const names = over
      .filter((e) => e.kinds.includes(kind))
      .map((e) => catalogue.products[e.demand.slug].name);
    if (names.length === 0) return "Hoy no sale: ningún producto cumple todavía.";
    const first = names.slice(0, 3).join(", ");
    return `Hoy sale en ${first}${names.length > 3 ? ` y ${names.length - 3} más` : ""}.`;
  };

  return (
    <div className={styles.editor}>
      <form action={action} className={styles.fields}>
        <input type="hidden" name="version" value={version} />
        {state.form || state.fields.length > 0 ? (
          <p key={state.at} className={panel.flash} data-tone="error" role="alert">
            {state.form
              ? REFUSED[state.form]
              : "No se guardó: revisa los números marcados. Alguno está fuera de sus límites."}
          </p>
        ) : null}

        <section className={panel.panel}>
          <label className={styles.master}>
            <span>
              <strong>Mostrar notificaciones en la tienda</strong>
              <span className={styles.hint}>
                {s.enabled
                  ? saved.enabled
                    ? "Encendidas: la tienda las muestra."
                    : "Se encenderán al guardar."
                  : saved.enabled
                    ? "Se apagarán al guardar."
                    : "Apagadas: la tienda no muestra ninguna."}
              </span>
            </span>
            <input
              type="checkbox"
              role="switch"
              name="enabled"
              value="yes"
              className={styles.switch}
              checked={s.enabled}
              onChange={() => setS({ ...s, enabled: !s.enabled })}
            />
          </label>
        </section>

        <section className={panel.panel} aria-labelledby="orders-title">
          <h2 id="orders-title" className={panel.panelTitle}>
            Sobre los pedidos
          </h2>
          <p className={panel.panelDescription}>
            Salen de pedidos pagados. No cuentan las pruebas, los reembolsos ni las cancelaciones.
          </p>
          <ul className={styles.rows}>
            {ACTIVITY.map((kind) => (
              <li key={kind} className={styles.row}>
                <Kind kind={kind} on={s.on[kind]} flip={flip} />
                <label className={styles.number}>
                  <span>{MIN_LABEL[kind]}</span>
                  <input
                    {...range(`min.${kind}`, NOTICE_LIMITS.min)}
                    defaultValue={saved.min[kind]}
                    onChange={(event) => {
                      const n = event.target.valueAsNumber;
                      if (Number.isInteger(n) && n >= NOTICE_LIMITS.min.from) {
                        setS({ ...s, min: { ...s.min, [kind]: n } });
                      }
                    }}
                  />
                </label>
                <p className={styles.today}>{today(kind)}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={panel.panel} aria-labelledby="shop-title">
          <h2 id="shop-title" className={panel.panelTitle}>
            Sobre la tienda
          </h2>
          <ul className={styles.rows}>
            {FACTS.map((kind) => (
              <li key={kind} className={styles.row}>
                <Kind kind={kind} on={s.on[kind]} flip={flip} />
              </li>
            ))}
          </ul>
        </section>

        <section className={panel.panel} aria-labelledby="when-title">
          <h2 id="when-title" className={panel.panelTitle}>
            Dónde y cuánto tiempo
          </h2>
          <div className={panel.panelBody}>
            <fieldset className={styles.radios}>
              <legend>Lugar</legend>
              {(
                [
                  ["bottom", "Abajo"],
                  ["top", "Arriba"],
                ] as const
              ).map(([value, label]) => (
                <label key={value}>
                  <input
                    type="radio"
                    name="position"
                    value={value}
                    checked={s.position === value}
                    onChange={() => setS({ ...s, position: value })}
                  />
                  {label}
                </label>
              ))}
            </fieldset>
            <label className={styles.number}>
              <span>
                Segundos a la vista{" "}
                <span className={styles.limits}>
                  ({NOTICE_LIMITS.stay.from} a {NOTICE_LIMITS.stay.to})
                </span>
              </span>
              <input {...range("stay", NOTICE_LIMITS.stay)} defaultValue={saved.stay} />
            </label>
            <label className={styles.number}>
              <span>
                Segundos entre una y otra{" "}
                <span className={styles.limits}>
                  ({NOTICE_LIMITS.gap.from} a {NOTICE_LIMITS.gap.to})
                </span>
              </span>
              <input {...range("gap", NOTICE_LIMITS.gap)} defaultValue={saved.gap} />
            </label>
          </div>
        </section>

        <div className={styles.save}>
          {s.enabled && !saved.enabled ? (
            <ConfirmSubmit
              className={panel.button}
              label="Guardar y encender"
              title="¿Encender las notificaciones en la tienda?"
              confirm="Encender"
            >
              <p>
                Todos los visitantes las verán en la portada y en los productos. Solo dicen datos
                verdaderos, y puedes apagarlas cuando quieras.
              </p>
            </ConfirmSubmit>
          ) : (
            <Submit className={panel.button}>Guardar</Submit>
          )}
        </div>
      </form>

      <div className={styles.side}>
        <Preview real={real} position={s.position} catalogue={catalogue} />
      </div>
    </div>
  );
}

function Kind({
  kind,
  on,
  flip,
}: {
  kind: NoticeKind;
  on: boolean;
  flip: (kind: NoticeKind) => void;
}) {
  return (
    <label className={styles.kind}>
      <span>
        <strong>{KIND[kind].label}</strong>
        <span className={styles.hint}>{KIND[kind].hint}</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        name={`on.${kind}`}
        value="yes"
        className={styles.switch}
        checked={on}
        onChange={() => flip(kind)}
      />
    </label>
  );
}
