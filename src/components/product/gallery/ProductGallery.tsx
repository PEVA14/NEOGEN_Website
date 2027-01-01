"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent } from "react";

import { SwapImage } from "@/components/vial-transition/SwapImage";
import { BOX, FRAME } from "@/content/media/catalogueStills";

import styles from "./ProductGallery.module.css";

/** One presentation's own pictures: what its label prints is its strength. */
export interface GalleryPresentation {
  id: string;
  /** "10 mg". */
  strength: string;
  /** The vial, cut out (`catalogueStills.BOX`). */
  front: string;
  /** Its label, close up. */
  label: string;
  /** Three quarters, from above; null where it was not photographed. */
  angle?: string | null;
  /** A flagship's stand-in wearing this label; null: the default one does. */
  standIn?: string | null;
  /** False where this presentation ships in a container other than the one drawn. */
  sameVial: boolean;
  /** True where it ships as powder: the pictures show liquid. */
  powder: boolean;
}

export interface GalleryCopy {
  label: string;
  views: Record<GalleryView, string>;
  captions: Record<GalleryView, string>;
  /** What these pictures are: renders, not photographs. */
  note: string;
  /** Added where the presentation's own container is not the one drawn. */
  otherContainer: string;
  /** Added where the product ships as powder: the pictures show liquid. */
  powder: string;
  zoom: string;
  close: string;
  previous: string;
  next: string;
  magnify: string;
  reduce: string;
}

export interface GalleryMedia {
  name: string;
  presentations: readonly GalleryPresentation[];
  /** The set behind the front view: floor and shadow. */
  ground: string;
  closure: string;
  /** The free water that comes with each vial, or null where none does. */
  gift: { image: string; name: string; presentation: string; tag: string } | null;
}

export type GalleryView = "live" | "front" | "angle" | "label" | "closure" | "included";

const STILL_VIEWS: readonly GalleryView[] = ["front", "angle", "label", "closure", "included"];

const pct = (n: number) => `${(n * 100).toFixed(3)}%`;
const CUTOUT = {
  left: pct(BOX.left / FRAME.width),
  top: pct(BOX.top / FRAME.height),
  width: pct(BOX.width / FRAME.width),
  height: pct(BOX.height / FRAME.height),
};

/**
 * THE PRODUCT'S GALLERY — the vial as it comes, from the front, its label, its
 * closure, and everything one purchase puts in the box.
 *
 * It sits INSIDE the page's media frame, whose own object — the vial on the
 * bench, or a flagship's live 3D — is the first view; every other view is laid
 * over it. The thumbnails and the caption hang below the frame, which reserves
 * their height (`--gallery-reserve`).
 *
 * EVERY PICTURE FOLLOWS THE PRESENTATION. The label in the picture prints the
 * strength selected in the buy box, never a range and never another strength.
 */
