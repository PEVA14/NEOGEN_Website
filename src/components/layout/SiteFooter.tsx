import Link from "next/link";

import { MarkField } from "@/components/brand/MarkField";
import { NeogenMark } from "@/components/brand/NeogenMark";
import { Wordmark } from "@/components/brand/Wordmark";
import { Container } from "@/components/primitives";
import { Body, Mono } from "@/components/typography";
import { features } from "@/config/features";
import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { publicPolicies } from "@/content/policies";
import type { Locale } from "@/i18n/config";
import { localizePath } from "@/i18n/routing";
import { bagEnabled } from "@/payments";
import type { Dictionary } from "@/i18n/types";

import styles from "./SiteFooter.module.css";

interface SiteFooterProps {
  locale: Locale;
  dict: Dictionary;
}

/**
 * Global footer — Quiet Mode, inverted surface.
 *
 * Follows the reference structure: oversized wordmark, italic tagline, a 1px
 * rule, then a five-column link grid, then a legal bar.
 *
 * WHAT IS DELIBERATELY ABSENT, AND WHY IT IS ABSENT RATHER THAN PENDING.
 * ---------------------------------------------------------------------
 * The reference footer lists a service area ("GUADALAJARA · DURANGO ·
 * NACIONAL") and a legal column. Both are unverified business facts —
 * `siteConfig.tbd.sameDayDeliveryCities`, `nationalCourier` and the legal
 * documents that have not been written — so stating them would be the
 * fabrication CONVENTIONS §8 forbids.
 *
 * They used to render as "Zona de servicio: Por definir" and a Legal column
 * containing the words "Por definir". That is worse than either alternative:
 * it puts an internal to-do in front of a customer on all 176 pages, and a
 * footer heading with no links under it reads as a broken build, not as
 * candour. A field nobody can act on is removed; when the values are
 * confirmed, the field returns with them.
 *
 * SERVICE AREA HAS NOW RETURNED, because it was confirmed: national. The legal
 * documents are linked from the legal bar rather than a column, and only those
 * this deployment can open (`publicPolicies`), so no link here is a 404.
 */
