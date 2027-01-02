import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { siteSearchIndex } from "@/server/siteSearch";

/**
 * THE SITE SEARCH'S INDEX, AS JSON — one file per locale, fetched the first
 * time a visitor opens the search. Rebuilt on the same five minutes as the
 * catalogue, so a stock state here is as fresh as the one on the page it opens.
 */
export const dynamic = "force-static";
export const dynamicParams = false;
export const revalidate = 300;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string }> },
): Promise<Response> {
  const { locale } = await params;
  if (!isLocale(locale)) return Response.json({ error: "not_found" }, { status: 404 });
  return Response.json(await siteSearchIndex(locale, await getDictionary(locale)));
}