export function ProductGallery({
  media,
  copy,
  selected,
  first,
  live = false,
  view,
  onView,
}: {
  media: GalleryMedia;
  copy: GalleryCopy;
  /** The presentation selected in the buy box. */
  selected: string;
  /** What the frame itself shows. */
  first: "front" | "live";
  /** Whether a live vial is running: only then is there a 3D view to caption. */
  live?: boolean;
  view: GalleryView;
  onView: (view: GalleryView) => void;
}) {
  const [open, setOpen] = useState(false);
  /* "Included" is the vial and its gift; with no gift it is the front again. */
  const current = media.presentations.find((p) => p.id === selected) ?? media.presentations[0];
  const stills = STILL_VIEWS.filter(
    (v) => (v !== "included" || media.gift) && (v !== "angle" || current?.angle),
  );
  const views: readonly GalleryView[] = first === "live" ? ["live", ...stills] : stills;
  if (!current) return null;

  const fill = (text: string) =>
    text.replace("{name}", media.name).replace("{strength}", current.strength);
  const captionFor = (v: GalleryView) => fill(copy.captions[v === "live" && !live ? "front" : v]);
  /* The live view is examined by turning it; enlarged, it is the front. */

  return (
    <>
      {view !== first ? (
        <div className={styles.overlay} data-view={view}>
          <ViewPicture view={view} media={media} current={current} alt={captionFor(view)} />
        </div>
      ) : null}

      <button type="button" className={styles.zoom} onClick={() => setOpen(true)}>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5l-4.5 4.5M2.5 13.5 7 9" />
        </svg>
        <span>{copy.zoom}</span>
      </button>

      <div className={styles.rail}>
        <div className={styles.thumbs} role="group" aria-label={fill(copy.label)}>
          {views.map((v) => (
            <button
              key={v}
              type="button"
              className={styles.thumb}
              aria-pressed={v === view}
              onClick={() => onView(v)}
            >
              <span className={styles.thumbPicture} data-view={v} aria-hidden="true">
                <ThumbPicture view={v} media={media} current={current} />
              </span>
              <span className={styles.thumbLabel}>{copy.views[v]}</span>
            </button>
          ))}
        </div>
        <p className={styles.caption} aria-live="polite">
          {captionFor(view)}
        </p>
        {current.powder ? <p className={styles.powder}>{copy.powder}</p> : null}
        <p className={styles.note}>{current.sameVial ? copy.note : copy.otherContainer}</p>
      </div>

      {open ? (
        <Lightbox
          views={stills}
          view={view === "live" ? "front" : view}
          onView={onView}
          onClose={() => setOpen(false)}
          copy={copy}
          caption={captionFor}
          picture={(v) => (
            <ViewPicture view={v} media={media} current={current} alt={captionFor(v)} large />
          )}
        />
      ) : null}
    </>
  );
}

const FRAME_SIZES = "(min-width: 48rem) 34rem, 100vw";
const LARGE_SIZES = "(min-width: 48rem) 80rem, 200vw";

function ViewPicture({
  view,
  media,
  current,
  alt,
  large = false,
}: {
  view: GalleryView;
  media: GalleryMedia;
  current: GalleryPresentation;
  alt: string;
  large?: boolean;
}) {
  const sizes = large ? LARGE_SIZES : FRAME_SIZES;
  switch (view) {
    case "label":
      return <SwapImage src={current.label} alt={alt} sizes={sizes} className={styles.photo} />;
    case "angle":
      return (
        <SwapImage
          src={current.angle ?? current.front}
          alt={alt}
          sizes={sizes}
          className={styles.photo}
        />
      );
    case "closure":
      return <SwapImage src={media.closure} alt={alt} sizes={sizes} className={styles.photo} />;
    case "included":
      return <Included media={media} current={current} alt={alt} large={large} />;
    default:
      return (
        <FrontPicture
          ground={media.ground}
          front={current.front}
          alt={alt}
          sizes={sizes}
          cutSizes={large ? "(min-width: 48rem) 34rem, 70vw" : "12rem"}
        />
      );
  }
}

/** The vial from the front, standing on its set. Fills a 4:5 positioned box. */
export function FrontPicture({
  ground,
  front,
  alt,
  sizes,
  cutSizes,
}: {
  ground: string;
  front: string;
  alt: string;
  sizes: string;
  cutSizes: string;
}) {
  return (
    <span className={styles.front}>
      <Image src={ground} alt="" fill sizes={sizes} className={styles.photo} />
      <span className={styles.cutout} style={CUTOUT}>
        <SwapImage src={front} alt={alt} sizes={cutSizes} className={styles.contain} />
      </span>
    </span>
  );
}

/** The vial, and beside it the water that comes with it: one purchase. */
function Included({
  media,
  current,
  alt,
  large,
}: {
  media: GalleryMedia;
  current: GalleryPresentation;
  alt: string;
  large: boolean;
}) {
  const { gift } = media;
  const sizes = large ? "30rem" : "14rem";
  return (
    <span className={styles.included} data-alone={gift ? undefined : ""}>
      <span className={styles.item}>
        <span className={styles.itemPicture}>
          <SwapImage src={current.front} alt={alt} sizes={sizes} className={styles.contain} />
        </span>
        <span className={styles.itemName}>
          <strong>1 × {media.name}</strong>
          {current.strength}
        </span>
      </span>
      {gift ? (
        <span className={styles.item} data-gift="">
          <span className={styles.itemPicture}>
            <Image src={gift.image} alt="" fill sizes={sizes} className={styles.contain} />
          </span>
          <span className={styles.itemName}>
            <strong>1 × {gift.name}</strong>
            {gift.presentation} · {gift.tag}
          </span>
        </span>
      ) : null}
    </span>
  );
}

