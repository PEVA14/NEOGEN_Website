import type { PolicyBody } from "@/content/policies";

/**
 * AVISO DE PRIVACIDAD — approved by counsel as written (owner, 2027-01-01).
 * Changed since, at the owner's request and not yet read by counsel: it names
 * NEOGEN instead of the seller's legal name.
 *
 * Written by Claude at the owner's request, from what the code actually
 * collects and sends, against the LFPDPPP of 20 March 2025 (arts. 7, 10, 15,
 * 16, 28, 31, 35 and 36).
 *
 * KEEP IT TRUE. It describes behaviour, so a change to any of these is a
 * change to this text: the checkout's fields, who receives an order's data
 * (`payments/`, `shipping/`, the email channel), the cookies in
 * `server/checkout/session.ts`, `DRAFT_TTL_HOURS`, analytics, or Atlas, which
 * is off (`config/features.ts`) and deliberately not mentioned.
 *
 * FOR COUNSEL: whether the providers outside Mexico are processors or
 * transfers, and how long orders are kept (no number is promised here).
 */
export const PRIVACY: PolicyBody = {
  es: [
    {
      heading: "Quién es responsable de tus datos",
      paragraphs: [
        "NEOGEN, con domicilio en {sellerAddress}, es responsable de los datos personales que nos das en este sitio. Para cualquier asunto sobre tus datos escribe a {email}.",
      ],
    },
    {
      heading: "Qué datos usamos",
      paragraphs: [
        "Para un pedido te pedimos nombre, correo, teléfono y dirección de entrega, con el nombre de quien recibe y las indicaciones que escribas. Guardamos también lo que compraste, lo que aceptaste al comprar y el estado del pago y del envío.",
        "Los datos de tu tarjeta los escribes en los campos de Mercado Pago. NEOGEN no recibe ni guarda el número de la tarjeta ni su código de seguridad.",
        "Al visitar el sitio se procesan datos técnicos, como tu dirección IP, para mostrarlo y protegerlo.",
        "No te pedimos datos personales sensibles, como los de salud. Por favor, no los escribas en el pedido.",
      ],
    },
    {
      heading: "Para qué los usamos",
      paragraphs: [
        "Son necesarios para registrar y cobrar tu pedido, entregarlo, avisarte de su estado, atender aclaraciones, cancelaciones y devoluciones, prevenir fraudes y cumplir nuestras obligaciones fiscales y legales. Sin ellos no podemos atender tu pedido.",
        "Solo si marcas la casilla de promociones usamos también tu nombre, correo y teléfono para enviarte promociones y novedades de NEOGEN. Esta finalidad es opcional: si no la aceptas, tu compra no cambia en nada.",
      ],
    },
    {
      heading: "Cómo dejar de recibir promociones",
      paragraphs: [
        "Puedes retirar tu consentimiento cuando quieras, sin costo: escribe a {email} desde el correo de tu pedido y dejaremos de enviarte promociones. Seguirás recibiendo los avisos de tus pedidos.",
      ],
    },
    {
      heading: "Con quién los compartimos",
      paragraphs: [
        "No vendemos tus datos ni los damos a terceros para que te hagan publicidad.",
        "Mercado Pago recibe tu correo, el total, el número de pedido y los datos que escribes en su formulario, para cobrar. El servicio de envíos y la paquetería reciben el nombre, el teléfono y la dirección de entrega, para entregar. Mientras escribes tu dirección, el servicio de envíos recibe solo el código postal, el estado, la ciudad y la colonia, para calcular el envío. Estos envíos de datos son necesarios para cumplir tu compra, así que no requieren un consentimiento aparte.",
        "También trabajan para nosotros proveedores de alojamiento, base de datos y correo electrónico, que tratan los datos solo para darnos su servicio. Algunos operan fuera de México, por ejemplo en Estados Unidos.",
        "Podemos entregar datos a una autoridad cuando la ley nos obliga.",
      ],
    },
    {
      heading: "Cuánto tiempo los guardamos",
      paragraphs: [
        "Guardamos los datos de un pedido mientras hacen falta para atenderlo, resolver aclaraciones y cumplir obligaciones fiscales y legales. Después se bloquean y se eliminan.",
        "Si empiezas una compra y no la terminas, lo que escribiste deja de usarse a las 48 horas y después se elimina.",
      ],
    },
    {
      heading: "Tus derechos",
      paragraphs: [
        "Puedes pedir acceso a tus datos, corregirlos, cancelarlos u oponerte a que los usemos (derechos ARCO), y también revocar el consentimiento que nos diste. El trámite es gratuito.",
        "Escribe a {email} con tu nombre y un medio para responderte, un documento que acredite tu identidad o la de quien te representa, qué derecho quieres ejercer y sobre qué datos. Si pides una corrección, dinos cuál es.",
        "Te respondemos en un máximo de 20 días hábiles. Si tu solicitud procede, la cumplimos dentro de los 15 días hábiles siguientes a la respuesta. La ley permite ampliar una vez cada plazo cuando hay un motivo justificado, y en ese caso te avisamos.",
        "Algunos datos no se pueden eliminar de inmediato porque la ley nos obliga a conservarlos. Si no estás de acuerdo con la respuesta, puedes acudir a la Secretaría Anticorrupción y Buen Gobierno.",
      ],
    },
    {
      heading: "Cookies y almacenamiento en tu navegador",
      paragraphs: [
        "Usamos solo lo necesario para que la tienda funcione: una cookie que recuerda tu compra en curso, otras que permiten abrir tus pedidos desde este navegador, y el contenido de tu bag, que se guarda en tu dispositivo. En el paso de pago, Mercado Pago puede usar sus propias cookies para procesar el cobro y prevenir fraudes.",
        "NEOGEN no usa cookies de publicidad.",
      ],
    },
    {
      heading: "Cambios a este aviso",
      paragraphs: [
        "Si cambiamos este aviso, publicaremos aquí la nueva versión con su fecha. Si queremos usar tus datos para algo distinto, antes te pediremos tu consentimiento.",
        "Si la versión en español y la versión en inglés difieren, vale la versión en español.",
      ],
    },
  ],
  en: [
    {
      heading: "Who is responsible for your data",
      paragraphs: [
        "NEOGEN, with its address at {sellerAddress}, is responsible for the personal data you give us on this site. For anything about your data, write to {email}.",
      ],
    },
    {
      heading: "What data we use",
      paragraphs: [
        "For an order we ask for your name, email, phone and delivery address, with the name of whoever receives it and any instructions you write. We also keep what you bought, what you accepted when buying, and the state of the payment and the delivery.",
        "You type your card details into Mercado Pago's fields. NEOGEN does not receive or store the card number or its security code.",
        "When you visit the site, technical data such as your IP address is processed to display it and protect it.",
        "We do not ask for sensitive personal data, such as health data. Please do not write any in the order.",
      ],
    },
    {
      heading: "What we use it for",
      paragraphs: [
        "It is needed to register and charge your order, deliver it, tell you its status, handle queries, cancellations and returns, prevent fraud, and meet our tax and legal obligations. Without it we cannot handle your order.",
        "Only if you tick the promotions box do we also use your name, email and phone to send you NEOGEN promotions and news. This purpose is optional: if you do not accept it, nothing about your purchase changes.",
      ],
    },
    {
      heading: "How to stop receiving promotions",
      paragraphs: [
        "You can withdraw your consent at any time, free of charge: write to {email} from the email of your order and we will stop sending you promotions. You will still receive notices about your orders.",
      ],
    },
    {
      heading: "Who we share it with",
      paragraphs: [
        "We do not sell your data or give it to third parties so they can advertise to you.",
        "Mercado Pago receives your email, the total, the order number and the details you type into its form, to take the payment. The shipping service and the carrier receive the name, phone and delivery address, to deliver. While you write your address, the shipping service receives only the postal code, state, city and colonia, to calculate the shipping. Sharing this data is necessary to fulfil your purchase, so it does not need separate consent.",
        "Hosting, database and email providers also work for us, and process the data only to give us their service. Some operate outside Mexico, for example in the United States.",
        "We may hand data to an authority when the law requires it.",
      ],
    },
    {
      heading: "How long we keep it",
      paragraphs: [
        "We keep an order's data for as long as it is needed to handle the order, resolve queries and meet tax and legal obligations. After that it is blocked and deleted.",
        "If you start a purchase and do not finish it, what you typed stops being used after 48 hours and is then deleted.",
      ],
    },
    {
      heading: "Your rights",
      paragraphs: [
        "You can ask for access to your data, correct it, cancel it or object to our using it (known in Mexico as ARCO rights), and also revoke the consent you gave us. It is free.",
        "Write to {email} with your name and a way to answer you, a document that proves your identity or that of your representative, which right you want to exercise and over which data. If you ask for a correction, tell us what it is.",
        "We answer within 20 business days. If your request is granted, we carry it out within 15 business days of the answer. The law allows each period to be extended once for a justified reason, and in that case we tell you.",
        "Some data cannot be deleted at once because the law requires us to keep it. If you disagree with the answer, you can go to Mexico's Secretaría Anticorrupción y Buen Gobierno.",
      ],
    },
    {
      heading: "Cookies and storage in your browser",
      paragraphs: [
        "We use only what the shop needs to work: a cookie that remembers your purchase in progress, others that let you open your orders from this browser, and the contents of your bag, which are kept on your device. On the payment step, Mercado Pago may use its own cookies to process the charge and prevent fraud.",
        "NEOGEN does not use advertising cookies.",
      ],
    },
    {
      heading: "Changes to this notice",
      paragraphs: [
        "If we change this notice, we will publish the new version here with its date. If we want to use your data for something different, we will ask for your consent first.",
        "If the Spanish and English versions differ, the Spanish version prevails.",
      ],
    },
  ],
};

/**
 * THE SHORT NOTICE, beside the fields that collect the data (LFPDPPP art. 16:
 * an online form shows a simplified notice and says where the full one is).
 * Shown wherever the full notice can be read.
 */
export const PRIVACY_SHORT = {
  es: "NEOGEN, con domicilio en {sellerAddress}, usa los datos de esta compra para registrar, cobrar y entregar tu pedido, y para avisarte de él. Las promociones son opcionales. Para limitar el uso de tus datos, escribe a {email}.",
  en: "NEOGEN, with its address at {sellerAddress}, uses the data in this purchase to register, charge and deliver your order, and to tell you about it. Promotions are optional. To limit the use of your data, write to {email}.",
} as const;
