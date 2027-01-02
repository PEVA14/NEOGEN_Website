import type { PolicyBody } from "@/content/policies";

/**
 * TERMS AND CONDITIONS — approved by counsel as written (owner, 2027-01-01).
 * Changed since, at the owner's request and not yet read by counsel: they name
 * NEOGEN instead of the seller's legal name (version "2").
 *
 * Written by Claude at the owner's request, from what the site actually does
 * and the facts the owner has confirmed. `content/policies.ts` holds its status;
 * nothing here reaches Production unless that says `approved`.
 *
 * `{tokens}` are facts from `config/site.ts` (see `./facts`). All have a
 * value since 2026-12-31. If one is ever null it prints as a blank, on purpose:
 * never write a plausible one in.
 *
 * Clauses proposed by Claude and ACCEPTED BY THE OWNER (2026-12-21):
 *   - refusing or cancelling an order that points to a use other than research
 *   - a full refund when NEOGEN cannot supply a paid order
 *   - the limit on liability
 *   - the Spanish version prevailing over the English one
 *
 * CHANGING A WORD after approval means a new `approvedOn` here and a new
 * `version` for `terms` in `domain/acknowledgements`: orders record the
 * version they accepted.
 */
export const TERMS: PolicyBody = {
  es: [
    {
      heading: "Quién vende y qué aceptas",
      paragraphs: [
        "Estos términos se aplican al uso de este sitio y a las compras que haces en él. El vendedor es NEOGEN, con domicilio en {sellerAddress}. Puedes llamarnos al {phone}.",
        "Al marcar la casilla de aceptación confirmas que leíste estos términos y que estás de acuerdo con ellos. Si no lo estás, no hagas el pedido.",
      ],
    },
    {
      heading: "Quién puede comprar",
      paragraphs: [
        "Debes tener 18 años o más y capacidad legal para contratar. Si compras en nombre de una empresa o institución, confirmas que puedes actuar por ella.",
        "Los datos que nos das para el pedido y la entrega deben ser verdaderos y estar completos.",
      ],
    },
    {
      heading: "Uso exclusivo en investigación",
      paragraphs: [
        "Todos los materiales se venden únicamente para trabajo de laboratorio. No son medicamentos, suplementos ni cosméticos, y no han sido evaluados ni autorizados como tales. No se venden para consumo ni para uso humano o veterinario, y tampoco para uso personal.",
        "Nada de lo que publicamos es consejo médico ni una indicación para usar un material en personas o animales.",
        "Te corresponde cumplir las leyes y contar con los permisos que se apliquen a la compra, la posesión, el manejo y el desecho de los materiales. Aceptar estos términos no vuelve lícita una operación que la ley no permite.",
        "Podemos rechazar o cancelar un pedido si hay indicios de que el material se destinará a otro uso. Si ya estaba pagado, te devolvemos el importe.",
      ],
    },
    {
      heading: "Productos y documentación",
      paragraphs: [
        "Lo que compras es lo que indican el nombre y la cantidad por vial de la presentación elegida. Cada unidad es un vial. Las imágenes son ilustrativas.",
        "Con cada vial va de regalo un vial de agua bacteriostática de 3 ml, salvo con las aguas del catálogo.",
        "Los certificados y la documentación de validación están disponibles bajo solicitud después de la compra.",
      ],
    },
    {
      heading: "Precios y pago",
      paragraphs: [
        "Los precios están en pesos mexicanos e incluyen IVA. Antes de pagar ves el total del pedido.",
        "Si un precio cambia antes de que registres el pedido, te mostramos el cambio y no se cobra nada hasta que lo confirmes.",
        "El pago se hace con tarjeta a través de un procesador de pagos. NEOGEN no recibe ni guarda el número de tu tarjeta.",
      ],
    },
    {
      heading: "Cuándo queda confirmado el pedido",
      paragraphs: [
        "El pedido se registra cuando lo envías y queda confirmado cuando el procesador aprueba el pago. Si el pago no se aprueba, no hay compra.",
        "Si después de cobrarte no podemos surtir el pedido, te avisamos y te devolvemos todo lo que pagaste.",
      ],
    },
    {
      heading: "Envío y entrega",
      paragraphs: [
        "Enviamos solo a direcciones dentro de México. El envío está incluido en todos los pedidos.",
        "Los tiempos son estimaciones, no plazos garantizados. Como referencia, la entrega tarda hasta {nationalDays} días hábiles, o unas {madeToOrderWeeks} semanas cuando el pedido incluye producto sobre pedido, es decir, sin existencias al comprarlo.",
        "Elegimos la paquetería y cubrimos su costo. Si hay un servicio más rápido para tu dirección, puedes elegir el envío prioritario y pagar la diferencia, que ves antes de pagar.",
        "Revisa el paquete al recibirlo. Si llega dañado, incompleto o equivocado, llámanos al {phone}.",
      ],
    },
    {
      heading: "Cancelaciones, devoluciones y reembolsos",
      paragraphs: [
        "{returnsTerms}",
        "Los reembolsos se hacen al mismo medio de pago que usaste.",
        "Nada en estos términos limita los derechos que te da la Ley Federal de Protección al Consumidor.",
      ],
    },
    {
      heading: "Consulta de tu pedido",
      paragraphs: [
        "No hay cuentas de cliente. Para ver el estado de un pedido se usan su número y el correo con el que se hizo. No los compartas con quien no deba verlo, y consulta solo pedidos tuyos o que tengas autorización para ver.",
      ],
    },
    {
      heading: "Datos personales",
      paragraphs: [
        "Usamos tus datos como explica el Aviso de privacidad. Solo te enviamos promociones si marcas la casilla para recibirlas, y puedes dejar de recibirlas cuando quieras.",
      ],
    },
    {
      heading: "Contenido del sitio",
      paragraphs: [
        "Los textos sobre compuestos son informativos y describen investigación publicada. No prometen resultados.",
        "La marca, los textos, las imágenes y el diseño del sitio pertenecen a NEOGEN o a quienes le permiten usarlos. No puedes copiarlos con fines comerciales sin permiso por escrito.",
      ],
    },
    {
      heading: "Responsabilidad",
      paragraphs: [
        "Desde que recibes el material, su manejo está a tu cargo y debe quedar en manos de personal calificado.",
        "Hasta donde la ley lo permita, NEOGEN no responde por daños causados por un uso contrario a estos términos. Esto no excluye ninguna responsabilidad que la ley no permita excluir.",
      ],
    },
    {
      heading: "Cambios a estos términos",
      paragraphs: [
        "Podemos actualizar estos términos. A cada pedido se le aplica la versión que aceptaste al hacerlo, y esa versión queda registrada con el pedido.",
      ],
    },
    {
      heading: "Ley aplicable y controversias",
      paragraphs: [
        "Se aplican las leyes federales de México. Si tienes una queja, llámanos primero; también puedes acudir a la Procuraduría Federal del Consumidor (Profeco).",
        "Para lo que no se resuelva así, son competentes los tribunales de {venue}, salvo que la ley te dé derecho a acudir a otros.",
        "Si la versión en español y la versión en inglés difieren, vale la versión en español.",
      ],
    },
  ],
  en: [
    {
      heading: "Who sells, and what you accept",
      paragraphs: [
        "These terms apply to your use of this site and to the purchases you make on it. The seller is NEOGEN, with its address at {sellerAddress}. You can call us on {phone}.",
        "By ticking the acceptance box you confirm that you have read these terms and agree to them. If you do not agree, do not place the order.",
      ],
    },
    {
      heading: "Who can buy",
      paragraphs: [
        "You must be 18 or older and legally able to enter into a contract. If you buy on behalf of a company or institution, you confirm that you can act for it.",
        "The details you give us for the order and its delivery must be true and complete.",
      ],
    },
    {
      heading: "Research use only",
      paragraphs: [
        "All materials are sold solely for laboratory work. They are not medicines, supplements or cosmetics, and they have not been evaluated or authorised as such. They are not sold for consumption or for human or veterinary use, nor for personal use.",
        "Nothing we publish is medical advice or an instruction to use a material in people or animals.",
        "It is up to you to comply with the laws, and hold the permits, that apply to buying, possessing, handling and disposing of the materials. Accepting these terms does not make lawful a transaction the law does not allow.",
        "We may refuse or cancel an order if there are signs that the material will be put to another use. If it was already paid, we return the amount to you.",
      ],
    },
    {
      heading: "Products and documentation",
      paragraphs: [
        "What you buy is what the name and the amount per vial of the chosen presentation state. Each unit is one vial. Images are illustrative.",
        "Every vial comes with a free 3 ml vial of bacteriostatic water, except the waters in the catalogue.",
        "Certificates and validation documentation are available on request after purchase.",
      ],
    },
    {
      heading: "Prices and payment",
      paragraphs: [
        "Prices are in Mexican pesos and include IVA. Before paying you see the order total.",
        "If a price changes before you register the order, we show you the change and nothing is charged until you confirm it.",
        "Payment is by card through a payment processor. NEOGEN does not receive or store your card number.",
      ],
    },
    {
      heading: "When the order is confirmed",
      paragraphs: [
        "The order is registered when you submit it and confirmed when the processor approves the payment. If the payment is not approved, there is no purchase.",
        "If we cannot supply the order after charging you, we tell you and return everything you paid.",
      ],
    },
    {
      heading: "Shipping and delivery",
      paragraphs: [
        "We ship only to addresses in Mexico. Shipping is included in every order.",
        "Times are estimates, not guaranteed windows. As a guide, delivery takes up to {nationalDays} business days, or about {madeToOrderWeeks} weeks when the order includes a made-to-order product, meaning one that was not in stock when you bought it.",
        "We choose the carrier and cover its cost. If there is a faster service for your address, you can choose priority shipping and pay the difference, which you see before paying.",
        "Check the package when you receive it. If it arrives damaged, incomplete or wrong, call us on {phone}.",
      ],
    },
    {
      heading: "Cancellations, returns and refunds",
      paragraphs: [
        "{returnsTerms}",
        "Refunds go to the same payment method you used.",
        "Nothing in these terms limits the rights Mexico's Federal Consumer Protection Law gives you.",
      ],
    },
    {
      heading: "Looking up your order",
      paragraphs: [
        "There are no customer accounts. An order's status is opened with its number and the email it was placed with. Do not share them with anyone who should not see it, and look up only orders that are yours or that you are authorised to see.",
      ],
    },
    {
      heading: "Personal data",
      paragraphs: [
        "We use your data as the Privacy Notice explains. We only send you promotions if you tick the box to receive them, and you can stop receiving them at any time.",
      ],
    },
    {
      heading: "Site content",
      paragraphs: [
        "The texts about compounds are informational and describe published research. They do not promise results.",
        "The brand, texts, images and design of the site belong to NEOGEN or to those who allow it to use them. You may not copy them for commercial purposes without written permission.",
      ],
    },
    {
      heading: "Liability",
      paragraphs: [
        "From the moment you receive the material, handling it is your responsibility and must be left to qualified personnel.",
        "As far as the law allows, NEOGEN is not liable for damage caused by a use contrary to these terms. This does not exclude any liability the law does not allow to be excluded.",
      ],
    },
    {
      heading: "Changes to these terms",
      paragraphs: [
        "We may update these terms. Each order is governed by the version you accepted when you placed it, and that version is recorded with the order.",
      ],
    },
    {
      heading: "Applicable law and disputes",
      paragraphs: [
        "The federal laws of Mexico apply. If you have a complaint, call us first; you can also go to Mexico's consumer protection agency (Profeco).",
        "For anything not resolved that way, the courts of {venue} have jurisdiction, unless the law gives you the right to go to others.",
        "If the Spanish and English versions differ, the Spanish version prevails.",
      ],
    },
  ],
};