function ThumbPicture({
  view,
  media,
  current,
}: {
  view: GalleryView;
  media: GalleryMedia;
  current: GalleryPresentation;
}) {
  const src =
    view === "label"
      ? current.label
      : view === "angle"
        ? (current.angle ?? current.front)
        : view === "closure"
          ? media.closure
          : current.front;
  const cut = view === "live" || view === "front" || view === "included";
  return (
    <>
      <Image
        src={src}
        alt=""
        width={cut ? BOX.width : FRAME.width}
        height={cut ? BOX.height : FRAME.height}
        sizes="5rem"
        className={cut ? styles.contain : styles.photo}
      />
      {view === "included" && media.gift ? (
        <Image
          src={media.gift.image}
          alt=""
          width={BOX.width}
          height={BOX.height}
          sizes="3rem"
          className={styles.contain}
          data-gift=""
        />
      ) : null}
    </>
  );
}

/**
 * ENLARGED — a window the size of the picture, over the page and not instead of
 * it (owner, 31 December 2026: the full screen felt overwhelming). Touch the
 * picture to come closer; the cross, Escape or a click outside closes it.
 */
function Lightbox({
  views,
  view,
  onView,
  onClose,
  copy,
  caption,
  picture,
}: {
  views: readonly GalleryView[];
  view: GalleryView;
  onView: (view: GalleryView) => void;
  onClose: () => void;
  copy: GalleryCopy;
  caption: (view: GalleryView) => string;
  picture: (view: GalleryView) => React.ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const node = dialog.current;
    if (node && !node.open) node.showModal();
    /* The page behind holds still while the picture is open (its CSS). */
    const page = document.documentElement;
    page.dataset.galleryOpen = "";
    return () => {
      delete page.dataset.galleryOpen;
    };
  }, []);

  const step = (by: number) => {
    setNear(false);
    onView(views[(views.indexOf(view) + by + views.length) % views.length]);
  };

  /* Closer, about the point that was touched; the rest is reached by scroll. */
  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const pointed = event.detail > 0;
    const x = pointed ? (event.clientX - box.left) / box.width : 0.5;
    const y = pointed ? (event.clientY - box.top) / box.height : 0.5;
    const next = !near;
    setNear(next);
    requestAnimationFrame(() => {
      const node = scroller.current;
      if (!node || !next) return;
      node.scrollTo(
        x * node.scrollWidth - node.clientWidth / 2,
        y * node.scrollHeight - node.clientHeight / 2,
      );
    });
  };

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-label={caption(view)}
      onClose={onClose}
      /* Its children cover it: a click on the dialog itself is one outside. */
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") step(1);
        if (event.key === "ArrowLeft") step(-1);
      }}
    >
      <button
        type="button"
        className={styles.close}
        aria-label={copy.close}
        onClick={() => dialog.current?.close()}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="m3.5 3.5 9 9m0-9-9 9" />
        </svg>
      </button>
      <div ref={scroller} className={styles.scroller} data-near={near ? "" : undefined}>
        <button
          type="button"
          className={styles.large}
          onClick={toggle}
          aria-label={near ? copy.reduce : copy.magnify}
          aria-pressed={near}
        >
          {picture(view)}
        </button>
      </div>
      <div className={styles.steps}>
        <button
          type="button"
          className={styles.step}
          aria-label={copy.previous}
          onClick={() => step(-1)}
        >
          <span aria-hidden="true">←</span>
        </button>
        <p className={styles.stepCaption} aria-live="polite">
          {caption(view)}
          <span>
            {views.indexOf(view) + 1}/{views.length}
          </span>
        </p>
        <button
          type="button"
          className={styles.step}
          aria-label={copy.next}
          onClick={() => step(1)}
        >
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </dialog>
  );
}
