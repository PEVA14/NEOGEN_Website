import Link from "next/link";
import { useRef } from "react";

import { Wordmark } from "@/components/brand/Wordmark";
import { paragraphs } from "@/domain/announcement/content";
import { imageSource } from "@/domain/announcement/image";
import { localizePath } from "@/i18n/routing";

import styles from "./AnnouncementPiece.module.css";

import type { PublicAnnouncement } from "@/domain/announcement/content";

/** The words around the announcement's own, in the page's language. */
export interface AnnouncementLabels {
  close: string;
  /** Said after a link that leaves the site. */
  newTab: string;
}

/** Where a picture sits depends on its shape, so none is cropped hard. */
export function shapeOf(image: PublicAnnouncement["image"]): "text" | "wide" | "tall" {
  if (!image) return "text";
  return image.width / image.height >= 1.15 ? "wide" : "tall";
}

/** How large the picture is drawn, for the browser to choose a file. */
export const PICTURE_SIZES = {
  wide: "(min-width: 48rem) min(60rem, 100vw), 100vw",
  tall: "(min-width: 48rem) 29rem, 100vw",
} as const;

/**
 * THE ANNOUNCEMENT, AS A VISITOR SEES IT — the one drawing of it.
 *
 * The storefront puts it in a dialog and the panel puts it in a small screen;
 * both render this, so what an operator previews is what is published. It lays
 * itself out by the size of the box it is given (container queries), never by
 * the window's, which is what lets a phone be previewed on a computer.
 *
 * A photograph, a title, a few lines and at most one button. Wide pictures go
 * above the words, upright ones beside them, and without a picture the title
 * carries the page.
 */
export function AnnouncementPiece({
  announcement: a,
  imageBase,
  locale,
  labels,
  ids,
  phase,
  onClose,
  onFollow,
  onPictureLost,
}: {
  announcement: PublicAnnouncement;
  imageBase: string;
  locale: "es" | "en";
  labels: AnnouncementLabels;
  /** For the dialog's `aria-labelledby` and `aria-describedby`. */
  ids?: { title: string; message: string };
  /** Only the storefront moves it. */
  phase?: "enter" | "leave";
  onClose?: () => void;
  onFollow?: () => void;
  onPictureLost?: () => void;
}) {
  /* Selecting a date and letting go outside the paper is not a press outside. */
  const pressedOutside = useRef(false);
  const shape = shapeOf(a.image);
  const external = a.ctaHref.startsWith("https://");
  const words = a.lang === locale ? undefined : a.lang;
  const body = paragraphs(a.message);

  return (
    <div
      className={styles.stage}
      data-phase={phase}
      onPointerDown={(event) => {
        pressedOutside.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (pressedOutside.current && event.target === event.currentTarget) onClose?.();
      }}
    >
      <div className={styles.panel} data-shape={shape}>
        <button
          type="button"
          className={styles.close}
          data-over={shape === "text" ? undefined : ""}
          onClick={onClose}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M4.5 4.5l11 11M15.5 4.5l-11 11" />
          </svg>
          <span className="sr-only">{labels.close}</span>
        </button>
        <div className={styles.scroll}>
          {a.image && shape !== "text" ? (
            <div className={styles.picture}>
              {/* Already sized and compressed when it was uploaded. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                {...imageSource(a.image, imageBase)}
                sizes={PICTURE_SIZES[shape]}
                width={a.image.width}
                height={a.image.height}
                alt={a.imageAlt}
                lang={words}
                onError={onPictureLost}
              />
            </div>
          ) : null}
          <div className={styles.words} lang={words}>
            {shape === "wide" ? null : (
              <span className={styles.signature}>
                <Wordmark />
              </span>
            )}
            {/* Takes focus when it opens: a screen reader starts at the title. */}
            <h2 id={ids?.title} className={styles.title} tabIndex={-1} data-announcement-title="">
              {a.title}
            </h2>
            <div className={styles.rest}>
              <div id={ids?.message} className={styles.message}>
                {body.map((lines, i) => (
                  <p key={i}>
                    {lines.map((line, j) => (
                      <span key={j}>
                        {j > 0 ? <br /> : null}
                        {line}
                      </span>
                    ))}
                  </p>
                ))}
              </div>
              {a.ctaLabel && a.ctaHref ? (
                external ? (
                  <a
                    href={a.ctaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.cta}
                    onClick={onFollow}
                  >
                    {a.ctaLabel}
                    <span className="sr-only"> ({labels.newTab})</span>
                  </a>
                ) : (
                  <Link
                    href={localizePath(a.ctaHref, locale)}
                    prefetch={false}
                    className={styles.cta}
                    onClick={onFollow}
                  >
                    {a.ctaLabel}
                  </Link>
                )
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