export function SiteFooter({ locale, dict }: SiteFooterProps) {
  const columns = [
    {
      heading: dict.footer.columns.products,
      links: [
        { label: dict.nav.products, href: routes.products },
        { label: dict.footer.links.allCompounds, href: routes.products },
        /* Atlas is V2: no footer link while its flag is off. */
        ...(features.atlas ? [{ label: `${dict.atlas.eyebrow}`, href: routes.atlas }] : []),
      ],
    },
    {
      heading: dict.footer.columns.research,
      links: [
        { label: dict.nav.research, href: routes.research },
        { label: dict.footer.links.compendium, href: routes.compendium },
        { label: dict.footer.links.lines, href: routes.lines },
        { label: dict.footer.links.glossary, href: routes.glossary },
        { label: dict.footer.links.notes, href: routes.articles },
        { label: dict.footer.links.documentation, href: `${routes.research}#calidad` },
      ],
    },
    {
      heading: dict.footer.columns.help,
      // SYSTEM STATUS V1: BAG, not Cart. The header, the page title and this
      // link have to agree; only the ROUTE stays /carrito.
      links: [
        { label: dict.footer.links.start, href: routes.start },
        { label: dict.footer.links.peptides, href: routes.peptides },
        { label: dict.footer.links.handling, href: routes.handling },
        { label: dict.footer.links.faq, href: routes.faq },
        /* Only while the store takes orders: with commerce off there is no
           order to look up. */
        ...(bagEnabled() ? [{ label: dict.footer.links.track, href: routes.orderLookup }] : []),
        { label: dict.cart.title, href: routes.cart },
      ],
    },
  ];

  return (
    <footer id="site-footer" data-surface="dark" className={styles.footer}>
      {/*
       * THE SIGNATURE, AT THE SCALE OF THE PAGE. Behind the footer, the mark
       * a metre tall, cropped by the footer's own edges: as the reader
       * reaches the end of any page, its four nodes travel in from beyond the
       * footer, the connections reach, and the mark is whole exactly when the
       * page ends. Paper a few percent into charcoal — architecture, not a
       * logo laid on top.
       */}
      <MarkField
        name="footer"
        className={styles.field}
        assemble="gather"
        ink={{ rest: 0.8, disturb: 2.2 }}
      />
      <Container width="full">
        <div className={styles.brand} data-outside-checkout="">
          {/*
           * THE SIGNATURE. Every page ends on the mark forming: as the reader
           * scrolls the footer in, the hub and the four nodes register, then
           * the connections reach from both ends and close, clockwise from
           * the top node. Scroll back and it comes apart. Decorative: the
           * wordmark below it is already the accessible name.
           */}
          <NeogenMark className={styles.mark} assemble="view" respond />
          <span className={styles.wordmark}>
            <Wordmark label={dict.meta.siteName} />
          </span>
          <Body size="lg" className={styles.tagline}>
            {dict.footer.tagline}
          </Body>
        </div>

        <div className={styles.rule} data-outside-checkout="" />

        <div className={styles.columns} data-outside-checkout="">
          <div className={styles.column}>
            <Mono size="2xs" className={styles.heading}>
              {dict.meta.siteName}
            </Mono>
            <Body size="sm" className={styles.about}>
              {dict.footer.about}
            </Body>
            <Link href={localizePath(routes.about, locale)} className={styles.link}>
              {dict.about.eyebrow}
            </Link>

            {/*
             * Now that fulfilment is confirmed, these are facts rather than
             * pending fields. Service area is stated because "do you ship to
             * me" is the first question a browsing customer has; rates and
             * estimates are NOT here, because a rate model has not been chosen
             * and an estimate is a promise that belongs next to an order.
             */}
            <Mono size="2xs" className={styles.pending}>
              {dict.footer.serviceArea}: {dict.footer.national}
            </Mono>
            <Mono size="2xs" className={styles.pending}>
              {dict.footer.contact}:{" "}
              <a href={`tel:${siteConfig.contact.phone}`} className={styles.link}>
                {siteConfig.contact.phoneDisplay}
              </a>
            </Mono>
          </div>

          {columns.map((column) => (
            <nav key={column.heading} className={styles.column} aria-label={column.heading}>
              <Mono size="2xs" className={styles.heading}>
                {column.heading}
              </Mono>
              <ul className={styles.links}>
                {column.links.map((link) => (
                  <li key={`${column.heading}-${link.label}`}>
                    <Link href={localizePath(link.href, locale)} className={styles.link}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className={styles.rule} data-outside-checkout="" />

        <div className={styles.legal}>
          {/*
           * THE RESEARCH-USE CONDITION, ON EVERY PAGE.
           *
           * In the legal bar rather than as a banner: a condition of sale
           * belongs where a reader looks for the terms of the shop, and a
           * site-wide strip at the top would be the "wall of disclaimers" this
           * design explicitly avoids. It is stated again, and more loudly, at
           * the two points where it matters — the product page and the
           * checkout, where it has to be accepted.
           */}
          <Mono size="2xs" className={styles.condition}>
            {dict.researchUse.label} — {dict.researchUse.statement}
          </Mono>
          {publicPolicies().map((policy) => (
            <Link
              key={policy.id}
              href={localizePath(routes.policy(policy.slug), locale)}
              className={styles.link}
            >
              {dict.policies.titles[policy.id]}
            </Link>
          ))}
          <Mono size="2xs" className={styles.pending}>
            © {new Date().getFullYear()} {dict.meta.siteName}
          </Mono>
          <Mono size="2xs" className={styles.pending}>
            {siteConfig.market.country} · {siteConfig.market.currency}
          </Mono>
        </div>
      </Container>
    </footer>
  );
}
