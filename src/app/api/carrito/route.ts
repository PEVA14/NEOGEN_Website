import { bagFacts } from "@/server/bagFacts";

/**
 * PRICES AND STOCK FOR THE BAG, as JSON (`server/bagFacts`). One file for
 * everyone, rebuilt on the catalogue's own five minutes: nothing about the
 * visitor or their bag is sent to ask for it.
 */
export const dynamic = "force-static";
export const revalidate = 300;

export async function GET(): Promise<Response> {
  return Response.json(await bagFacts());
}
