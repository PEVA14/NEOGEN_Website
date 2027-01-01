import { visibleAnnouncement } from "@/server/announcements";

/**
 * THE ANNOUNCEMENT OF THE MOMENT, for the storefront to fetch once a page has
 * finished loading. `{ announcement: null }` when there is none.
 *
 * Never cached outside the server: a copy at the edge would keep showing what
 * an operator has just taken down. It costs no database query
 * (`server/announcements.ts`), so it needs no rate limit of its own.
 */
export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const locale = new URL(request.url).searchParams.get("idioma") === "en" ? "en" : "es";
  return Response.json(
    { announcement: await visibleAnnouncement(locale) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
