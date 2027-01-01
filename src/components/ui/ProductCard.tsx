"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { ValueRoll } from "@/components/motion/ValueRoll";
import { PRESENTATION_PARAM, intendPresentation } from "@/components/commerce/presentationIntent";
import { Mono } from "@/components/typography";
import { AreaTag } from "@/components/ui/AreaSignet";
import { SimpleEffects } from "@/components/ui/SimpleEffects";
import { SpecimenPlate } from "@/components/ui/SpecimenPlate";
import { WorldDot } from "@/components/ui/WorldDot";
import { sceneFor } from "@/content/media/scenes";
import { CARD_SIZES, commerceStill, productMedia, stillMedia } from "@/content/media";
import { namesStrength } from "@/lib/search";
import { arm, useArmed, useReleaseKey } from "@/components/vial-transition/armed";
import { boxOf, markIncoming } from "@/components/vial-transition/incoming";
import { SPECIMEN_NAVIGATION } from "@/components/vial-transition/PageTransition";
import { SpecimenLayers } from "@/components/vial-transition/SpecimenLayers";
import { names, onShelf, specimenFor } from "@/components/vial-transition/specimens";
import { warmDestination } from "@/components/vial-transition/warm";

import styles from "./ProductCard.module.css";

import type { CSSProperties } from "react";
import type { PublicSimpleEffects } from "@/content/effects";
import type { WorldId } from "@/config/worlds";
import type { DiscoveryAreaId } from "@/data/discovery";
import type { Locale } from "@/i18n/config";

/**
 * THREE FORMATS, ONE ARCHITECTURE.
 *
 *   standard  the grid card. 4:5 plate over the commercial block.
 *   feature   the wide card: a 5:4 plate beside the block on a wide screen,
 *             for the one product a composition is led by. Stacks below 64rem.
 *   flagship  the dark card — the world's own ground, for RETA, GLOW and
 *             GHK-Cu. The action stays neutral (paper on a dark card) exactly
 *             as it stays charcoal on a light one: CONVENTIONS §11.
 *
 * The card is never restyled BY the product beyond this: there is no bespoke
 * per-compound card, and the format is chosen by the composition that renders
 * it, not by the product's own record.
 */
export type ProductCardFormat = "standard" | "feature" | "flagship";

/**
 * One presentation as a store card shows it: its label in the picture, its
 * price, and the pictures its product page will open on. Built on the server
 * (`server/catalog`), which is the only place that knows the files.
 */
export interface CardFace {
  id: string;
  /** "10 mg". */
  label: string;
  price: string | null;
  /** The vial wearing this presentation's label; null where it was not photographed. */
  front: string | null;
  /** A flagship's vial, lit by its own set. */
  scene?: string;
  /** A flagship's stand-in on its product page, when it is not the default one. */
  standIn?: string;
}

/**
 * What a card reveals beyond its face. Built on the server by
 * `server/catalog#cardDetails`; every field is a registry fact, already
 * formatted. See that builder for the priority order.
 */
export interface CardDetails {
  /** Approved overview summary. Null for every product today. */
  summary: string | null;
  /** Verbatim composition, where the source printed one and there is no summary. */
  composition: string | null;
  /** Every presentation, with its pack price where one is set. */
  ladder: readonly { label: string; price: string | null }[];
  /** "1 vial". */
  pack: string | null;
  /** Unit price of the cheapest pack — "$390 por vial". */
  perVial: string | null;
  /** Product type label — "Compuesto". */
  type: string | null;
  /** Short names of every public area the product is filed under. */
  areas: readonly string[];
}

export interface CardDetailsCopy {
  /** "Ver detalles de {name}" — the touch toggle's accessible name. */
  open: string;
  close: string;
  presentations: string;
  composition: string;
  /** "Presentación de {name}" — the selector's accessible name. */
  choose: string;
}

