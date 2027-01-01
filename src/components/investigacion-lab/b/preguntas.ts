import { breve, fichas, notas, salas, terminos, trozos } from "../datos";
import { minuscula, ruta, type Variante } from "../tipos";
import type { Pregunta, Tema } from "./Portada";

const llano = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const t = (texto: string) => trozos(texto, new Set());

/** Nine ways to finish the sentence. Each answer comes from an approved note, the glossary or a line's own description. */
export function temas(v: Variante = "b"): Tema[] {
  const n = new Map(notas().map((x) => [x.slug, x]));
  const sala = (id: string) => salas().find((x) => x.id === id)!;
  const lista = (id: string, k = 4) => sala(id).lineas.slice(0, k).map((l) => minuscula(l.nombre)).join(", ");
  const deSala = (id: string, frase: string, cero: string): Tema => {
    const c = sala(id).compuestos; const h = c.filter((x) => x.alcance === "human").length;
    return {
      id, frase, cero: t(cero),
      estudios: t(`Hay ${c.length} compuestos con ficha en esta parte. ${h ? `En ${h}, los textos que citamos hablan de personas; en los demás se quedan en animales o células, o no dicen el modelo.` : "En ninguno nombran los textos que citamos un resultado en personas."} Entre las líneas: ${lista(id)}.`),
      href: `${ruta.inicio(v)}?q=${encodeURIComponent(sala(id).nombre.toLowerCase())}#todas`, enlace: "Ver las preguntas",
    };
  };
  return [
    {
      id: "peptido", frase: "qué es un péptido",
      cero: t("Un péptido es una cadena corta de aminoácidos unidos entre sí. Los aminoácidos son las piezas con las que el cuerpo construye las proteínas, y la diferencia entre un péptido y una proteína es sobre todo de tamaño."),
      estudios: t("El orden de los aminoácidos es la identidad del péptido: cambiar una sola pieza de la secuencia produce una molécula diferente. Por eso se estudian. Su secuencia determina con qué interactúan, y su tamaño permite producirlos y purificarlos de forma reproducible."),
      href: ruta.articulo(v), enlace: "Leer el artículo, con tres cosas que puedes mover",
    },
    {
      id: "sabemos", frase: "cómo se sabe lo que se sabe",
      cero: t("Muchas veces se empieza in vitro, en células fuera de un organismo. Después puede pasar a un modelo animal. Y solo a veces llega a un ensayo clínico, con personas. Cada paso responde una pregunta distinta, y ninguno responde la del siguiente."),
      estudios: t("Un resultado en un modelo animal no demuestra el mismo efecto en personas. Un resultado de fase 2 todavía es exploratorio. Y un número sin su placebo al lado no dice cuánto habría cambiado de todos modos."),
      href: ruta.compuesto(v, "bpc157"), enlace: "Verlo en un caso: BPC157, 35 estudios preclínicos y uno clínico",
    },
    deSala("metabolic", "qué se estudia del metabolismo", "El metabolismo es cómo el cuerpo obtiene, guarda y gasta energía. Aquí están los compuestos que actúan sobre receptores de hormonas intestinales como el GLP-1, y los que se estudian por su relación con la grasa, la glucosa o la mitocondria."),
    deSala("tissue-repair", "cómo se estudia la reparación de tejidos", "Cuando un tejido se lesiona, las células migran, forman vasos nuevos (angiogénesis) y reconstruyen el material que las sostiene. Aquí están los compuestos que se estudian en alguno de esos pasos, sobre todo en modelo animal, y otros que se estudian por la masa muscular o el folículo piloso."),
    deSala("neuro-endocrine", "cómo se envían señales las células", "Las células se hablan con moléculas: una la libera y otra tiene el receptor que la reconoce. Aquí están los compuestos que se estudian en esa conversación, desde la hormona de crecimiento hasta el ritmo de día y noche."),
    deSala("immune", "qué se investiga sobre la inmunidad", "El sistema inmunitario reconoce lo ajeno y regula la inflamación. Aquí están los péptidos que se estudian por cómo modulan esa respuesta o por su actividad frente a microorganismos."),
    deSala("cellular", "qué pasa dentro de una célula", "Aquí están los compuestos que se estudian por lo que ocurre dentro de la célula: la energía que produce la mitocondria, la senescencia celular, los extremos de los cromosomas o la expresión génica."),
    {
      id: "coa", frase: "cómo leer un certificado de análisis",
      cero: t("Un certificado de análisis es el informe de un laboratorio sobre una muestra concreta: qué se analizó, con qué método y con qué resultado."),
      estudios: t("Cubre el lote analizado, no el compuesto en general. La pureza suele medirse por cromatografía líquida de alta resolución, y la identidad por espectrometría de masas: la masa medida se compara con la esperada para la secuencia declarada."),
      href: `${ruta.inicio(v)}?q=certificado#todas`, enlace: n.get("como-leer-un-certificado-de-analisis")!.titulo,
    },
    {
      id: "manejo", frase: "cómo se conserva un material",
      cero: t("Muchos materiales llegan en forma de liofilizado: un sólido seco que tolera mejor el transporte y el almacenamiento que una solución."),
      estudios: t("Un liofilizado es higroscópico, y algunos materiales son fotosensibles. La degradación ocurre con el agua, el oxígeno o la luz. Por eso las condiciones concretas se publican por producto, no como regla general."),
      href: `${ruta.inicio(v)}?q=liofilizado#todas`, enlace: n.get("manejo-y-almacenamiento-en-laboratorio")!.titulo,
    },
  ];
}

export function preguntas(v: Variante = "b"): Pregunta[] {
  const con = (p: Omit<Pregunta, "busca" | "respuesta"> & { texto: string; extra?: string }): Pregunta => {
    const { texto, extra, ...r } = p;
    return { ...r, respuesta: t(texto), busca: llano(`${p.pregunta} ${texto} ${extra ?? ""}`) };
  };
  const clave = (x: string) => (x.startsWith("¿") ? x : /^(cómo|qué)/i.test(x) ? `¿${x}?` : x.startsWith("Manejo") ? `¿Qué hay que saber del ${minuscula(x)}?` : `¿Qué hay que saber de ${x[0].toLowerCase()}${x.slice(1)}?`);
  return [
    ...notas().map((n) => con({ id: `n-${n.slug}`, clase: "empezar", pregunta: clave(n.titulo), texto: n.resumen, href: n.slug === "que-es-un-peptido" ? ruta.articulo(v) : null, enlace: "Leer el artículo" })),
    ...fichas().map(breve).map((c) => con({
      id: `c-${c.slug}`, clase: "compuestos", pregunta: `¿Qué se sabe de ${c.nombre}?`, texto: `${c.resumen} ${c.hasta}.`,
      extra: salas().find((x) => x.id === c.sala)?.nombre, href: ruta.compuesto(v, c.slug), enlace: "Abrir la ficha",
    })),
    ...salas().flatMap((x) => x.lineas.map((l) => con({
      id: `l-${l.id}`, clase: "lineas", pregunta: `${l.nombre}: ¿qué se investiga?`,
      texto: `${l.pista} Compuestos con ficha: ${l.compuestos.map((c) => c.nombre).join(", ") || "ninguno todavía"}.`, extra: x.nombre, href: null,
    }))),
    ...terminos().map((w) => con({ id: `t-${w.id}`, clase: "palabras", pregunta: `¿Qué significa «${w.nombre}»?`, texto: w.definicion, href: null })),
  ];
}
