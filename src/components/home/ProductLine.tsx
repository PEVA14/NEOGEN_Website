"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, ViewTransition } from "react";

import { intendPresentation } from "@/components/commerce/presentationIntent";
import { Container } from "@/components/primitives";
import { arm, useArmed, useReleaseKey } from "@/components/vial-transition/armed";
import { boxOf, markIncoming } from "@/components/vial-transition/incoming";
import { SPECIMEN_NAVIGATION } from "@/components/vial-transition/PageTransition";
import { names } from "@/components/vial-transition/specimens";
import { warmDestination } from "@/components/vial-transition/warm";

import styles from "./ProductLine.module.css";

import { WordmarkLetter } from "@/components/brand/Wordmark";

import type { WorldId } from "@/config/worlds";

export interface LineItem {
  slug: string;
  name: string;
  href: string;
  world: WorldId | null;
  /** The presentation in the picture: its label, its price, its page. */
  variantId: string;
  label: string;
  pack: string | null;
  price: string | null;
  front: string;
  standIn?: string;
}

export interface ProductLineCopy {
  /** "Del " + *catálogo*. */
  title: string;
  emphasis: string;
  action: string;
  swipe: string;
}

const LETTERS = [..."NEOGEN"];

/**
 * FROM THE CATALOGUE — six vials standing in front of the name.
 *
 * The hero's poster NEOGEN comes down the page and sets itself here, one letter
 * behind each vial (`HeroHandoff`): the brand stops being a backdrop and
 * becomes the shelf. The letters are drawn once, in their own layer under the
 * vials, and never move again.
 *
 * Every vial is its own link and its own cut-out. Under a pointer or the
 * keyboard that one alone lifts six pixels, its contact shadow opens and its
 * line of record turns blue. On a phone nothing waits for a hover: the first
 * tap opens the product, wearing the label it wore here.
 */
export function ProductLine({
  items,
  copy,
  href,
}: {
  items: readonly LineItem[];
  copy: ProductLineCopy;
  href: string;
}) {
  if (items.length !== LETTERS.length) return null;
  return (
    <section className={styles.section} aria-labelledby="line-title">
      <Container width="full" className={styles.head}>
        <h2 id="line-title" className={styles.title}>
          {copy.title} <em>{copy.emphasis}</em>
        </h2>
        <Link href={href} className={styles.action}>
          {copy.action} <span aria-hidden="true">→</span>
        </Link>
      </Container>

      {/* The scroller reaches up behind the head, so a letter on its way down
          from the hero is never cut by the row's own edge. */}
      <div className={styles.scroller} data-line-scroller="">
        <div className={styles.track}>
          <div className={styles.letters} aria-hidden="true">
            {LETTERS.map((_, i) => (
              <span key={i} className={styles.letterCell}>
                <span className={styles.letter} data-line-letter="">
                  <WordmarkLetter index={i} />
                </span>
              </span>
            ))}
          </div>
          <ul className={styles.items}>
            {items.map((item) => (
              <li key={item.slug} className={styles.item}>
                <LineVial item={item} />
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className={styles.swipe}>
        {copy.swipe} <span aria-hidden="true">→</span>
      </p>
    </section>
  );
}

function LineVial({ item }: { item: LineItem }) {
  const { slug, front, standIn, world } = item;
  const key = `line:${slug}`;
  const armed = useArmed(key);
  const release = useReleaseKey(armed);
  const stage = useRef<HTMLSpanElement>(null);
  const flagship = world !== null;
  const warm = () => warmDestination(slug, flagship, { front, standIn });

  /* As the grid's cards: the destination's picture is fetched once the vial
     has been on screen for a moment, so the flight starts on it. */
  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer);
        if (!entry?.isIntersecting) return;
        timer = window.setTimeout(() => {
          warmDestination(slug, flagship, { front, standIn });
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
  }, [slug, flagship, front, standIn]);

  return (
    <Link
      href={item.href}
      className={styles.link}
      data-line-item={slug}
      onPointerEnter={warm}
      onFocus={warm}
      onPointerDown={warm}
      onClick={() => {
        intendPresentation(item.variantId);
        arm(key);
        markIncoming(
          slug,
          boxOf(stage.current),
          boxOf(stage.current?.querySelector("[data-specimen]")),
        );
      }}
      transitionTypes={[SPECIMEN_NAVIGATION]}
    >
      <span ref={stage} className={styles.stage}>
        <span className={styles.cast} />
        <span className={styles.contact} />
        <span className={styles.lift}>
          <ViewTransition
            key={release}
            name={armed ? names.specimen(slug) : "auto"}
            share="vt-specimen"
            default="none"
          >
            <span className={styles.vial} data-specimen="">
              <Image
                src={front}
                alt=""
                fill
                sizes="(min-width: 64rem) 11vw, 26vw"
                className={styles.picture}
              />
            </span>
          </ViewTransition>
        </span>
        {flagship ? (
          <ViewTransition
            key={`world-${release}`}
            name={armed ? names.world(slug) : "auto"}
            share="vt-world"
            default="none"
          >
            <span className={styles.world} />
          </ViewTransition>
        ) : null}
      </span>
      <span className={styles.record}>
        <span className={styles.name}>{item.name}</span>
        <span className={styles.facts}>
          {item.label}
          {item.pack ? ` · ${item.pack}` : ""}
        </span>
        {item.price ? <span className={styles.price}>{item.price}</span> : null}
      </span>
    </Link>
  );
}
