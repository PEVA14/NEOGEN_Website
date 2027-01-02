"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useBag } from "@/domain/bag";
import { noticesFor } from "@/domain/notices/notices";
import { noticesMayAppearOn, productOf } from "@/domain/notices/places";
import { endVisitNotices, rememberSeen, visit } from "@/domain/notices/visit";
import { splitLocaleFromPath } from "@/i18n/routing";

import styles from "./NoticeHost.module.css";

import type { PublicNotice, PublicNotices } from "@/domain/notices/types";
import type { NoticeLedge } from "./NoticeLedge";

type Locale = "es" | "en";

/** The page is seen, and an announcement has its turn, before any notice. */
const FIRST_MS = 6000;
/** How often it looks at whether it is in the way. */
const TICK_MS = 250;
const LEAVE_MS = 220;
/** The room it needs: the ledge, its words on two lines, and the vial above. */
const ROOM = { width: 328, height: 150, edge: 24 };

const asked: Partial<Record<Locale, Promise<PublicNotices | null>>> = {};

/** What there is to say now. Any failure is "nothing": the shop carries on. */
function current(locale: Locale): Promise<PublicNotices | null> {
  return (asked[locale] ??= fetch(`/api/notificaciones?idioma=${locale}`, {
    credentials: "omit",
    priority: "low",
    signal: AbortSignal.timeout(8000),
  })
    .then(async (response) =>
      response.ok ? ((await response.json()) as { notices: PublicNotices | null }).notices : null,
    )
    .catch(() => null));
}

/** The height of the buy bar at the foot of a phone, while it is there. */
function dockHeight(): number {
  const dock = document.querySelector('[data-docked="true"]');
  return dock ? dock.getBoundingClientRect().height : 0;
}

/** Is there something open, or a buy button, where it stands or would stand? */
function inTheWay(rect: { left: number; right: number; top: number; bottom: number }): boolean {
  if (document.querySelector("dialog[open]")) return true;
  return [...document.querySelectorAll("[data-keep-clear]")].some((el) => {
    const r = el.getBoundingClientRect();
    return (
      r.width > 0 &&
      r.left < rect.right &&
      r.right > rect.left &&
      r.top < rect.bottom &&
      r.bottom > rect.top
    );
  });
}

function roomFor(position: PublicNotices["position"]) {
  const width = Math.min(ROOM.width, window.innerWidth) + ROOM.edge;
  if (position === "top") {
    const header = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
    return { left: 0, right: width, top: header, bottom: header + ROOM.height + ROOM.edge };
  }
  const bottom = window.innerHeight - dockHeight();
  return { left: 0, right: width, top: bottom - ROOM.height - ROOM.edge, bottom };
}

/**
 * SHOWS THE SMALL NOTICES, one after another, each once in a visit.
 *
 * They are the least important thing on the page and behave like it: nothing
 * is asked until the page has loaded and a few seconds have passed, they never
 * stand over a buy button or under an open window, they wait while a pointer
 * or the keyboard is on them, and closing one ends them all. Adding to the bag
 * ends them on that page: the visitor is doing what the page is for.
 *
 * They are not announced to a screen reader. What they say about the shop is
 * written on the page; interrupting somebody every half minute is not worth
 * the rest. They can be found as a labelled region while they are there.
 */
export function NoticeHost({
  locale,
  labels,
}: {
  locale: Locale;
  labels: { label: string; close: string };
}) {
  const { path } = splitLocaleFromPath(usePathname());
  const { bag, hydrated } = useBag();
  const units = bag.lines.reduce((n, line) => n + line.quantity, 0);
  const [shown, setShown] = useState<{
    path: string;
    notice: PublicNotice;
    position: PublicNotices["position"];
    Ledge: typeof NoticeLedge;
    leaving: boolean;
  } | null>(null);
  const [lift, setLift] = useState(0);
  const place = useRef<HTMLElement>(null);
  const held = useRef(false);
  const stop = useRef<() => void>(() => {});

  useEffect(() => {
    if (!noticesMayAppearOn(path) || visit().closed) return;
    let here = true;
    let timer = 0;
    const wait = (ms: number) =>
      new Promise<void>((done) => {
        timer = window.setTimeout(done, ms);
      });
    const loaded = () =>
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise<void>((done) =>
            window.addEventListener("load", () => done(), { once: true, passive: true }),
          );
    stop.current = () => {
      here = false;
      window.clearTimeout(timer);
      held.current = false;
      setShown(null);
    };

    const run = async () => {
      await loaded();
      await wait(FIRST_MS);
      if (!here || visit().closed) return;
      const found = await current(locale);
      if (!here || !found) return;
      const queue = noticesFor(found.notices, productOf(path), visit().seen);
      if (queue.length === 0) return;
      const { NoticeLedge: Ledge } = await import("./NoticeLedge");

      for (const notice of queue) {
        while (here && (document.hidden || inTheWay(roomFor(found.position)))) await wait(1000);
        if (!here || visit().closed) return;
        setLift(found.position === "bottom" ? dockHeight() : 0);
        setShown({ path, notice, position: found.position, Ledge, leaving: false });
        rememberSeen(notice.id);

        for (let left = found.stay * 1000; here && left > 0;) {
          await wait(TICK_MS);
          if (!here) return;
          if (found.position === "bottom") setLift(dockHeight());
          const rect = place.current?.getBoundingClientRect();
          if (rect && inTheWay(rect) && !held.current) break;
          if (!held.current && !document.hidden) left -= TICK_MS;
        }
        if (!here) return;
        setShown((s) => s && { ...s, leaving: true });
        await wait(LEAVE_MS);
        if (!here) return;
        setShown(null);
        await wait(found.gap * 1000);
      }
    };
    run().catch(() => {
      /* A file that did not arrive. A notice is never worth an error. */
    });
    return () => stop.current();
  }, [path, locale]);

  /* More in the bag than before: out of the way, on this page. */
  const before = useRef<number | null>(null);
  useEffect(() => {
    if (!hydrated) return;
    if (before.current !== null && units > before.current) stop.current();
    before.current = units;
  }, [hydrated, units]);

  if (!shown || shown.path !== path) return null;
  const { Ledge, notice, position, leaving } = shown;
  return (
    <aside
      ref={place}
      className={styles.place}
      data-position={position}
      style={{ "--notice-lift": `${lift}px` } as React.CSSProperties}
      aria-label={labels.label}
      onPointerEnter={() => (held.current = true)}
      onPointerLeave={() => (held.current = false)}
      onFocus={() => (held.current = true)}
      onBlur={() => (held.current = false)}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        endVisitNotices();
        stop.current();
      }}
    >
      <Ledge
        key={notice.id}
        title={notice.title}
        text={notice.text}
        image={notice.image}
        closeLabel={labels.close}
        leaving={leaving}
        onClose={() => {
          endVisitNotices();
          stop.current();
        }}
      />
    </aside>
  );
}