export interface ProductCardProps {
  /** Identity key: the link, the media lookup and the plate all read it. */
  slug: string;
  /** The page's language — the image's alt text is read in it. */
  locale?: Locale;
  /** The Experience world, for the three flagships. Null for the other 82. */
  world: WorldId | null;
  /** Short world character label — "PRECISIÓN". Only where a world exists. */
  worldLabel?: string;
  /** Primary discovery area — drives the plate's tone. */
  areaId?: DiscoveryAreaId | null;
  /**
   * The primary area's short name — "Metabolismo". With `areaId`, the card
   * carries its area as an identity (symbol + name, in the area's colour)
   * above the product name, ahead of the eyebrow.
   */
  areaLabel?: string;
  /** Area or category name, above the product name. */
  eyebrow?: string;
  name: string;
  /** Alternative designation, under the name. */
  subtitle?: string | null;
  /**
   * What it is studied for, in plain language (`StudiedFor`), under the name.
   * Clamped to three lines on the face; the product page shows it whole.
   * Every summary opens with what was studied and in what — the model before
   * the topic — so the clamp can shorten a sentence but never strengthen it.
   */
  studiedFor?: string | null;
  /**
   * Owner-authored Simple Effects, when approved: tags and one sentence under
   * the name. Where present it takes the card's one orientation slot — the
   * StudiedFor sentence then waits for the product page.
   */
  simpleEffects?: PublicSimpleEffects | null;
  href: string;
  /** Formatted "from" price. Null where none is set — the line is then absent. */
  price?: string | null;
  /** Localized "from" qualifier, e.g. "Desde". Only shown with a price. */
  priceFrom?: string;
  /** Dose ladder summary — "5 mg – 60 mg". */
  presentationRange?: string | null;
  /** How many presentations, for the plate's datum lines. */
  presentations?: number;
  /** Catalogue index, shown as the plate's corner mark. */
  index?: string;
  ctaLabel: string;
  headingLevel?: 2 | 3;
  /** Composition role. See `ProductCardFormat`. */
  format?: ProductCardFormat;
  /** A flagship with one column to stand in: its set above its record. */
  narrow?: boolean;
  /** The reveal. Absent → the card is exactly its face, as before. */
  details?: CardDetails;
  detailsCopy?: CardDetailsCopy;
  /**
   * The store card's presentations. With them the card carries a selector, and
   * its picture, its label and its price always state the same one.
   */
  faces?: readonly CardFace[];
  /** What the reader searched: a strength in it is the one the card opens on. */
  query?: string;
  /**
   * "store": the /productos storefront card — a softened product surface, the
   * price as the commercial line's headline and a compact square action in
   * place of the full-width bar. Everywhere else keeps the default card until
   * the owner has reviewed the storefront.
   */
  variant?: "default" | "store";
  /**
   * The vial transition: this card is the ORIGIN of a shared-element
   * transition to its product page. Only a composition where each product
   * appears once may set it — a view-transition name must be unique on the
   * page, or the browser skips the transition entirely.
   */
  transition?: boolean;
}

/** A double card is half a wide grid, or a phone's whole width, cropped by height. */
const SCENE_SIZES = "(min-width: 80rem) 60rem, (min-width: 40rem) 70vw, 150vw";

/**
 * THE PRODUCT CARD — one shared architecture, no bespoke card per flagship.
 *
 * WHAT CHANGED, AND WHY IT MATTERS COMMERCIALLY.
 * ---------------------------------------------
 * The previous card was a database row with a picture of nothing on top: an
 * identical grey silhouette, a name, and a price in muted body text. Repeated
 * 85 times it made a real catalogue look like one product photographed
 * repeatedly, and nothing on it gave a reason to open one card over another.
 *
 * Three changes, all fed by data the registry already holds:
 *
 *   1. THE MEDIA IS A SPECIMEN PLATE toned by the product's discovery area,
 *      with one datum line per presentation. Two products now look different
 *      exactly when they ARE different.
 *   2. THE PRESENTATION RANGE is on the card. "5 mg – 60 mg" is a reason to
 *      click; a bare name is not.
 *   3. PRICE IS PROMINENT — mono, at the card's largest non-heading size,
 *      against the name rather than buried beneath it.
 *
 * The world still never restyles the card: it appears in the plate and in the
 * identifier dot, exactly as SYSTEM STATUS V1 requires. The CTA stays charcoal
 * for every product, because three coloured buttons in one row is the failure
 * the system exists to prevent.
 */
