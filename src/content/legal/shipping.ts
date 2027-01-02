import type { PolicyBody } from "@/content/policies";

/**
 * SHIPPING POLICY — approved by counsel as written (owner, 2027-01-01).
 *
 * Written by Claude from the facts in `config/site.ts` and what checkout does.
 * Counsel has not read it. No carrier is named and no time is guaranteed.
 *
 * No cold chain, and no refund once shipped: the owner, 2026-12-31. A parcel
 * that arrives damaged or never arrives is the exception (see `./returns`).
 */
export const SHIPPING: PolicyBody = {
  es: [
    {
      heading: "A dónde enviamos",
      paragraphs: [
        "Enviamos solo a direcciones dentro de México. No hay entrega en persona ni recolección.",
      ],
    },
    {
      heading: "Cuánto cuesta",
      paragraphs: [
        "El envío está incluido en todos los pedidos, sin mínimo de compra. Elegimos la paquetería y cubrimos su costo.",
        "Si hay un servicio más rápido para tu dirección, puedes elegir el envío prioritario y pagar solo la diferencia, que ves antes de pagar.",
      ],
    },
    {
      heading: "Cuánto tarda",
      paragraphs: [
        "Como referencia, la entrega tarda hasta {nationalDays} días hábiles. Si un producto no está en existencia puedes pedirlo igual: aparece como sobre pedido y la entrega tarda unas {madeToOrderWeeks} semanas. Lo ves antes de pagar. Son estimaciones, no plazos garantizados.",
        "Preparamos el pedido cuando el pago queda aprobado o, si incluye producto sobre pedido, cuando lo recibimos. Todo el pedido viaja junto.",
      ],
    },
    {
      heading: "Cómo viaja",
      paragraphs: ["Los envíos no incluyen cadena de frío."],
    },
    {
      heading: "Seguimiento",
      paragraphs: [
        "Cuando tu pedido sale te enviamos un correo. También puedes ver su estado en «Rastrear mi pedido» con el número de pedido y tu correo.",
      ],
    },
    {
      heading: "Dirección y recepción",
      paragraphs: [
        "Revisa la dirección antes de pagar. Si tiene un error, avísanos cuanto antes a {email}: podemos corregirla mientras el paquete no haya salido.",
        "Si el paquete regresa porque la dirección estaba mal o nadie pudo recibirlo, te contactamos para enviarlo de nuevo. El costo de ese envío corre por tu cuenta.",
      ],
    },
    {
      heading: "Si llega mal o no llega",
      paragraphs: [
        "Revisa el paquete al recibirlo. Si llega dañado, incompleto o equivocado, escribe a {email} o llama al {phone} con tu número de pedido y, si puedes, fotos.",
        "En esos casos, o si el paquete se pierde, tú eliges: te enviamos el material de nuevo sin costo o te devolvemos lo que pagaste por él. Si falló todo el pedido, el reembolso incluye el envío prioritario.",
      ],
    },
  ],
  en: [
    {
      heading: "Where we ship",
      paragraphs: [
        "We ship only to addresses in Mexico. There is no hand delivery or local pickup.",
      ],
    },
    {
      heading: "What it costs",
      paragraphs: [
        "Shipping is included in every order, with no minimum purchase. We choose the carrier and cover its cost.",
        "If there is a faster service for your address, you can choose priority shipping and pay only the difference, which you see before paying.",
      ],
    },
    {
      heading: "How long it takes",
      paragraphs: [
        "As a guide, delivery takes up to {nationalDays} business days. If a product is not in stock you can still order it: it is shown as made to order and delivery takes about {madeToOrderWeeks} weeks. You see this before paying. These are estimates, not guaranteed windows.",
        "We prepare the order once the payment is approved or, if it includes a made-to-order product, once we receive it. The whole order travels together.",
      ],
    },
    {
      heading: "How it travels",
      paragraphs: ["Shipments do not include a cold chain."],
    },
    {
      heading: "Tracking",
      paragraphs: [
        "When your order leaves we send you an email. You can also see its status under “Track my order” with the order number and your email.",
      ],
    },
    {
      heading: "Address and delivery",
      paragraphs: [
        "Check the address before paying. If it has a mistake, tell us as soon as you can at {email}: we can correct it while the parcel has not left.",
        "If the parcel comes back because the address was wrong or nobody could receive it, we contact you to send it again. You pay for that shipment.",
      ],
    },
    {
      heading: "If it arrives wrong or does not arrive",
      paragraphs: [
        "Check the parcel when you receive it. If it arrives damaged, incomplete or wrong, write to {email} or call {phone} with your order number and, if you can, photos.",
        "In those cases, or if the parcel is lost, you choose: we send the material again at no cost or return what you paid for it. If the whole order failed, the refund includes priority shipping.",
      ],
    },
  ],
};
