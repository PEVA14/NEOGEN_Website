"use client";

import { useState } from "react";

import { NoticeLedge } from "@/components/notices/NoticeLedge";

import panel from "../../ops.module.css";
import { shuffle, simulated, START } from "./simulate";
import styles from "./notificaciones.module.css";

import type { NoticeCatalogue, NoticePosition, PublicNotice } from "@/domain/notices";
import type { SimulatedNumbers } from "./simulate";

const NUMBERS = [
  { key: "minutes", label: "Minutos desde el último pedido" },
  { key: "viewers", label: "Personas viendo ahora" },
  { key: "orders", label: "Pedidos del mes" },
] as const;

/** A choice between two or three, as buttons. */
export function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <div className={styles.choice} role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={o.id === value}
          onClick={() => onChange(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/**
 * HOW THEY LOOK, on a drawing of a product page, with the storefront's own
 * piece. Two sources, never mixed: what the shop can say today with this form,
 * or invented numbers, each marked as such.
 */
export function Preview({
  real,
  position,
  catalogue,
}: {
  real: Record<"es" | "en", PublicNotice[]>;
  position: NoticePosition;
  catalogue: NoticeCatalogue;
}) {
  const [source, setSource] = useState<"simulated" | "real">("simulated");
  const [screen, setScreen] = useState<"desk" | "phone">("desk");
  const [locale, setLocale] = useState<"es" | "en">("es");
  const [numbers, setNumbers] = useState<SimulatedNumbers>(START);
  const [at, setAt] = useState(0);

  const invented = source === "simulated";
  const list = invented
    ? simulated(numbers, locale).map((s) => ({
        ...s,
        image: catalogue.products[s.product]?.image ?? catalogue.images.shipping,
      }))
    : real[locale];
  const notice = list.length > 0 ? list[at % list.length] : null;

  return (
    <section className={panel.panel} aria-labelledby="preview-title">
      <header className={panel.panelHead}>
        <h2 id="preview-title" className={panel.panelTitle}>
          Vista previa
        </h2>
      </header>
      <div className={panel.panelBody}>
        <Choice
          label="Qué números usa la vista previa"
          options={[
            { id: "simulated", label: "Números simulados" },
            { id: "real", label: "Como en la tienda" },
          ]}
          value={source}
          onChange={(id) => {
            setSource(id);
            setAt(0);
          }}
        />
        <p className={panel.panelDescription}>
          {invented
            ? "Números inventados para ver el diseño. No se guardan y la tienda nunca los muestra."
            : "Lo que la tienda puede decir hoy con estas opciones. Son datos verdaderos."}
        </p>

        {invented ? (
          <div className={styles.numbers}>
            {NUMBERS.map(({ key, label }, i) => (
              <label key={key} className={styles.number}>
                <span>{label}</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={99999}
                  className={`${panel.input} ${panel.inputNarrow}`}
                  value={numbers[key]}
                  onChange={(event) => {
                    const n = Math.floor(Number(event.target.value));
                    setNumbers({ ...numbers, [key]: Math.min(99999, Math.max(1, n || 1)) });
                    setAt(i);
                  }}
                />
              </label>
            ))}
            <button
              type="button"
              className={panel.button}
              data-variant="quiet"
              onClick={() => setNumbers(shuffle())}
            >
              Números al azar
            </button>
          </div>
        ) : null}

        <div className={styles.screenBar}>
          <Choice
            label="Pantalla"
            options={[
              { id: "desk", label: "Computadora" },
              { id: "phone", label: "Teléfono" },
            ]}
            value={screen}
            onChange={setScreen}
          />
          <Choice
            label="Idioma"
            options={[
              { id: "es", label: "ES" },
              { id: "en", label: "EN" },
            ]}
            value={locale}
            onChange={setLocale}
          />
        </div>

        <div className={styles.shop} data-screen={screen} data-position={position}>
          <div className={styles.shopPage} aria-hidden="true">
            <span className={styles.shopBar}>NEOGEN</span>
            <div className={styles.shopPicture}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={catalogue.products.bpc157?.image ?? catalogue.images.shipping} alt="" />
            </div>
            <div className={styles.shopWords}>
              <span className={styles.shopName}>BPC157</span>
              <span className={styles.shopLine} />
              <span className={styles.shopLine} />
              <span className={styles.shopButton} />
            </div>
          </div>
          {notice ? (
            <div className={styles.shopNotice}>
              <NoticeLedge
                key={`${notice.id}.${at}`}
                title={notice.title}
                text={notice.text}
                image={notice.image}
                closeLabel="Pasar a la siguiente"
                onClose={() => setAt(at + 1)}
                mark={invented ? <span className={styles.mark}>Simulado</span> : undefined}
              />
            </div>
          ) : null}
        </div>

        {notice ? (
          <button
            type="button"
            className={panel.button}
            data-variant="quiet"
            onClick={() => setAt(at + 1)}
          >
            Ver la siguiente ({(at % list.length) + 1} de {list.length})
          </button>
        ) : (
          <p className={panel.panelDescription}>Con estas opciones no hay nada que mostrar.</p>
        )}
      </div>
    </section>
  );
}
