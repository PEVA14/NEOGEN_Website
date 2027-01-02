/**
 * HOW EACH PAGE IS USED — the same few steps in two places: behind "¿Cómo se
 * usa?" on the page itself, and together in Ayuda. Every button is named as it
 * is written on the screen; change one and change it here.
 */
export type HelpTopic =
  "orders" | "inventory" | "messages" | "announcements" | "notices" | "content";

export const HELP: Record<HelpTopic, readonly string[]> = {
  orders: [
    "Abre el primer pedido de la lista: es el que más ha esperado.",
    "Arriba verás «Qué hacer ahora», con los pasos en orden. El botón negro avisa que terminaste.",
    "El pedido pasa solo a la etapa que sigue. Regresa a la lista y toma otro.",
    "¿Te llamó un cliente? Búscalo por nombre, teléfono, correo o número de pedido.",
  ],
  inventory: [
    "Busca el producto y pulsa «Cambiar».",
    "Elige qué pasó: llegó mercancía, lo contaste, se dañó…",
    "Escribe cuántas unidades. Antes de guardar verás cuántas quedarán.",
    "No descuentes lo que vendes: cada pedido aparta y descuenta sus unidades solo.",
  ],
  messages: [
    "No tienes que escribir ni enviar nada: los correos salen solos.",
    "Arriba se lee si están saliendo.",
    "Si alguno no salió, ábrelo en «Sin enviar»: ahí está el motivo.",
    "Pulsa cualquier correo para ver exactamente lo que dice.",
  ],
  announcements: [
    "Pulsa «Crear anuncio» y elige cómo es: foto con texto, solo foto o solo texto.",
    "Llena lo que pide. Al lado, o al final en un teléfono, ves cómo queda.",
    "Elige cuándo se ve: desde ahora o en una fecha.",
    "Pulsa «Publicar ahora». Si aún no estás seguro, usa «Guardar borrador»: nadie lo ve.",
  ],
  notices: [
    "Enciende las que quieras. Cada una se ve una sola vez por visita.",
    "Las de pedidos salen solas cuando un producto llega al mínimo que pongas.",
    "Con «Números simulados» pruebas cómo se verían. Esos números no se guardan ni llegan a la tienda.",
    "Pulsa «Guardar». Si un cliente cierra una, no ve más en esa visita.",
  ],
  content: [
    "Pulsa un producto para escribir su frase y elegir sus etiquetas.",
    "Guárdalo como borrador mientras lo trabajas. Apruébalo cuando esté listo.",
    "Para aprobar varios a la vez, marca sus casillas.",
    "La tienda los muestra la próxima vez que se publique el sitio con este archivo.",
  ],
};
