import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import styles from "@/components/about/about.module.css";
import { ChairPicture } from "@/components/about/ChairPicture";
import { Closing } from "@/components/about/Closing";
import { FormingMark } from "@/components/about/FormingMark";
import { Letters } from "@/components/about/Letters";
import { Opening } from "@/components/about/Opening";
import { Seen } from "@/components/about/Seen";
import { NeogenMark } from "@/components/brand/NeogenMark";
import { routes } from "@/config/routes";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { localizePath } from "@/i18n/routing";
import { alternates } from "@/lib/alternates";
import { socialMetadata } from "@/lib/meta";

import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = await getDictionary(locale);
  const title = dict.about.eyebrow;
  const description = dict.meta.descriptions.about;
  return {
    title: { absolute: title },
    description,
    ...socialMetadata({ locale, path: routes.about, title, description }),
    alternates: alternates(locale, routes.about),
  };
}

/**
 * "UNA SILLA MÁS" (2 January 2027). The owner's own text, in its own order, and
 * the page does what the text says: a chair is brought to the reader and the
 * screen turned to them; three letters are explained and then forgotten; the
 * mark is made when the text says NEOGEN was; the library opens its doors; and
 * at the end it is the reader who brings the chair.
 *
 * One day passes on the way down: morning sun, white, navy, white, late sun.
 *
 * The room is a render (`scripts/about`), a set and nobody's laboratory. The
 * letters are GHK's, whose record the site already publishes, and KPV's.
 */
export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);
  const copy = dict.about;
  const path = (to: string) => localizePath(to, locale);

  const doors = [
    { id: "guide", href: path(routes.peptides), image: "/images/research/peptide-2-v1.webp" },
    { id: "studies", href: path(routes.compendium), image: "/images/research/receptor-v1.webp" },
    { id: "unknown", href: path(routes.research), image: "/images/research/cells-v1.webp" },
  ] as const;
  const door = (id: (typeof doors)[number]["id"]) => (
    <Link href={doors.find((d) => d.id === id)!.href} data-door={id}>
      {copy.library[id]}
    </Link>
  );

  return (
    <div className={styles.page}>
      <Opening
        picture={<ChairPicture light="day" alt={copy.openingAlt} className={styles.still} eager />}
        ask={copy.ask}
        first={
          <>
            <p className={styles.eyebrow}>{copy.eyebrow}</p>
            <h1 id="about-title">{copy.title}</h1>
            <p>{copy.first}</p>
          </>
        }
        second={
          <>
            <p>{copy.second}</p>
            <p className={styles.quote}>{copy.quote}</p>
          </>
        }
      />

      <section className={`${styles.white} ${styles.memory}`}>
        <div className={styles.margin}>
          <Letters letters={copy.letters} />
          <div className={styles.forgotten}>
            <p>{copy.forget}</p>
            <p className={styles.large}>{copy.remember}</p>
          </div>
        </div>
      </section>

      <section className={styles.navy} data-surface="dark">
        <div className={`${styles.margin} ${styles.idea}`}>
          <FormingMark />
          <div>
            <h2 className={styles.huge}>{copy.idea}</h2>
            <p>{copy.who}</p>
            <p>{copy.asking}</p>
          </div>
        </div>
      </section>

      <section className={styles.white}>
        <div className={`${styles.margin} ${styles.library}`}>
          <h2 className={styles.huge}>{copy.question}</h2>
          <div className={styles.shelf}>
            <div className={styles.told}>
              <p className={styles.lead}>{copy.library.lead}</p>
              <p>
                {copy.library.start}
                {door("guide")}
                {copy.library.or}
                {door("studies")}
                {copy.library.where}
                {door("unknown")}
                {copy.library.end}
              </p>
            </div>
            {/* The same three links as pictures: the words beside them already are. */}
            <div className={styles.doors} aria-hidden="true">
              {doors.map((d) => (
                <Link key={d.id} href={d.href} data-door={d.id} tabIndex={-1}>
                  <Image
                    src={d.image}
                    alt=""
                    fill
                    sizes="(max-width: 60rem) 100vw, 45vw"
                    draggable={false}
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className={`${styles.margin} ${styles.beliefs}`}>
          <p className={styles.huge}>
            <span>{copy.believe}</span>{" "}
            {copy.beliefs.map((belief) => (
              <Seen key={belief} as="span" at={0.36} className={styles.belief}>
                {belief}{" "}
              </Seen>
            ))}
          </p>
        </div>
      </section>

      <Closing
        picture={<ChairPicture light="late" alt={copy.closingAlt} className={styles.still} />}
        label={copy.bring}
        done={copy.quote}
      >
        <p>{copy.answer}</p>
        <h2 id="about-close">{copy.yours}</h2>
        <p className={styles.signature}>
          <NeogenMark />
          {copy.signature}
        </p>
      </Closing>
    </div>
  );
}
