"use client";

import { useEffect, useSyncExternalStore } from "react";

import { BASE, type Variante } from "./tipos";

/**
 * WHERE THE READER CAME FROM. Arriving from a product leaves `?desde=…&mg=…&y=…`;
 * it is kept for the visit, so the way back survives every page read in
 * between and returns to the same strength at the same height. Someone who
 * came straight to Research has nothing to go back to, and sees nothing.
 */
export interface Origen { slug: string; nombre: string; mg: string; y: number }
const CLAVE = "neogen-lab-origen";
let leido = false;
let origen: Origen | null = null;
const oyentes = new Set<() => void>();

function leer(): Origen | null {
  if (!leido) {
    leido = true;
    const q = new URLSearchParams(window.location.search);
    try {
      if (q.get("desde")) {
        origen = { slug: q.get("desde")!, nombre: q.get("nombre") ?? "", mg: q.get("mg") ?? "", y: Number(q.get("y") ?? 0) };
        sessionStorage.setItem(CLAVE, JSON.stringify(origen));
      } else origen = JSON.parse(sessionStorage.getItem(CLAVE) ?? "null");
    } catch { /* storage may be closed to us; the way back is then only for this page */ }
  }
  return origen;
}

export function useOrigen(): [Origen | null, () => void] {
  const o = useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f); }, leer, () => null);
  return [o, () => { origen = null; try { sessionStorage.removeItem(CLAVE); } catch { /* as above */ } oyentes.forEach((f) => f()); }];
}

/** Called by the product page as the reader leaves it. The address cannot carry this on its own: the new page is rendered before the browser changes the address. */
export function sale(o: Origen) { leido = true; origen = o; try { sessionStorage.setItem(CLAVE, JSON.stringify(o)); } catch { /* as above */ } oyentes.forEach((f) => f()); }

export const hrefRegreso = (o: Origen, v: Variante) => `${BASE}/producto?v=${v}&mg=${o.mg}&y=${o.y}`;

/** Removes the address's origin once it has been read, so a shared link never says where its sender was. */
export function LimpiaOrigen() {
  const [o] = useOrigen();
  useEffect(() => {
    if (o && window.location.search.includes("desde=")) {
      const u = new URL(window.location.href);
      for (const k of ["desde", "nombre", "mg", "y"]) u.searchParams.delete(k);
      window.history.replaceState(window.history.state, "", u);
    }
  }, [o]);
  return null;
}
