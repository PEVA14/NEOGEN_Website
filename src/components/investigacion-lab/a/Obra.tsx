"use client";

import { useState } from "react";

import s from "./ficha.module.css";

/**
 * RETATRUTIDE: one peptide, three receptors. Turning the lamp to one of them
 * says what the cited text reports about THAT receptor and nothing else.
 */
export const LUCES = [
  {
    id: "0", corto: "GIP", nombre: "Receptor de GIP",
    texto: ["En el laboratorio, fuera de un organismo, es el receptor donde su actividad fue mayor.", "En ratones con obesidad, los autores atribuyen a este receptor y al de GLP-1 que comieran menos."],
  },
  {
    id: "1", corto: "GLP-1", nombre: "Receptor de GLP-1",
    texto: ["En el laboratorio, su actividad aquí fue equilibrada con la del receptor de glucagón.", "En ratones con obesidad, los autores atribuyen a este receptor y al de GIP que comieran menos."],
  },
  {
    id: "2", corto: "Glucagón", nombre: "Receptor de glucagón",
    texto: ["En el laboratorio, su actividad aquí fue equilibrada con la del receptor de GLP-1.", "En ratones con obesidad, los autores atribuyen a este receptor un mayor gasto de energía."],
  },
];

export function Obra({ nombre, resumen }: { nombre: string; resumen: string }) {
  const [luz, setLuz] = useState<string | null>(null);
  const l = LUCES.find((x) => x.id === luz);
  const pan = luz === null ? 0 : (1 - Number(luz)) * 19.26;
  return (
    <section className={s.obra} data-noche={l ? "" : undefined} aria-label="La pieza">
      {/* On a phone the picture is wider than the screen, so the lamp also brings its receptor to the middle. */}
      <div className={s.lamina} style={{ "--pan": `clamp(calc((100vw - 100%) / 2), ${pan}%, calc((100% - 100vw) / 2))` } as React.CSSProperties}>
        {["sol", "0", "1", "2"].map((v) => (
          // eslint-disable-next-line @next/next/no-img-element -- four exposures of one plate, stacked
          <img key={v} src={`/investigacion-lab/tres-${v}.webp`} alt={v === "sol" ? "Tres receptores de yeso con un péptido azul en cada uno, sobre un muro al sol. Esquema." : ""} data-ve={(luz ?? "sol") === v ? "" : undefined} fetchPriority={v === "sol" ? "high" : undefined} />
        ))}
      </div>
      <div className={s.nombre}>
        <h1>{nombre}</h1>
        <p>{resumen}</p>
      </div>
      <div className={s.placa} aria-live="polite">
        {l ? (
          <><h2>{l.nombre}</h2>{l.texto.map((t) => <p key={t}>{t}</p>)}<p>Coskun y otros, 2022. Células y ratones.</p></>
        ) : (
          <><h2>Una cadena, tres receptores</h2><p>Un receptor reconoce una molécula concreta y responde al unirse a ella. Este péptido activa tres.</p><p>Enciende la luz sobre uno para ver qué se reporta de él.</p></>
        )}
      </div>
      <div className={s.luces}>
        <div role="group" aria-label="Elegir la luz">
          <button type="button" aria-pressed={luz === null} onClick={() => setLuz(null)}>De día</button>
          {LUCES.map((x) => <button key={x.id} type="button" aria-pressed={luz === x.id} onClick={() => setLuz(x.id)}>{x.corto}</button>)}
        </div>
      </div>
    </section>
  );
}
