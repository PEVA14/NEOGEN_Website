import { notas, salas, terminos } from "../datos";
import { ruta } from "../tipos";
import type { Cuarto } from "./Marco";

/** Every destination of Research as a place on one floor. */
export function cuartos(): Cuarto[] {
  const i = ruta.inicio("a");
  return [
    ...salas().map((x) => ({ id: x.id, nombre: x.nombre, detalle: `${x.compuestos.length} compuestos`, href: `${i}#sala-${x.id}` })),
    { id: "visita", nombre: "Visita guiada", detalle: "¿Qué es un péptido?", href: ruta.articulo("a"), ancho: 4 as const },
    { id: "lectura", nombre: "Mesa de lectura", detalle: `${notas().length} notas: péptidos, certificados, manejo en laboratorio y condición de venta`, href: `${i}#lectura`, ancho: 3 as const },
    { id: "palabras", nombre: "Diccionario", detalle: `${terminos().length} palabras`, href: `${i}#palabras`, ancho: 3 as const },
  ];
}
