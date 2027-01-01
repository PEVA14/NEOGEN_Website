"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { whenStill } from "@/components/experience/scrollQuiet";
import { mayShow, rememberClosed } from "@/domain/announcement/closed";
import { mayAppearOn } from "@/domain/announcement/places";
import { splitLocaleFromPath } from "@/i18n/routing";
import { prefersReducedMotion } from "@/lib/reducedMotion";

import type { PublicAnnouncement } from "@/domain/announcement/content";
import type { AnnouncementDialog } from "./AnnouncementDialog";
import type { AnnouncementLabels } from "./AnnouncementPiece";
import type { HomeEffects } from "./effects/HomeEffects";

type Locale = "es" | "en";

/** The page is seen before anything is laid on it. */
const BEAT_MS = 900;
/** Nobody is scrolling or pointing at something for this long. */
const STILL_MS = 600;
/** Past this the visitor is reading: it waits for the next page they open. */
const WINDOW_MS = 10_000;
/** The homepage's effects let the window come first, if there is to be one. */
const AFTER_WINDOW_MS = 2500;

/*
 * ONE VISIT, one announcement at most. Both live as long as the document: a
 * page change inside the site is the same visit, a reload is another.
 */
let finished = false;
const asked: Partial<Record<Locale, Promise<PublicAnnouncement | null>>> = {};

const wait = (ms: number) => new Promise<void>((done) => window.setTimeout(done, ms));

function pageLoaded(): Promise<void> {
  if (document.readyState === "complete") return Promise.resolve();
  return new Promise((done) =>
    window.addEventListener("load", () => done(), { once: true, passive: true }),
  );
}

/** A tab opened behind another one waits until somebody looks at it. */
function looked(): Promise<void> {
  if (document.visibilityState === "visible") return Promise.resolve();
  return new Promise((done) => {
    const check = () => {
      if (document.visibilityState !== "visible") return;
      document.removeEventListener("visibilitychange", check);
      done();
    };
    document.addEventListener("visibilitychange", check);
  });
}

const idle = () =>
  new Promise<void>((done) => {
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(() => done(), { timeout: 2000 });
    } else window.setTimeout(done, 200);
  });

/** What there is to say now. Any failure is "nothing": the shop carries on. */
function current(locale: Locale): Promise<PublicAnnouncement | null> {
  return (asked[locale] ??= fetch(`/api/anuncios/actual?idioma=${locale}`, {
    credentials: "omit",
    priority: "low",
    signal: AbortSignal.timeout(8000),
  })
    .then(async (response) =>
      response.ok
        ? ((await response.json()) as { announcement: PublicAnnouncement | null }).announcement
        : null,
    )
    .catch(() => null));
}

/**
 * SHOWS THE ANNOUNCEMENT OF THE MOMENT, once, to somebody who has just arrived.
 *
 * It is the last thing a page does: it asks after the page has loaded and the
 * browser is idle, and the window itself (`AnnouncementDialog`) is a file
 * nobody downloads unless there is something to show that they have not closed.
 * It renders nothing on the server, so it moves nothing on the page.
 *
 * It gives way to the visitor. It opens only where `mayAppearOn` says, when
 * the page is still, with no other window open, and never after they have
 * pressed or typed something on that page: then it waits for the next one.
 *
 * ITS EFFECTS ON THE HOMEPAGE do not depend on the window: they are there for
 * everybody while the announcement is up, also for who has closed it. They are
 * another file, asked for just as late, and never by a device that prefers
 * less motion.
 */
export function AnnouncementHost({
  locale,
  labels,
}: {
  locale: Locale;
  labels: AnnouncementLabels;
}) {
  const { path } = splitLocaleFromPath(usePathname());
  const [shown, setShown] = useState<{
    path: string;
    announcement: PublicAnnouncement;
    Dialog: typeof AnnouncementDialog;
  } | null>(null);

  const [home, setHome] = useState<{
    locale: Locale;
    announcement: PublicAnnouncement;
    Effects: typeof HomeEffects;
  } | null>(null);

  useEffect(() => {
    if (finished || !mayAppearOn(path)) return;
    let here = true;
    let acted = false;
    let cancelStill = () => {};
    const act = () => {
      acted = true;
    };
    const still = () =>
      new Promise<void>((done) => {
        cancelStill = whenStill(done, STILL_MS);
      });
    for (const type of ["click", "keydown"] as const) {
      window.addEventListener(type, act, { passive: true, capture: true });
    }

    const arrive = async () => {
      await pageLoaded();
      await looked();
      await idle();
      if (!here) return;
      const since = performance.now();
      const beat = wait(BEAT_MS);
      const found = await current(locale);
      if (!found || !mayShow(found.key)) {
        finished = true;
        return;
      }
      const { AnnouncementDialog: Dialog, withPicture } = await import("./AnnouncementDialog");
      const announcement = await withPicture(found);
      if (!announcement) {
        finished = true;
        return;
      }
      await beat;
      while (here && !acted && performance.now() - since < WINDOW_MS) {
        await still();
        if (!here || acted) return;
        if (document.visibilityState === "visible" && !document.querySelector("dialog[open]")) {
          finished = true;
          /* Closed in another tab while this one was loading. */
          if (mayShow(found.key)) setShown({ path, announcement, Dialog });
          return;
        }
        await wait(STILL_MS);
      }
    };
    arrive().catch(() => {
      /* A file that did not arrive. An announcement is never worth an error. */
    });

    return () => {
      here = false;
      cancelStill();
      for (const type of ["click", "keydown"] as const) {
        window.removeEventListener(type, act, { capture: true });
      }
    };
  }, [path, locale]);

  useEffect(() => {
    if (path !== "/" || home?.locale === locale) return;
    let here = true;
    const arrive = async () => {
      await pageLoaded();
      await looked();
      await idle();
      const announcement = here ? await current(locale) : null;
      if (!announcement?.effects.home.length || prefersReducedMotion()) return;
      const [{ HomeEffects: Effects }] = await Promise.all([
        import("./effects/HomeEffects"),
        finished ? null : wait(AFTER_WINDOW_MS),
      ]);
      if (here) setHome({ locale, announcement, Effects });
    };
    arrive().catch(() => {});
    return () => {
      here = false;
    };
  }, [path, locale, home]);

  /* The back button, with it open: they saw it and left it. */
  useEffect(() => {
    if (shown && shown.path !== path) rememberClosed(shown.announcement.key);
  }, [shown, path]);

  if (!shown || shown.path !== path) {
    if (path !== "/" || home?.locale !== locale) return null;
    const { announcement, Effects } = home;
    return <Effects effects={announcement.effects.home} id={announcement.key} labels={labels} />;
  }
  const { Dialog, announcement } = shown;
  return (
    <Dialog
      announcement={announcement}
      locale={locale}
      labels={labels}
      onDismiss={() => rememberClosed(announcement.key)}
      onClosed={() => setShown(null)}
    />
  );
}