export function ProductCard({
  slug,
  locale = "es",
  world,
  worldLabel,
  areaId = null,
  areaLabel,
  eyebrow,
  name,
  subtitle,
  studiedFor,
  simpleEffects,
  href,
  price,
  priceFrom,
  presentationRange,
  presentations = 1,
  index,
  ctaLabel,
  headingLevel = 3,
  format = "standard",
  narrow = false,
  details,
  detailsCopy,
  faces,
  query = "",
  variant = "default",
  transition = false,
}: ProductCardProps) {
  const warmed = useRef(false);
  const revealId = useId();
  const [open, setOpen] = useState(false);
  /* The feature card's plate changes shape at 64rem; the reveal is sized to the
     4:5 plate, so it belongs to the formats that always have one. */
  const reveals =
    Boolean(details && detailsCopy) &&
    format !== "feature" &&
    /* One presentation is already on the face, with its price: nothing to open. */
    Boolean(details && (details.ladder.length > 1 || details.composition || details.summary));
  const still = stillMedia(slug, locale);
  /*
   * The store card may also show a STUDIO STILL — a render of the product's
   * own model — where no photograph exists. Other card variants still show
   * photography only, until the studio treatment is approved beyond the
   * catalogue.
   */
  const image =
    variant === "store" ? commerceStill(slug, locale) : still.kind === "image" ? still.image : null;
  const Heading = `h${headingLevel}` as "h2" | "h3";
  /* A studio still that has been split into set + object. Never a
     photograph: only renders are split. */
  const [pickedId, setPickedId] = useState<string>();
  const face =
    faces?.find((item) => item.id === pickedId) ??
    faces?.find((item) => namesStrength(query, item.label)) ??
    faces?.[0];
  const scene =
    format === "flagship" && face?.scene ? sceneFor(slug, narrow ? "tall" : "wide") : null;
  /* The cut-out on its set: what travels, and what shows the chosen strength. */
  const base =
    (transition || faces) && image && !productMedia(slug).primary ? specimenFor(slug) : null;
  const specimen =
    scene && face?.scene
      ? { ...scene, specimen: face.scene, frame: scene.frame }
      : base && face?.front
        ? onShelf(face.front)
        : base;
  const arriving = { front: face?.front ?? undefined, standIn: face?.standIn };
  const warmPages = () => warmDestination(slug, format === "flagship" && world !== null, arriving);
  const card = useRef<HTMLElement>(null);
  const link = useRef<HTMLAnchorElement>(null);
  /* This card names its specimen only once tapped — the strip above the
     grid shows the same products, and a name may appear once. See `armed.ts`. */
  const armKey = `grid:${slug}`;
  const armed = useArmed(armKey);
  /* A drawn plate gives the name up by remounting (see `useReleaseKey`). */
  const release = useReleaseKey(armed);

  /*
   * The vial transition: warm the destination's pictures once the card has
   * been ON SCREEN for a moment. Hover alone is not enough: a touch screen has
   * none, and a quick click gives the fetch no time — measured, the flight then
   * waited 0.5–0.8s for React to see the product page's images load.
   */
  const splits = specimen !== null;
  useEffect(() => {
    const node = card.current;
    if (!splits || !node) return;
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer);
        if (!entry?.isIntersecting) return;
        timer = window.setTimeout(() => {
          warmDestination(slug, format === "flagship" && world !== null, {
            front: face?.front ?? undefined,
            standIn: face?.standIn,
          });
          observer.disconnect();
        }, 400);
      },
      { threshold: 0.5 },
    );
    observer.observe(node);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [splits, slug, format, world, face?.front, face?.standIn]);

  /*
   * WARM THE DESTINATION ON INTENT. A pointer settling on a card, or the CTA
   * taking focus, is a strong enough signal to start paying for the product
   * page: the 3D chunk and the GLB are both expensive, and doing that work at
   * CLICK time made the opening share a frame budget with a GLB parse.
   *
   * Skipped on metered connections, and only for the one product that has a
   * model — there is no point fetching a viewer for a page that has none.
   */
  const warm = () => {
    // The vial transition: the product page's pictures, so the flight
    // does not wait for them. Independent of the 3D warm-up below.
    if (transition) warmPages();
    if (warmed.current) return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection;
    if (connection?.saveData) return;

    const model = productMedia(slug).model;
    if (!model) return;

    warmed.current = true;
    void import("@/components/experience/RetaCanvas");
    void import("@/components/experience/preloadVial").then((m) => m.preloadVial(model));
  };

  return (
    <article
      ref={card}
      className={styles.card}
      data-format={format}
      /* The dark card carries the world so `areas.css` can resolve its ground,
         its hairlines and its ink from one attribute — the same mechanism the
         plate uses, rather than a second palette for cards. */
      data-world={format === "flagship" ? (world ?? undefined) : undefined}
      data-reveal={reveals ? (open ? "open" : "closed") : undefined}
      data-variant={variant === "store" ? "store" : undefined}
      data-picks={face ? "" : undefined}
      data-scene={scene ? (narrow ? "tall" : "wide") : undefined}
      /* The store card carries its area, so its grounds can grade toward the
         area's hue. A signature card's world ground is left alone. */
      data-area={variant === "store" && format !== "flagship" ? (areaId ?? undefined) : undefined}
      onPointerEnter={warm}
    >
      {/*
       * The whole card is the target, with the CTA as the visible affordance.
       * One link rather than several: a card with a linked image, a linked
       * name and a linked button is three tab stops to reach one destination.
       */}
      <Link
        ref={link}
        href={href}
        className={styles.link}
        /* Its area's symbol answers the pointer (`styles/area-symbols.css`). */
        data-symbol-host=""
        onFocus={warm}
        /* A finger has no hover; this is the last moment before the click. */
        onPointerDown={transition ? warm : undefined}
        onClick={
          transition
            ? (event) => {
                intendPresentation(face?.id);
                arm(armKey);
                const media = event.currentTarget.querySelector(`.${styles.media}`);
                markIncoming(slug, boxOf(media), boxOf(media?.querySelector("[data-specimen]")));
              }
            : undefined
        }
        /* Tags the navigation so the pages give way to the specimen. */
        transitionTypes={transition ? [SPECIMEN_NAVIGATION] : undefined}
      >
        <span className={styles.media}>
          {specimen && image ? (
            <SpecimenLayers
              slug={slug}
              specimen={specimen}
              alt={image.alt}
              variant={scene ? "scene" : "card"}
              sizes={scene && !narrow ? SCENE_SIZES : CARD_SIZES}
              world={format === "flagship" && world !== null}
              named={transition && armed}
            />
          ) : image ? (
            <Image
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              className={styles.photo}
              sizes={CARD_SIZES}
              loading="lazy"
            />
          ) : (
            /*
             * A drawn product sends its drawn VIAL, as a rendered specimen is
             * sent, and leaves its set behind with the card: the bench it
             * lands on sets it down on its own.
             */
            <SpecimenPlate
              key={release}
              areaId={areaId}
              world={world}
              name={name}
              presentations={presentations}
              /* A store shelf is not a numbered register. */
              index={variant === "store" ? undefined : index}
              annotation={presentationRange ?? undefined}
              size={format === "feature" ? "feature" : "card"}
              travel={transition ? (armed ? names.specimen(slug) : "auto") : null}
            />
          )}
        </span>

        <span className={styles.body}>
          {world && worldLabel ? (
            <WorldDot world={world}>{worldLabel}</WorldDot>
          ) : areaId && areaLabel ? (
            /* The area first, as an identity; the catalogue classification
               after it, as a fact. */
            <Mono size="2xs" className={styles.eyebrow} data-identity="">
              <AreaTag id={areaId}>{areaLabel}</AreaTag>
              {eyebrow && eyebrow !== areaLabel ? (
                <span className={styles.category}>{eyebrow}</span>
              ) : null}
            </Mono>
          ) : eyebrow ? (
            <Mono size="2xs" className={styles.eyebrow}>
              {eyebrow}
            </Mono>
          ) : null}

          <Heading className={styles.name}>{name}</Heading>

          {subtitle ? (
            <Mono size="2xs" className={styles.subtitle}>
              {subtitle}
            </Mono>
          ) : null}

          {simpleEffects ? (
            <SimpleEffects effects={simpleEffects} variant="card" />
          ) : studiedFor ? (
            <span className={styles.studied}>{studiedFor}</span>
          ) : null}

          <span className={styles.spacer} />

          {/* The commercial line: range on the left, price on the right, on
              one baseline above the action. */}
          {face ? null : (
            <span className={styles.commerce}>
              {presentationRange ? (
                <Mono size="2xs" className={styles.range}>
                  {presentationRange}
                </Mono>
              ) : (
                <span />
              )}
              {price ? (
                <span className={styles.price}>
                  {priceFrom ? <span className={styles.priceFrom}>{priceFrom} </span> : null}
                  {price}
                </span>
              ) : null}
              {variant === "store" ? (
                <span className={styles.go} aria-hidden="true">
                  →
                </span>
              ) : null}
            </span>
          )}
        </span>

        <span className={styles.cta}>{ctaLabel}</span>
      </Link>

      {/*
       * THE CHOICE, beside the link and not inside it: a control in an anchor
       * is invalid. The link still covers the whole card (`.link::after`); only
       * the selector stands above it.
       */}
      {face && faces ? (
        <div className={styles.buy}>
          <span className={styles.pick}>
            {faces.length > 1 ? (
              <Strengths
                name={name}
                legend={detailsCopy?.choose.replace("{name}", name)}
                faces={faces}
                value={face.id}
                onPick={setPickedId}
              />
            ) : (
              <span className={styles.pickOnly}>{face.label}</span>
            )}
          </span>
          <span className={styles.cost}>
            {face.price ? (
              <span className={styles.price}>
                <ValueRoll value={face.price} />
              </span>
            ) : null}
            {details?.pack ? <span className={styles.pack}>{details.pack}</span> : null}
          </span>
          <span className={styles.go} aria-hidden="true">
            →
          </span>
        </div>
      ) : null}

      {reveals && details && detailsCopy ? (
        <>
          {/* Toned like the plate it covers — the same `data-area` / `data-world`
              scope — so the record reads as the back of the specimen. */}
          <div
            className={styles.reveal}
            data-area={world ? undefined : (areaId ?? undefined)}
            data-world={world ?? undefined}
          >
            <CardReveal
              id={revealId}
              details={details}
              copy={detailsCopy}
              href={href}
              faces={faces}
              value={face?.id}
              /* The card shows it first, then opens as it always does. */
              onOpen={(id) => {
                flushSync(() => setPickedId(id));
                link.current?.click();
              }}
            />
            {/*
             * THE TOUCH EQUIVALENT. Hover does not exist on a phone, so the
             * reveal has a button of its own: a sibling of the link, never
             * inside it (an interactive element in an anchor is invalid and
             * unreachable in a sensible order). Shown only where the primary
             * pointer is coarse — a mouse user gets the reveal on hover and a
             * keyboard user on focus, without a second tab stop per card.
             */}
            <button
              type="button"
              className={styles.revealToggle}
              aria-expanded={open}
              aria-controls={revealId}
              aria-label={(open ? detailsCopy.close : detailsCopy.open).replace("{name}", name)}
              onClick={() => setOpen((value) => !value)}
            >
              <span aria-hidden="true" />
            </button>
          </div>
        </>
      ) : null}
    </article>
  );
}

