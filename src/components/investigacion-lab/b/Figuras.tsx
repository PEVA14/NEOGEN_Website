"use client";

import { useEffect, useRef, useState } from "react";

import { useReducedMotion } from "@/hooks/useReducedMotion";

import s from "./articulo.module.css";

/* ---------------------------------------------------------------- length */

/** Lengths stated in the approved records of these compounds, and nowhere else. */
const REALES = [{ n: 3, t: "GHK" }, { n: 5, t: "Ipamorelin" }, { n: 11, t: "ARA-290" }, { n: 16, t: "MOTS-c" }, { n: 400, t: "Una proteína" }];
const MAX = 1000, aN = (v: number) => Math.round(Math.pow(MAX, v)), aV = (n: number) => Math.log(n) / Math.log(MAX);

/**
 * One thread, drawn bead by bead. Short, it waves; long, it winds round itself
 * until it is a body. The same rule draws 3 and 1,000, so the reader sees that
 * the difference is how much chain there is.
 */
export function Largo() {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const meta = useRef(aV(3)); const [n, setN] = useState(3);
  const quieto = useReducedMotion();
  const pon = (v: number) => { meta.current = v; setN(aN(v)); pinta.current?.(); };
  const pinta = useRef<(() => void) | null>(null);

  useEffect(() => {
    const c = lienzo.current!, x = c.getContext("2d")!; let w = 0, h = 0, v = meta.current, id = 0;
    const px = new Float32Array(MAX + 2), py = new Float32Array(MAX + 2);
    const dibuja = () => {
      const m = Math.pow(MAX, v), k = Math.min(MAX, Math.ceil(m)), enrolla = Math.min(1, Math.max(0, (Math.log(m) - Math.log(14)) / (Math.log(90) - Math.log(14)))), e = enrolla * enrolla * (3 - 2 * enrolla);
      const lado = Math.min(w * 0.9, h * 1.02);
      /* wound: equal steps along an Archimedean spiral; waving: a line that bends more as it grows */
      const rOnda = Math.min(h * 0.17, (w * 0.84) / (Math.max(1, m - 1) * 1.75 + 2)), rRollo = Math.min(h * 0.17, lado * 0.47 / (Math.sqrt(m) * 1.06 + 1.6)), r = rOnda * (1 - e) + rRollo * e;
      const paso = r * 1.72, b = (r * 1.9) / (2 * Math.PI); let t = 4.2;
      for (let i = 0; i < k; i++) {
        const ox = w / 2 + (i - (m - 1) / 2) * paso, oy = h / 2 + Math.sin(i * 0.72) * Math.min(h * 0.24, r * 1.1 * Math.min(1, (m - 2) / 6));
        const ra = b * t, sx = w / 2 + Math.cos(t) * ra, sy = h / 2 + Math.sin(t) * ra; t += paso / Math.hypot(ra, b);
        px[i] = ox * (1 - e) + sx * e; py[i] = oy * (1 - e) + sy * e;
      }
      const prot = Math.min(1, Math.max(0, (m - 60) / 60)), col = `rgb(${29 - 6 * prot} ${63 - 38 * prot} ${191 - 163 * prot})`;
      x.clearRect(0, 0, w, h); x.strokeStyle = col; x.lineWidth = Math.max(1, r * 0.55); x.lineJoin = "round"; x.beginPath();
      for (let i = 0; i < k; i++) { if (i) x.lineTo(px[i], py[i]); else x.moveTo(px[i], py[i]); } x.stroke();
      x.fillStyle = col; x.beginPath();
      for (let i = 0; i < k; i++) { const q = i === k - 1 ? r * (m - Math.floor(m) || 1) : r; x.moveTo(px[i] + q * 0.86, py[i]); x.arc(px[i], py[i], q * 0.86, 0, 6.2832); } x.fill();
    };
    const cuadro = () => { const d = meta.current - v; v += quieto || Math.abs(d) < 0.0008 ? d : d * 0.16; dibuja(); id = v === meta.current ? 0 : requestAnimationFrame(cuadro); };
    pinta.current = () => { if (!id) id = requestAnimationFrame(cuadro); };
    const ro = new ResizeObserver(() => { const d = Math.min(2, devicePixelRatio); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); dibuja(); });
    ro.observe(c); return () => { ro.disconnect(); cancelAnimationFrame(id); };
  }, [quieto]);

  const real = REALES.find((r) => r.n === n && r.n < 100);
  const dice = n === 1 ? "Un solo aminoácido. Todavía no hay cadena." : real ? `${real.t} tiene exactamente ${n}. Es un péptido.` : n < 60 ? "Decenas de piezas como mucho: un péptido." : n < 120 ? "Entre decenas y cientos no hay una frontera exacta." : "Cientos de piezas. La cadena se pliega sobre sí misma: una proteína.";
  return (
    <figure className={s.figura} aria-label="Figura: alarga la cadena">
      <div className={s.estado}><output data-proteina={n >= 90 ? "" : undefined}>{n.toLocaleString("es-MX")}</output><p aria-live="polite">{dice}</p></div>
      <canvas ref={lienzo} role="img" aria-label={`Una cadena de ${n} piezas`} />
      <input type="range" min={0} max={1} step={0.001} value={aV(n)} onChange={(e) => pon(Number(e.target.value))} aria-label="Número de aminoácidos en la cadena" aria-valuetext={`${n} aminoácidos`} />
      <div className={s.marcas}>{REALES.map((r) => <button key={r.t} type="button" onClick={() => pon(aV(r.n))}>{r.t}</button>)}</div>
    </figure>
  );
}

