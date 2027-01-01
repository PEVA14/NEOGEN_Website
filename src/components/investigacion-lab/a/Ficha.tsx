import Link from "next/link";

import { MODELO, QUE_SIGNIFICA, ruta, type Afirmacion, type FichaLab, type Modelo } from "../tipos";
import s from "./ficha.module.css";
import { Obra } from "./Obra";

const SALAS = ["metabolic", "tissue-repair", "neuro-endocrine", "immune", "cellular"];

function Tarjeta({ a, f }: { a: Afirmacion; f: FichaLab }) {
  return (
    <article className={s.tarjeta}>
      <p>{a.texto}</p>
      <footer>
        {a.n && a.n > 1 && <strong>{a.n.toLocaleString("es-MX")} personas</strong>}
        {a.fase && <span>Fase {a.fase}</span>}
        {a.revision && <span>Revisión de varios estudios</span>}
        {a.citas.map((n) => {
          const r = f.fuentes[n - 1];
          return <a key={n} href={`#fuente-${n}`}>{r.corto}, {r.anio}</a>;
        })}
      </footer>
    </article>
  );
}

/** One bead is one percentage point; the last one is cut to the decimal. */
export function Hilo({ valor, color }: { valor: number; color: string }) {
  const R = 8.5, paso = 15.2, n = Math.floor(valor), resto = valor - n;
  return (
    <svg viewBox={`0 0 24 ${14 + (n + 1) * paso}`} aria-hidden="true">
      <defs>
        <radialGradient id={`c-${color}`} cx="34%" cy="28%" r="80%">
          <stop offset="0" stopColor={color === "azul" ? "#7f97ff" : "#fbfaf7"} /><stop offset="0.35" stopColor={color === "azul" ? "#2a4fe0" : "#e6dfd2"} /><stop offset="1" stopColor={color === "azul" ? "#0c1f7c" : "#a89d8b"} />
        </radialGradient>
      </defs>
      <line x1="12" x2="12" y1="0" y2={8 + n * paso} stroke="#17191c" strokeWidth="1" />
      {Array.from({ length: n }, (_, i) => <circle key={i} cx="12" cy={14 + i * paso} r={R} fill={`url(#c-${color})`} />)}
      {resto > 0.05 && <circle cx="12" cy={14 + n * paso - R * (1 - Math.sqrt(resto))} r={R * Math.sqrt(resto)} fill={`url(#c-${color})`} />}
    </svg>
  );
}

export function Ficha({ f }: { f: FichaLab }) {
  const esReta = f.slug === "reta";
  const sin = f.afirmaciones.filter((a) => a.modelos.length === 0);
  const grupos = [
    { t: "Lo que dicen las fuentes sin nombrar un modelo", de: sin.filter((a) => !a.seguridad) },
    { t: "Efectos adversos y límites", de: sin.filter((a) => a.seguridad) },
  ].filter((g) => g.de.length);
  return (
    <main id="contenido">
      {esReta ? <Obra nombre={f.nombre} resumen={f.resumen} /> : (
        <section className={s.obra} data-muro="" aria-label="La pieza">
          <div className={s.lamina} data-muro="">
            {/* eslint-disable-next-line @next/next/no-img-element -- the plate of its room */}
            <img src={`/investigacion-lab/muro-${SALAS.indexOf(f.sala) + 1}.webp`} alt="" data-ve="" fetchPriority="high" />
            {/* eslint-disable-next-line @next/next/no-img-element -- the stretch of wall before it, so the room's piece stands clear of the title */}
            <img className={s.antes} src={`/investigacion-lab/muro-${SALAS.indexOf(f.sala)}.webp`} alt="" data-ve="" />
          </div>
          <div className={s.nombre}><h1>{f.nombre}</h1><p>{f.resumen}</p></div>
        </section>
      )}
      <div className={s.cuerpo}>
        <section className={s.intro}>
          <h2>Lo que se ha visto, y en quién</h2>
          <p>Cada tarjeta está en la repisa de quien participó en el estudio. Una repisa vacía también informa: ninguno de los textos que citamos nombra un resultado ahí.</p>
          {f.notas.map((n) => <p key={n} className={s.aviso}>{n}</p>)}
        </section>
        {(["cell", "animal", "human"] as Modelo[]).map((m) => {
          const suyas = f.afirmaciones.filter((a) => a.modelos.includes(m));
          return (
            <section key={m} className={s.repisa} aria-labelledby={`r-${m}`}>
              <div className={s.rotulo}><h3 id={`r-${m}`}>{MODELO[m]}</h3><p>{QUE_SIGNIFICA[m]}</p></div>
              {suyas.length ? (
                <div className={s.fila} tabIndex={0} role="group" aria-label={`${MODELO[m]}, ${suyas.length}`}>{suyas.map((a) => <Tarjeta key={a.id} a={a} f={f} />)}</div>
              ) : <p className={s.vacia}>{f.vacia[m]}</p>}
            </section>
          );
        })}
        {grupos.map((g) => (
          <section key={g.t} className={s.sin}>
            <h3>{g.t}</h3>
            {g.de.map((a) => <p key={a.id}>{a.texto} {a.citas.map((n) => <a key={n} href={`#fuente-${n}`}>{f.fuentes[n - 1].corto}, {f.fuentes[n - 1].anio}</a>)}</p>)}
          </section>
        ))}
        {esReta && (
          <section className={s.hilos}>
            <div>
              <h2>Cuánto cambió el peso, cuenta por cuenta</h2>
              <p>Cada cuenta es un punto porcentual de cambio medio de peso corporal a las 48 semanas, en un ensayo de fase 2 con 338 adultos con obesidad, o con sobrepeso y al menos una condición relacionada con el peso. Junto al resultado cuelga siempre el placebo: sin él no se sabe qué parte del cambio habría ocurrido de todos modos.</p>
              <p>Un resultado de fase 2 todavía es exploratorio. Los autores reportaron náusea, diarrea, vómito y estreñimiento, y un aumento del ritmo cardiaco que llegó a su máximo a las 24 semanas.</p>
            </div>
            <div className={s.riel}>
              <figure><Hilo valor={2.1} color="yeso" /><figcaption><b>−2.1 %</b>con placebo</figcaption></figure>
              <figure><Hilo valor={8.7} color="azul" /><figcaption><b>−8.7 %</b>el grupo con retatrutide que menos cambió</figcaption></figure>
              <figure><Hilo valor={24.2} color="azul" /><figcaption><b>−24.2 %</b>el grupo con retatrutide que más cambió</figcaption></figure>
            </div>
          </section>
        )}
        <p className={`${s.aviso} ${s.nada}`}>Nada en esta página es una indicación ni una recomendación de uso en personas.</p>
        <section className={s.final} style={esReta ? undefined : { marginBlockStart: "clamp(3rem, 7vw, 6rem)" }}>
          <div>
            <h2>De dónde sale todo esto</h2>
            <ol>
              {f.fuentes.map((r) => (
                <li key={r.n} id={`fuente-${r.n}`}>{r.url ? <a href={r.url} target="_blank" rel="noreferrer">{r.titulo}</a> : r.titulo}<span>{r.autores}. {r.medio}, {r.anio}.</span></li>
              ))}
            </ol>
          </div>
          {f.vecinos.length > 0 && (
            <div>
              <h2>En la misma sala</h2>
              <ul>{f.vecinos.map((v) => <li key={v.slug}><Link href={ruta.compuesto("a", v.slug)}>{v.nombre}</Link><span>{v.porque}</span></li>)}</ul>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
