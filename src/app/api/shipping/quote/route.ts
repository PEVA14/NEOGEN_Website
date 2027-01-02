import { deliveryAnswer, methodsFor, type DeliveryAnswer } from "@/domain/checkout";
import { destinationOf, normaliseAddress } from "@/domain/checkout/validate";
import { hasMadeToOrder } from "@/domain/fulfilment";
import { currentDraft } from "@/server/checkout/session";
import { clientAddress } from "@/server/security/rateLimit";
import { quoteEarly, shippingQuotesEnabled } from "@/server/shipping/quote";

/**
 * HOW THE ORDER WOULD ARRIVE — asked while the address is still being written,
 * so the answer stands in the same form (`DeliveryChoice`).
 *
 * It says what a customer may be told: the service, its days and what they would
 * pay. Never the carrier or what it costs NEOGEN. And it decides nothing: what is
 * chosen is looked up again in the quote the server kept (`submitDetails`).
 *
 * A request only counts with a checkout in progress (the session cookie is
 * SameSite=Lax, so another site's page cannot send it), a valid destination,
 * and room in `RULES.shippingQuoteEarly`. Anything else gets no answer.
 */
const MAX_BODY = 1024;

const reply = (answer: DeliveryAnswer | null) =>
  Response.json({ answer }, { headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request): Promise<Response> {
  const text = await request.text();
  if (text.length > MAX_BODY) return reply(null);
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return reply(null);
  }
  if (typeof body !== "object" || body === null) return reply(null);
  const destination = destinationOf(body);
  const draft = destination && (await currentDraft());
  if (!destination || !draft || draft.orderId) return reply(null);

  const address = normaliseAddress(destination);
  if (!shippingQuotesEnabled()) return reply({ methods: methodsFor(address), error: null });

  const again = "again" in body && body.again === true;
  const stored = await quoteEarly(draft, address, clientAddress(request.headers), again);
  return reply(
    stored && (stored.quote || stored.error)
      ? deliveryAnswer(stored, address, hasMadeToOrder(draft.snapshot.lines))
      : { methods: [], error: "provider_error" },
  );
}