/* ------------------------------------------------------------- one piece */

export function Cambio() {
  const [otra, setOtra] = useState(false);
  return (
    <figure className={s.figura} aria-label="Figura: cambia una pieza">
      <p className={s.pista}>Toca la primera pieza.</p>
      <div className={s.piezas}>
        <button type="button" className={s.pieza} data-otra={otra ? "" : undefined} onClick={() => setOtra(!otra)} aria-label={otra ? "Alanina. Volver a glicina" : "Glicina. Cambiar por alanina"}>{otra ? "A" : "G"}<small>{otra ? "Alanina" : "Glicina"}</small></button>
        <span className={s.union} /><div className={s.pieza}>H<small>Histidina</small></div>
        <span className={s.union} /><div className={s.pieza}>K<small>Lisina</small></div>
      </div>
      <p className={s.nombre} aria-live="polite">{otra
        ? <><b data-otra="">AHK.</b> Cambia la primera pieza y es otra molécula, con otro nombre.</>
        : <><b>GHK.</b> Glicina, histidina y lisina, en ese orden.</>}</p>
    </figure>
  );
}

/* ------------------------------------------------------------------ fit */

type Forma = "redonda" | "recta" | "punta";
const TRAZO: Record<Forma, string> = {
  redonda: "M-60 0 A60 60 0 0 0 60 0 Z", recta: "M-60 0 V58 H60 V0 Z", punta: "M-60 0 L0 74 L60 0 Z",
};
const PIDE: Forma[] = ["recta", "punta", "redonda"];
const DI: Record<Forma, string> = { redonda: "pieza redonda", recta: "pieza recta", punta: "pieza en punta" };

/** A receptor with three hollows. Two taps swap two pieces; only one of the six orders goes in. */
export function Llave() {
  const [orden, setOrden] = useState<Forma[]>(["redonda", "recta", "punta"]);
  const [toma, setToma] = useState<number | null>(null);
  const encaja = orden.every((f, i) => f === PIDE[i]);
  const toca = (i: number) => {
    if (toma === null) return setToma(i);
    if (toma !== i) setOrden((o) => { const n = [...o]; [n[toma], n[i]] = [n[i], n[toma]]; return n; });
    setToma(null);
  };
  const X = (i: number) => 150 + i * 150;
  return (
    <figure className={s.figura} aria-label="Figura: busca el orden que encaja">
      <p className={s.pista}>Toca dos piezas para intercambiarlas. Solo un orden entra en el receptor.</p>
      <svg className={s.llave} viewBox="0 48 600 272" role="group" aria-label="Un receptor con tres huecos y una cadena de tres piezas">
        <path d={`M40 200 H${X(0) - 64} ${PIDE.map((f, i) => `H${X(i) - 64} ${f === "redonda" ? "a64 64 0 0 0 128 0" : f === "recta" ? "v62 h128 v-62" : "l64 79 l64 -79"}`).join(" ")} H560 V318 H40 Z`} fill="#17191c" />
        <g className={s.ficha} style={{ transform: `translateY(${encaja ? 199 : 82}px)` }}>
          <rect x={X(0) - 60} y={-16} width={420} height={17} fill="#1d3fbf" />
          {orden.map((f, i) => (
            <g key={f} className={s.ficha} style={{ transform: `translate(${X(i)}px, ${toma === i ? -10 : 0}px)` }} role="button" tabIndex={0} aria-pressed={toma === i} aria-label={`${DI[f]}, posición ${i + 1}`}
              onClick={() => toca(i)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toca(i); } }}>
              <rect x={-74} y={-40} width={148} height={130} fill="transparent" />
              <path className="aro" d={TRAZO[f]} fill={toma === i ? "#5d7cf0" : "#1d3fbf"} stroke="transparent" />
            </g>
          ))}
        </g>
      </svg>
      <p className={s.resultado} aria-live="polite">{encaja ? "Encaja. Mismas piezas, otro orden, y ahora el receptor la reconoce." : toma !== null ? "Ahora toca la pieza con la que quieres cambiarla." : "Así no entra."}</p>
    </figure>
  );
}
