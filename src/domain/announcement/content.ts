import type { AnnouncementContent, AnnouncementText } from "./types";

/**
 * WHAT MAY BE WRITTEN, and when it is complete enough to publish.
 *
 * The limits are the design's: the piece is a few lines beside a photograph.
 */
export const LIMITS = {
  name: 80,
  title: 80,
  message: 700,
  ctaLabel: 30,
  ctaHref: 500,
  imageAlt: 200,
} as const;

/** Plain text: no control characters, one kind of line break, one blank line at most. */
export function cleanText(raw: string, multiline = false): string {
  const text = raw
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    /* Invisible characters, and the marks that reverse the reading direction. */
    .replace(
      /[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200b\u202a-\u202e\u2060-\u2069\ufeff]/g,
      " ",
    );
  return multiline
    ? text
        .replace(/[ \u00a0]+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim()
    : text.replace(/\s+/g, " ").trim();
}

/** The message as paragraphs, each a list of lines. */
export function paragraphs(message: string): string[][] {
  return message
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => p.split("\n"));
}

export type LinkProblem = "link_unsafe" | "link_invalid" | "link_unknown_page";
export type LinkResult = { ok: true; href: string } | { ok: false; reason: LinkProblem };

/**
 * WHERE THE BUTTON MAY LEAD: a page of this storefront, or an https address.
 *
 * A link copied from the site's own address bar becomes its path without the
 * language, so the English site follows it in English. Every other scheme
 * (`javascript:`, `data:`, `http:`, `mailto:`) is refused, and so is an address
 * that carries a user name, the usual disguise for another site.
 */
export function cleanLink(
  raw: string,
  site: { hosts: readonly string[]; isPage: (path: string) => boolean },
): LinkResult {
  const typed = raw.trim();
  if (!typed) return { ok: true, href: "" };
  if (typed.length > LIMITS.ctaHref || /[\s\\\u0000-\u001f]/.test(typed)) {
    return { ok: false, reason: "link_invalid" };
  }
  const page = (path: string, rest: string): LinkResult => {
    const bare = path.replace(/^\/(es|en)(?=\/|$)/, "").replace(/\/+$/, "") || "/";
    return site.isPage(bare)
      ? { ok: true, href: `${bare}${rest}` }
      : { ok: false, reason: "link_unknown_page" };
  };
  if (typed.startsWith("/") && !typed.startsWith("//")) {
    const url = new URL(typed, "https://x.invalid");
    return page(url.pathname, url.search + url.hash);
  }
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(typed)?.[1]?.toLowerCase();
  if (scheme && scheme !== "https") return { ok: false, reason: "link_unsafe" };
  if (typed.startsWith("//")) return { ok: false, reason: "link_unsafe" };
  /* "instagram.com/neogen", as people type it. */
  const full = scheme ? typed : `https://${typed}`;
  let url: URL;
  try {
    url = new URL(full);
  } catch {
    return { ok: false, reason: "link_invalid" };
  }
  if (url.username || url.password) return { ok: false, reason: "link_unsafe" };
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(url.hostname)) {
    return { ok: false, reason: "link_invalid" };
  }
  if (site.hosts.includes(url.hostname)) return page(url.pathname, url.search + url.hash);
  return { ok: true, href: url.href };
}

export type ContentField = "title" | "message" | "ctaLabel" | "ctaHref" | "imageAlt" | "en";

/** What is still missing before visitors can see it. */
export function missing(c: AnnouncementContent): Partial<Record<ContentField, string>> {
  const out: Partial<Record<ContentField, string>> = {};
  if (!c.title) out.title = "title_missing";
  if (!c.message && !c.image) out.message = "message_missing";
  if (c.image && !c.imageAlt) out.imageAlt = "alt_missing";
  if (c.ctaLabel && !c.ctaHref) out.ctaHref = "link_missing";
  if (c.ctaHref && !c.ctaLabel) out.ctaLabel = "label_missing";
  if (c.en) {
    const gaps =
      !c.en.title ||
      (Boolean(c.message) && !c.en.message) ||
      (Boolean(c.ctaLabel) && !c.en.ctaLabel) ||
      (Boolean(c.image) && !c.en.imageAlt);
    if (gaps) out.en = "en_incomplete";
  }
  return out;
}

/** What one visitor receives: the words in their language, and nothing internal. */
export interface PublicAnnouncement extends AnnouncementText {
  /** Changes only when an operator asks to show it again. */
  key: string;
  /** The language the words are really in. */
  lang: "es" | "en";
  ctaHref: string;
  image: AnnouncementContent["image"];
}

export function publicView(
  a: { id: string; edition: number; content: AnnouncementContent },
  locale: "es" | "en",
): PublicAnnouncement {
  const { en, ctaHref, image, ...es } = a.content;
  const text: AnnouncementText = locale === "en" && en ? en : es;
  return {
    key: `${a.id}.${a.edition}`,
    lang: locale === "en" && en ? "en" : "es",
    title: text.title,
    message: text.message,
    ctaLabel: text.ctaLabel,
    imageAlt: text.imageAlt,
    ctaHref,
    image,
  };
}
