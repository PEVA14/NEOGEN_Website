import { visibleNotices } from "@/server/notices";

/**
 * THE SMALL NOTICES OF THE MOMENT, for the storefront to fetch once a page has
 * finished loading. `{ notices: null }` when there are none.
 *
 * Never cached outside the server, like the announcements: what an operator
 * turns off is off at once. It costs no database query (`server/notices.ts`).
 */
export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const locale = new URL(request.url).searchParams.get("idioma") === "en" ? "en" : "es";
  return Response.json(
    { notices: await visibleNotices(locale) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
