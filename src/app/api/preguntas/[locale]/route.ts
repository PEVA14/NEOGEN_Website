import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { researchQuestions } from "@/server/researchHome";

/**
 * RESEARCH'S QUESTIONS, AS STATIC JSON — one file per locale, fetched when a
 * reader opens the search. Built from the same registries as the pages, and
 * everything in it is already public on one of them.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string }> },
): Promise<Response> {
  const { locale } = await params;
  if (!isLocale(locale)) return Response.json({ error: "not_found" }, { status: 404 });
  return Response.json(researchQuestions(locale, await getDictionary(locale)));
}
