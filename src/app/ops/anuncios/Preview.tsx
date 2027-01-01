"use client";

import { useEffect, useRef, useState } from "react";

import { AnnouncementPiece } from "@/components/announcement/AnnouncementPiece";
import { PANEL_IMAGES } from "@/domain/announcement/image";

import styles from "./anuncios.module.css";

import type { PublicAnnouncement } from "@/domain/announcement/content";

const SCREENS = {
  computadora: { label: "Computadora", width: 1280, height: 800 },
  telefono: { label: "Teléfono", width: 390, height: 780 },
} as const;
type Screen = keyof typeof SCREENS;

/**
 * THE STOREFRONT'S OWN ANNOUNCEMENT, drawn on a screen of the real size and
 * shrunk to fit. Nothing here is a copy of the design: what changes there
 * changes here. It is a picture, so nothing in it can be pressed.
 */
export function Preview({
  announcement,
  initial = "computadora",
}: {
  announcement: PublicAnnouncement;
  initial?: Screen;
}) {
  const [screen, setScreen] = useState<Screen>(initial);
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
      <div ref={frame} className={styles.frame}>
        <div
          className={styles.screen}
          style={{ inlineSize: width * scale, blockSize: height * scale }}
          role="group"
          aria-label={`Así se ve en ${label === "Teléfono" ? "un teléfono" : "una computadora"}`}
        >
          {announcement.layout === "photo" && !announcement.image ? (
            <p className={styles.blank}>Elige una fotografía para ver cómo queda.</p>
          ) : null}
          <div
            inert
            hidden={announcement.layout === "photo" && !announcement.image}
            className={styles.canvas}
            style={{ inlineSize: width, blockSize: height, transform: `scale(${scale})` }}
          >
            <AnnouncementPiece
              announcement={announcement}
              imageBase={PANEL_IMAGES}
              locale={announcement.lang}
              labels={{ close: "Cerrar", newTab: "se abre en otra pestaña" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
