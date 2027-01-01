import Link from "next/link";
import { useRef } from "react";

import { Wordmark } from "@/components/brand/Wordmark";
import { paragraphs } from "@/domain/announcement/content";
import { imageSource, isLight } from "@/domain/announcement/image";
import { localizePath } from "@/i18n/routing";

import { useEffects } from "./effects/useEffects";
import styles from "./AnnouncementPiece.module.css";

import type { CSSProperties, ReactNode } from "react";
import type { PublicAnnouncement } from "@/domain/announcement/content";

/** The words around the announcement's own, in the page's language. */
export interface AnnouncementLabels {
  close: string;
  /** Said after a link that leaves the site. */
  newTab: string;
  /** The homepage's switch, by what pressing it does. */
  effectsOff: string;
  effectsOn: string;
}

/** What can really be drawn: without its picture, a cover is its words. */
export function layoutOf(a: PublicAnnouncement): PublicAnnouncement["layout"] {
  return a.image ? a.layout : "text";
}

/** An upright picture is a poster; the rest are a page. */
const isUpright = (image: NonNullable<PublicAnnouncement["image"]>) =>
  image.width / image.height < 1.15;

/** How large the picture is drawn, for the browser to choose a file. */
export function pictureSizes(a: PublicAnnouncement): string {
  const { image } = a;
  if (!image) return "100vw";
  /* On a phone a wide cover is cropped to nearly a square, so it is drawn larger. */
  const phone =
    a.layout === "photo" ? 100 : Math.ceil(95 * Math.max(1, image.width / image.height));
  const desktop = isUpright(image) ? "34rem" : "60rem";
  return `(min-width: 48rem) ${desktop}, ${phone}vw`;
}

/**
 * THE ANNOUNCEMENT, AS A VISITOR SEES IT — the one drawing of it.
 *
 * The storefront puts it in a dialog and the panel puts it in a small screen;
 * both render this, so what an operator previews is what is published. It lays
 * itself out by the size of the box it is given (container queries), never by
 * the window's, which is what lets a phone be previewed on a computer.
 *
 * Three layouts. A cover: the photograph behind, melting at its foot into its
 * own colour, and the words centred over it. A photograph alone: whole, never
 * cropped, and a link if it was given one. Words alone: the title on paper.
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
  const layout = layoutOf(a);
  const { front, back, drawn } = useEffects(a.effects.window, { burst: true });
  const follow = { href: a.ctaHref, locale, newTab: labels.newTab, onClick: onFollow };
  const words = a.lang === locale ? undefined : a.lang;
  const body = paragraphs(a.message);
  const picture =
    a.image && layout !== "text" ? (
      /* Already sized and compressed when it was uploaded. */
      // eslint-disable-next-line @next/next/no-img-element
      <img
        {...imageSource(a.image, imageBase)}
        /* Alone, its description is the announcement's name. */
        id={layout === "photo" ? ids?.title : undefined}
        sizes={pictureSizes(a)}
        width={a.image.width}
        height={a.image.height}
        alt={a.imageAlt}
        lang={words}
        onError={onPictureLost}
      />
    ) : null;
  const look =
    a.image && layout !== "text"
      ? ({ "--ratio": a.image.width / a.image.height, "--tone": a.image.tone } as CSSProperties)
      : undefined;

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
      {drawn ? <canvas ref={back} className={styles.air} aria-hidden="true" /> : null}
      <div
        className={styles.panel}
        data-layout={layout}
        data-upright={a.image && layout !== "text" && isUpright(a.image) ? "" : undefined}
        data-ink={a.image && layout !== "text" && !isLight(a.image.tone) ? "paper" : undefined}
        style={look}
      >
        <button type="button" className={styles.close} onClick={onClose}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M4.5 4.5l11 11M15.5 4.5l-11 11" />
          </svg>
          <span className="sr-only">{labels.close}</span>
        </button>
        {layout === "photo" ? (
          /* Takes focus when it opens: a screen reader starts at its description. */
          <div className={styles.alone} tabIndex={-1} data-announcement-title="">
            {a.ctaHref ? <Follow {...follow}>{picture}</Follow> : picture}
          </div>
        ) : (
          <div className={styles.scroll}>
            {picture ? <div className={styles.picture}>{picture}</div> : null}
            <div className={styles.copy} lang={words}>
              {layout === "text" ? (
                <span className={styles.signature}>
                  <Wordmark />
                </span>
              ) : null}
              {/* Takes focus when it opens: a screen reader starts at the title. */}
              <h2
                id={ids?.title}
                className={styles.title}
                data-long={a.title.length > 34 ? "" : undefined}
                tabIndex={-1}
                data-announcement-title=""
              >
                {a.title}
              </h2>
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
                <Follow {...follow} className={styles.cta}>
                  {a.ctaLabel}
                </Follow>
              ) : null}
            </div>
          </div>
        )}
      </div>
      {drawn ? (
        <canvas ref={front} className={styles.air} data-front="" aria-hidden="true" />
      ) : null}
    </div>
  );
}

/** A page of the shop, in the page's language, or another site in its own tab. */
function Follow({
  href,
  locale,
  newTab,
  className,
  onClick,
  children,
}: {
  href: string;
  locale: "es" | "en";
  newTab: string;
  className?: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  if (!href.startsWith("https://")) {
    return (
      <Link
        href={localizePath(href, locale)}
        prefetch={false}
        className={className}
        onClick={onClick}
      >
        {children}
      </Link>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={onClick}
    >
      {children}
      <span className="sr-only"> ({newTab})</span>
    </a>
  );
}