/** "5 mg" → ["5", "mg"]; a blend's "5 mg + 5 mg" stays whole. */
const measure = (label: string) => /^([\d.,]+)\s*(\S+)$/.exec(label)?.slice(1) ?? null;

/**
 * THE STRENGTHS, ALL IN SIGHT. Every presentation is one tap away and the vial
 * above, its label and its price answer at once. Native radios: arrows move
 * between them, and each announces its whole name and its price.
 *
 * Where all share a unit it is said once, at the end: "5 10 15 30 mg".
 */
function Strengths({
  name,
  legend,
  faces,
  value,
  onPick,
}: {
  name: string;
  legend?: string;
  faces: readonly CardFace[];
  value: string;
  onPick: (id: string) => void;
}) {
  const group = useId();
  const parts = faces.map((item) => measure(item.label));
  const unit = parts[0]?.[1];
  const shared = unit !== undefined && parts.every((part) => part?.[1] === unit);
  return (
    <>
      <span className={styles.strengths} role="radiogroup" aria-label={legend ?? name}>
        {faces.map((item, i) => (
          <label key={item.id} data-on={item.id === value || undefined}>
            <input
              type="radio"
              name={group}
              value={item.id}
              checked={item.id === value}
              aria-label={item.price ? `${item.label}, ${item.price}` : item.label}
              onChange={() => onPick(item.id)}
            />
            <span aria-hidden="true">{shared ? parts[i]?.[0] : item.label}</span>
          </label>
        ))}
      </span>
      {shared ? (
        <span className={styles.unit} aria-hidden="true">
          {unit}
        </span>
      ) : null}
    </>
  );
}

