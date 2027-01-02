/**
 * INVENTED NUMBERS, FOR LOOKING AT THE DESIGN — and for nothing else.
 *
 * The owner asked to see the notices with high numbers (2 January 2027). They
 * live in the panel, behind its session, in the memory of one open page:
 *
 *   they are never sent with the form, and there is nowhere to save them
 *   what this makes is a `SimulatedNotice`, which the storefront cannot show
 *   the preview writes "Simulado" on every one
 *
 * A shopper would take "1,250 orders" for a fact. So nothing outside this
 * folder may import this file, and `check:notices` fails if something does.
 */
export interface SimulatedNumbers {
  /** Minutes since the last order. */
  minutes: number;
  viewers: number;
  orders: number;
}

export interface SimulatedNotice {
  simulated: true;
  id: string;
  title: string;
  text: string;
  product: "bpc157" | "tb500";
}

export const START: SimulatedNumbers = { minutes: 4, viewers: 48, orders: 1250 };

/** High, and different each time. */
export function shuffle(random: () => number = Math.random): SimulatedNumbers {
  const between = (from: number, to: number) => from + Math.floor(random() * (to - from + 1));
  return {
    minutes: between(1, 25),
    viewers: between(18, 95),
    orders: between(40, 290) * 10,
  };
}

const n = (value: number) => value.toLocaleString("en-US");

export function simulated(numbers: SimulatedNumbers, locale: "es" | "en"): SimulatedNotice[] {
  const { minutes, viewers, orders } = numbers;
  const es = locale === "es";
  const notice = (
    id: string,
    product: SimulatedNotice["product"],
    title: string,
    text: string,
  ): SimulatedNotice => ({ simulated: true, id, product, title, text });
  return [
    notice(
      "sim.recent",
      "tb500",
      es ? "Pedido reciente" : "Recent order",
      es
        ? `TB500, hace ${n(minutes)} ${minutes === 1 ? "minuto" : "minutos"}`
        : `TB500, ${n(minutes)} ${minutes === 1 ? "minute" : "minutes"} ago`,
    ),
    notice(
      "sim.viewers",
      "bpc157",
      es
        ? `${n(viewers)} ${viewers === 1 ? "persona" : "personas"} aquí`
        : `${n(viewers)} ${viewers === 1 ? "person" : "people"} here`,
      es ? "Viendo BPC157 ahora" : "Viewing BPC157 now",
    ),
    notice(
      "sim.orders",
      "bpc157",
      es
        ? `${n(orders)} ${orders === 1 ? "pedido" : "pedidos"}`
        : `${n(orders)} ${orders === 1 ? "order" : "orders"}`,
      es ? "BPC157, últimos 30 días" : "BPC157, last 30 days",
    ),
    notice(
      "sim.top",
      "bpc157",
      es ? "Entre los 5 más pedidos" : "Among the 5 most ordered",
      es ? "BPC157, últimos 30 días" : "BPC157, last 30 days",
    ),
  ];
}
