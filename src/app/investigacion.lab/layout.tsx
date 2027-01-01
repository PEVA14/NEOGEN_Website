import { IBM_Plex_Mono, Instrument_Sans } from "next/font/google";
import localFont from "next/font/local";
import { notFound } from "next/navigation";

import { siteConfig } from "@/config/site";

import "@/styles/globals.css";
import "@/components/investigacion-lab/lab.css";

import type { Metadata } from "next";

/**
 * REVIEW ONLY (31 December 2026): four prototypes for Research. The owner approved D, the mix.
 * A, B and C stay as the explorations it came from.
 *
 * Its own root layout, like `/ops`, so nothing of the shop changes or is
 * loaded. The dot in `investigacion.lab` keeps the locale proxy away (it skips
 * addresses with a dot), which is why no existing file had to be edited.
 * A real 404 on the public site. Delete this folder, `components/investigacion-lab`,
 * `public/investigacion-lab` and `scripts/investigacion-lab` once it is decided.
 */
const PUBLIC_SITE = process.env.VERCEL_ENV === "production";

const sans = Instrument_Sans({ subsets: ["latin", "latin-ext"], axes: ["wdth"], display: "swap", variable: "--font-instrument-sans" });
const mono = IBM_Plex_Mono({ subsets: ["latin", "latin-ext"], weight: ["400", "500"], display: "swap", variable: "--font-ibm-plex-mono" });
/** STIX Two Text: drawn for scientific journals, SIL Open Font License 1.1. Direction B only. */
const stix = localFont({
  src: [
    { path: "../../components/investigacion-lab/fuentes/stix-two.woff", style: "normal", weight: "400 700" },
    { path: "../../components/investigacion-lab/fuentes/stix-two-italica.woff", style: "italic", weight: "400 700" },
  ],
  variable: "--font-stix",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  /** Each page names itself, as `check:output` asks of every built page. */
  alternates: { canonical: "./" },
  title: { default: "Investigación, exploración", template: "%s · Exploración" },
  robots: { index: false, follow: false, nocache: true },
};

export default function LabLayout({ children }: { children: React.ReactNode }) {
  if (PUBLIC_SITE) notFound();
  return (
    <html lang="es-MX" data-scroll-behavior="smooth" className={`${sans.variable} ${mono.variable} ${stix.variable}`}>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