/**
 * THE REVEAL — laid over the plate, anchored to its foot.
 *
 * The plate is identity; the reveal is the record behind it. It rises over
 * the plate rather than replacing it, so the top of the specimen — the name
 * crop and the index mark — stays visible and the card never loses who it is.
 *
 * It opens over the picture and stays inside it: the name, the strengths and
 * the price below are never covered. Each presentation opens the product on
 * itself; a click anywhere else on the panel lands on the card's link
 * underneath, so revealing never costs a click. The rows are a pointer's
 * shortcut, not tab stops: the selector on the face does the same by keyboard.
 * Density follows the data — a blend with a printed composition, a compound
 * with a seven-step ladder and a solvent with one volume all get the blocks
 * they have and nothing else.
 */
function CardReveal({
  id,
  details,
  copy,
  href,
  faces,
  value,
  onOpen,
}: {
  id: string;
  details: CardDetails;
  copy: CardDetailsCopy;
  href: string;
  faces?: readonly CardFace[];
  value?: string;
  onOpen: (id: string) => void;
}) {
  const rows: readonly { id?: string; label: string; price: string | null }[] =
    faces ?? details.ladder;
  /* A long ladder of short figures stands in two columns, read downwards. */
  const pairs = rows.length > 4 && rows.every((row) => measure(row.label));
  /* One area is already named on the face, right under the picture. */
  const meta =
    details.areas.length > 1 ? [details.type, ...details.areas].filter(Boolean).join(" · ") : null;

  return (
    <div id={id} className={styles.revealPanel}>
      <div className={styles.revealBody}>
        {details.summary ? <p className={styles.revealSummary}>{details.summary}</p> : null}

        {details.composition ? (
          <p className={styles.revealComposition}>
            <span className={styles.revealLabel}>{copy.composition}</span>
            {details.composition}
          </p>
        ) : null}

        <div className={styles.revealLadder}>
          <span className={styles.revealHead}>
            <span className={styles.revealLabel}>{copy.presentations}</span>
            {details.pack ? <span className={styles.revealLabel}>{details.pack}</span> : null}
          </span>
          <ul
            data-pairs={pairs || undefined}
            style={{ "--rows": Math.ceil(rows.length / 2) } as CSSProperties}
          >
            {rows.map((row, i) => {
              const line = (
                <>
                  <span>{row.label}</span>
                  {row.price ? (
                    <>
                      <span className={styles.revealLeader} aria-hidden="true" />
                      <span className={styles.revealPrice}>{row.price}</span>
                    </>
                  ) : null}
                </>
              );
              const { id: rowId } = row;
              return (
                <li key={rowId ?? row.label}>
                  {rowId ? (
                    <Link
                      href={i === 0 ? href : `${href}?${PRESENTATION_PARAM}=${rowId}`}
                      prefetch={false}
                      tabIndex={-1}
                      className={styles.revealRow}
                      data-on={rowId === value || undefined}
                      onClick={(event) => {
                        /* A new tab or window keeps the address, which says it too. */
                        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
                          return;
                        event.preventDefault();
                        onOpen(rowId);
                      }}
                    >
                      {line}
                    </Link>
                  ) : (
                    <span className={styles.revealRow}>{line}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        {details.perVial || meta ? (
          <p className={styles.revealMeta}>
            {details.perVial ? <span>{details.perVial}</span> : null}
            {meta ? <span>{meta}</span> : null}
          </p>
        ) : null}
      </div>
    </div>
  );
}
