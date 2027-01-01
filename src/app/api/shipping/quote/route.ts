import { after } from "next/server";

import { destinationOf, normaliseAddress } from "@/domain/checkout/validate";
import { currentDraft } from "@/server/checkout/session";
import { clientAddress } from "@/server/security/rateLimit";
import { quoteEarly } from "@/server/shipping/quote";

/**
 * ASK FOR THE SHIPPING QUOTE EARLY — while the address is still being written.
 *
 * It starts the quote and answers at once, always 204: the browser learns
 * nothing from it, no rate and no error, because nothing here decides anything.
 * The delivery step reads the quote on the server and has the last word.
 *
 * A request only counts with a checkout in progress (the session cookie is
 * SameSite=Lax, so another site's page cannot send it), a valid destination,
 * and room in `RULES.shippingQuoteEarly`.
 */
const MAX_BODY = 1024;

export async function POST(request: Request): Promise<Response> {
  const done = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });

  const text = await request.text();
  if (text.length > MAX_BODY) return done();
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return done();
  }
  if (typeof body !== "object" || body === null) return done();
  const destination = destinationOf(body);
  const draft = destination && (await currentDraft());
  if (!destination || !draft) return done();

  const client = clientAddress(request.headers);
  after(() => quoteEarly(draft, normaliseAddress(destination), client));
  return done();
}
