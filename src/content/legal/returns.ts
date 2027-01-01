import type { PolicyBody } from "@/content/policies";

/**
 * RETURNS AND REFUNDS — draft for the owner's review (2026-12-31).
 *
 * THE OWNER'S RULE (2026-12-31): "once shipped no refunds". An order can be
 * cancelled until it leaves; after that there is no change of mind.
 *
 * WHAT THE RULE CANNOT COVER, and why the text says so: a product that arrives
 * damaged, wrong or incomplete, or never arrives. The Ley Federal de Protección
 * al Consumidor (arts. 92 and 92 Ter) gives the customer replacement or refund
 * there, whatever the shop's policy.
 *
 * FOR COUNSEL, the main question: art. 56 lets a customer revoke a purchase
 * within five business days of delivery, price refunded. Whether it reaches
 * online sales was not settled here. If it does, "If you change your mind" is
 * not enforceable as written.
 *
 * The same rule in one paragraph is `siteConfig.legal.returnsTerms`, which the
 * Terms print. Change both together.
 */
export const RETURNS: PolicyBody = {
  es: [
    {
      heading: "Cancelar antes del envío",
      paragraphs: [
        "Puedes cancelar sin costo mientras el pedido no haya salido. Escribe a {email} o llama al {phone} con tu número de pedido y te devolvemos todo lo que pagaste.",
      ],
    },
    {
      heading: "Después del envío",
      paragraphs: [
        "Una vez que el pedido salió, no aceptamos cancelaciones, devoluciones ni reembolsos por cambio de opinión. Revisa los productos, las cantidades y la dirección antes de pagar.",
      ],
    },
    {
      heading: "Si el pedido llega mal o no llega",
      paragraphs: [
        "Si el material llega dañado, incompleto, equivocado o no corresponde a lo que compraste, o si el paquete se pierde, escribe a {email} con tu número de pedido y, si puedes, fotos. Te pedimos avisar dentro de los 5 días hábiles siguientes a la entrega; avisar después no te quita los derechos que te da la ley.",
        "En esos casos tú eliges entre un reemplazo y el reembolso. Nosotros pagamos todos los envíos, y se aplica la bonificación que la ley prevea.",
      ],
    },
    {
      heading: "Si te pedimos devolver el material",
      paragraphs: [
        "Escríbenos antes de enviar nada: te decimos a qué dirección mandarlo y cubrimos el envío. Incluye tu número de pedido en el paquete y guarda la guía.",
      ],
    },
    {
      heading: "Cuándo recibes tu dinero",
      paragraphs: [
        "Hacemos el reembolso dentro de los 5 días hábiles siguientes a la cancelación, o a confirmar el problema, al mismo medio de pago que usaste. Tu banco puede tardar unos días más en mostrarlo.",
      ],
    },
    {
      heading: "Tus derechos",
      paragraphs: [
        "Nada en esta política limita los derechos que te da la Ley Federal de Protección al Consumidor. Si no quedas conforme, puedes acudir a la Procuraduría Federal del Consumidor (Profeco).",
        "Si la versión en español y la versión en inglés difieren, vale la versión en español.",
      ],
    },
  ],
  en: [
    {
      heading: "Cancelling before dispatch",
      paragraphs: [
        "You can cancel at no cost while the order has not left. Write to {email} or call {phone} with your order number and we return everything you paid.",
      ],
    },
    {
      heading: "After dispatch",
      paragraphs: [
        "Once the order has left, we do not accept cancellations, returns or refunds for a change of mind. Check the products, quantities and address before paying.",
      ],
    },
    {
      heading: "If the order arrives wrong or does not arrive",
      paragraphs: [
        "If the material arrives damaged, incomplete, wrong, or is not what you bought, or if the parcel is lost, write to {email} with your order number and, if you can, photos. We ask you to tell us within 5 business days of delivery; telling us later does not take away the rights the law gives you.",
        "In those cases you choose between a replacement and a refund. We pay for all the shipping, and any compensation the law provides applies.",
      ],
    },
    {
      heading: "If we ask you to send the material back",
      paragraphs: [
        "Write to us before sending anything: we tell you which address to send it to and cover the shipping. Include your order number in the parcel and keep the shipping receipt.",
      ],
    },
    {
      heading: "When you get your money",
      paragraphs: [
        "We make the refund within 5 business days of the cancellation, or of confirming the problem, to the same payment method you used. Your bank may take a few more days to show it.",
      ],
    },
    {
      heading: "Your rights",
      paragraphs: [
        "Nothing in this policy limits the rights Mexico's Federal Consumer Protection Law gives you. If you are not satisfied, you can go to Mexico's consumer protection agency (Profeco).",
        "If the Spanish and English versions differ, the Spanish version prevails.",
      ],
    },
  ],
};
