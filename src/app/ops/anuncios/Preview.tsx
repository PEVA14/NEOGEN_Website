"use client";

import { useEffect, useRef, useState } from "react";

import { AnnouncementPiece } from "@/components/announcement/AnnouncementPiece";
import { useEffects } from "@/components/announcement/effects/useEffects";
import { Wordmark } from "@/components/brand/Wordmark";
import { PANEL_IMAGES } from "@/domain/announcement/image";
import { useReducedMotion } from "@/hooks/useReducedMotion";

import panel from "../ops.module.css";
import styles from "./anuncios.module.css";

import type { PublicAnnouncement } from "@/domain/announcement/content";
import type { EffectId } from "@/domain/announcement/types";

const SCREENS = {
  computadora: { label: "Computadora", width: 1280, height: 800 },
  telefono: { label: "Teléfono", width: 390, height: 780 },
} as const;
type Screen = keyof typeof SCREENS;
const LABELS = {
  close: "Cerrar",
  newTab: "se abre en otra pestaña",
  effectsOff: "",
  effectsOn: "",
};
const VIEWS = { window: "Anuncio", home: "Portada" } as const;
type View = keyof typeof VIEWS;

/**
 * THE STOREFRONT'S OWN ANNOUNCEMENT, drawn on a screen of the real size and
 * shrunk to fit. Nothing here is a copy of the design: what changes there
 * changes here. It is a picture, so nothing in it can be pressed.
 *
 * With effects on the homepage it has a second view: the real effects, over a
 * drawing of the page with its two grounds, the black and the paper.
 */
export function Preview({
  announcement,
  look,
}: {
  announcement: PublicAnnouncement;
  /** Asked for by the editor; a higher `at` is a new request. */
  look?: { place: View; at: number };
}) {
  const [screen, setScreen] = useState<Screen>("computadora");
  const [view, setView] = useState<View>("window");
  const [asked, setAsked] = useState(look?.at ?? 0);
  if (look && look.at !== asked) {
    setAsked(look.at);
    setView(look.place);
  }
  const [again, setAgain] = useState(0);
  const calm = useReducedMotion();
  const { effects } = announcement;
  const home = view === "home" && effects.home.length > 0;
  const moving = home || effects.window.length > 0;
  const blank = !home && announcement.layout === "photo" && !announcement.image;
  const frame = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(0);
  const { width, height, label } = SCREENS[screen];

  useEffect(() => {
    const node = frame.current;
    if (!node) return;
    const watch = new ResizeObserver(([entry]) => setRoom(entry.contentRect.width));
    watch.observe(node);
    return () => watch.disconnect();
  }, []);

  /* A phone is never drawn larger than in the hand. */
  const scale = room ? Math.min(1, room / width) : 0;

  return (
    <div className={styles.preview}>
      <div className={styles.controls}>
        <div className={styles.screens} role="group" aria-label="Tamaño de la vista previa">
          {(Object.keys(SCREENS) as Screen[]).map((s) => (
            <button
              key={s}
              type="button"
              className={styles.screenButton}
              aria-pressed={s === screen}
              onClick={() => setScreen(s)}
            >
              {SCREENS[s].label}
            </button>
          ))}
        </div>
        {effects.home.length > 0 ? (
          <div className={styles.screens} role="group" aria-label="Qué se ve">
            {(Object.keys(VIEWS) as View[]).map((v) => (
              <button
                key={v}
                type="button"
                className={styles.screenButton}
                aria-pressed={v === view}
                onClick={() => setView(v)}
              >
                {VIEWS[v]}
              </button>
            ))}
          </div>
        ) : null}
        {moving && !calm && !blank ? (
          <button type="button" className={panel.linkButton} onClick={() => setAgain(again + 1)}>
            Repetir efectos
          </button>
        ) : null}
      </div>
      {moving && calm ? (
        <p className={panel.hint}>
          Tu equipo pide menos movimiento, así que aquí no se ven los efectos. Quien tenga ese
          ajuste tampoco los verá en la tienda.
        </p>
      ) : null}
      <div ref={frame} className={styles.frame}>
        <div
          className={styles.screen}
          style={{ inlineSize: width * scale, blockSize: height * scale }}
          role="group"
          aria-label={`Así se ve en ${label === "Teléfono" ? "un teléfono" : "una computadora"}`}
        >
          {blank ? <p className={styles.blank}>Elige una fotografía para ver cómo queda.</p> : null}
          <div
            inert
            hidden={blank}
            className={styles.canvas}
            style={{ inlineSize: width, blockSize: height, transform: `scale(${scale})` }}
          >
            {home ? (
              <Homepage key={`${screen}${again}`} effects={effects.home} phone={width < 768} />
            ) : (
              <AnnouncementPiece
                key={`${screen}${again}`}
                announcement={announcement}
                imageBase={PANEL_IMAGES}
                locale={announcement.lang}
                labels={LABELS}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** The homepage in two strokes: what matters here is what falls over it. */
function Homepage({ effects, phone }: { effects: readonly EffectId[]; phone: boolean }) {
  const { front, drawn } = useEffects(effects);
  return (
    <div className={styles.home}>
      <div className={styles.homeHero}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/images/home/hero-${phone ? "compact" : "full"}-reta-v12.webp`} alt="" />
      </div>
      <p className={styles.homePaper}>
        <Wordmark />
      </p>
      {drawn ? <canvas ref={front} className={styles.air} aria-hidden="true" /> : null}
    </div>
  );
}
