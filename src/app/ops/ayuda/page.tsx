import Link from "next/link";

import { requireOperator } from "@/server/ops/auth";

import { HELP } from "../help";
import styles from "../ops.module.css";
import { Shell } from "../Shell";
import { Fold, PageHeader, Section } from "../ui";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ayuda" };

/* What a person wants to do, in their words, and where it is done. */
const TASKS: readonly {
  id: string;
  title: string;
  steps: readonly string[];
  href: string;
  link: string;
}[] = [
  {
    id: "preparar",
    title: "Preparar y enviar un pedido",
    steps: HELP.orders.slice(0, 3),
    href: "/ops/pedidos",
    link: "Ir a Pedidos",
  },
  {
    id: "buscar",
    title: "Encontrar el pedido de un cliente",
    steps: [
      "Entra a Pedidos y escribe en el buscador su nombre, teléfono, correo, número de pedido o de rastreo.",
      "Basta con una parte. Busca en todos los pedidos, también en los entregados y cancelados.",
    ],
    href: "/ops/pedidos?vista=all",
    link: "Buscar un pedido",
  },
  {
    id: "direccion",
    title: "Corregir una dirección, un teléfono o un correo",
    steps: [
      "Abre el pedido y baja a «Envío».",
      "Abre «Corregir la dirección o el contacto», cambia el dato y guarda.",
      "Solo se puede antes de que el paquete salga. Si ya salió, pide el cambio a la paquetería.",
    ],
    href: "/ops/pedidos?vista=all",
    link: "Buscar el pedido",
  },
  {
    id: "devolver",
    title: "Cancelar un pedido o devolver el dinero",
    steps: [
      "Abre el pedido. Debajo de «Qué hacer ahora» están «Cancelar el pedido» y «Devolver el dinero».",
      "Pulsa la que necesitas: se abre una ventana que dice qué va a pasar antes de confirmar.",
      "Devolver el dinero son dos pasos: primero se registra y después se envía con el botón que aparece arriba. Hasta el segundo no se mueve nada.",
    ],
    href: "/ops/pedidos?vista=all",
    link: "Buscar el pedido",
  },
  {
    id: "mercancia",
    title: "Registrar mercancía que llegó, o contar un producto",
    steps: HELP.inventory,
    href: "/ops/inventario",
    link: "Ir a Inventario",
  },
  {
    id: "correos",
    title: "Saber si salió el correo de un cliente",
    steps: [
      "Abre su pedido, baja a «Qué ha pasado» y pulsa «Correos enviados»: ahí está cada aviso y si salió.",
      "En Correos están los de todos los pedidos, con los que no salieron aparte.",
    ],
    href: "/ops/mensajes",
    link: "Ir a Correos",
  },
  {
    id: "ventas",
    title: "Saber cuánto se ha vendido",
    steps: [
      "En Inicio, baja a «Ventas»: ahí están hoy, esta semana, este mes y este año.",
      "Pulsa uno para verlo completo y usa las flechas para ir a fechas anteriores.",
      "Lo devuelto va aparte, en la fecha en que se devolvió. Lo cobrado no es la ganancia.",
    ],
    href: "/ops/ventas",
    link: "Ver las ventas",
  },
  {
    id: "anuncio",
    title: "Poner un anuncio en la tienda",
    steps: HELP.announcements,
    href: "/ops/anuncios",
    link: "Ir a Anuncios",
  },
  {
    id: "textos",
    title: "Cambiar lo que dice un producto",
    steps: HELP.content,
    href: "/ops/contenido/efectos",
    link: "Ir a Textos",
  },
];

/**
 * AYUDA — how to do each thing, how an order works, and what the words mean.
 * Always one click away. It reads nothing and changes nothing.
 */
export default async function HelpPage() {
  const operator = await requireOperator();
  return (
    <Shell current="help" operator={operator}>
      <PageHeader
        title="Ayuda"
        description="Elige qué quieres hacer y sigue los pasos. Nada cambia hasta que pulsas un botón, y el panel te dice antes lo que no se puede deshacer."
      />
      <div className={styles.column}>
        <section aria-labelledby="hacer-title">
          <h2 id="hacer-title" className={styles.groupTitle}>
            ¿Qué quieres hacer?
          </h2>
          <div className={styles.folds}>
            {TASKS.map((t) => (
              <Fold key={t.id} id={t.id} title={t.title}>
                <ol className={styles.steps}>
                  {t.steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
                <div>
                  <Link href={t.href} className={styles.button} data-variant="quiet">
                    {t.link}
                  </Link>
                </div>
              </Fold>
            ))}
          </div>
        </section>

        <Section id="como-funciona" title="¿Cómo funciona un pedido?">
          <ol className={styles.steps}>
            <li>
              <strong>Pago.</strong> El cliente paga en la tienda. Mercado Pago lo confirma y el
              pedido pasa solo a «Por preparar». Si no está pagado, no lo prepares.
            </li>
            <li>
              <strong>Preparación.</strong> Abre el pedido, imprime la hoja de empaque y pulsa
              «Empezar a preparar». Junta los productos y, al terminar, pulsa «Ya está empacado».
            </li>
            <li>
              <strong>Envío.</strong> Pega la guía y entrega el paquete a la paquetería. Cuando ya
              lo tenga, confírmalo: el cliente recibe un aviso.
            </li>
            <li>
              <strong>Entrega.</strong> El rastreo avisa cuando llega, o lo confirmas tú.
            </li>
          </ol>
        </Section>

        <Section id="palabras" title="Palabras que verás">
          <dl className={styles.glossary}>
            <dt>Guía</dt>
            <dd>La etiqueta de la paquetería, con el número de rastreo. Se pega en el paquete.</dd>
            <dt>Hoja de empaque</dt>
            <dd>La lista de lo que lleva un pedido y a dónde va. Se imprime para juntarlo.</dd>
            <dt>Apartadas</dt>
            <dd>Unidades que ya pertenecen a un pedido y aún no salen. No se pueden vender.</dd>
            <dt>Puedes vender</dt>
            <dd>Lo que hay en almacén menos lo apartado.</dd>
            <dt>Sin contar</dt>
            <dd>Un producto que nadie ha contado. La tienda lo vende sobre pedido.</dd>
            <dt>Sobre pedido</dt>
            <dd>Se vendió sin tenerlo en almacén. El cliente sabe que tarda más.</dd>
            <dt>Lote</dt>
            <dd>El grupo de fabricación del que salió un producto. Es opcional.</dd>
            <dt>Disputa o contracargo</dt>
            <dd>El cliente le reclamó el cargo a su banco. Se resuelve en Mercado Pago.</dd>
            <dt>Reembolso</dt>
            <dd>Devolver el dinero. Son dos pasos: registrarlo y enviarlo a Mercado Pago.</dd>
          </dl>
        </Section>
      </div>
    </Shell>
  );
}
