import { notFound } from "next/navigation";

import { routes } from "@/config/routes";
import { isLocale } from "@/i18n/config";
import type { Lettering } from "@/components/brand/BrandLetter";
import { alternates } from "@/lib/alternates";

import { StoreView } from "../../productos/storeView";
import { HomeView, type ExploraDirection } from "../../homeView";

import type { RowMotion } from "@/components/catalog/RowScene";
import type { Metadata } from "next";

/**
 * REVIEW ONLY (overnight, 2026-12-31): the home page, or the catalogue, with one
 * alternative in place. Not linked from the site, not indexed, and a real 404 on the public
 * site: it exists locally and on Vercel Preview only. Delete the folder once it is not needed.
 */
const VIEWS: Record<
  string,
  { explora?: ExploraDirection; lettering?: Lettering; motion?: RowMotion }
> = {
  mosaico: { explora: "mosaico" },
  "explora-a": { explora: "a" },
  "explora-b": { explora: "b" },
  "explora-c": { explora: "c" },
  "tipografia-a": { lettering: "tinta" },
  "tipografia-b": { lettering: "relieve" },
  "tipografia-c": { lettering: "molecula" },
  "tipografia-d": { lettering: "materia" },
  "movimiento-previo": { motion: "cursor" },
  "movimiento-a": { motion: "encendido" },
  "movimiento-b": { motion: "lampara" },
  "movimiento-c": { motion: "travelling" },
};

const PUBLIC_SITE = process.env.VERCEL_ENV === "production";

export const dynamicParams = false;
export const generateStaticParams = () =>
  PUBLIC_SITE ? [] : Object.keys(VIEWS).map((vista) => ({ vista }));

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    title: "Exploración",
    robots: { index: false, follow: false },
    alternates: alternates(locale, routes.home),
  };
}

export default async function Exploration({
  params,
}: {
  params: Promise<{ locale: string; vista: string }>;
}) {
  const { locale, vista } = await params;
  const view = VIEWS[vista];
  if (PUBLIC_SITE || !isLocale(locale) || !view) notFound();
  const { motion, ...home } = view;
  if (motion) return <StoreView locale={locale} motion={motion} />;
  return <HomeView locale={locale} {...home} />;
}
