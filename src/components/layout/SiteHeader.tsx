import Link from "next/link";

import { NeogenMark } from "@/components/brand/NeogenMark";
import { Wordmark } from "@/components/brand/Wordmark";
import { BagSummary, deliveryCopy } from "@/components/commerce";
import { BagIndicator } from "@/components/layout/BagIndicator";
import { HeaderSurfaceSync } from "@/components/layout/HeaderSurfaceSync";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { NavLink } from "@/components/layout/NavLink";
import { Container } from "@/components/primitives";
import { SiteSearch } from "@/components/search/SiteSearch";
import { primaryNav, routes } from "@/config/routes";
import { fulfilmentFacts } from "@/domain/fulfilment";
import { localeTags, type Locale } from "@/i18n/config";
import { localizePath } from "@/i18n/routing";
import type { Dictionary } from "@/i18n/types";
import { bagEnabled } from "@/payments";

import styles from "./SiteHeader.module.css";

/** Where the catalogue's results stand on its page (`storeView`). */
const RESULTS_ID = "catalogo";

interface SiteHeaderProps {
  locale: Locale;
  dict: Dictionary;
}

/**
 * Global navigation — Quiet Mode.
 *
 * A Server Component: it reads the dictionary directly and ships no JavaScript
 * beyond the language switcher and the surface-sync island.
 *
 * MOBILE IS RECOMPOSED, NOT COLLAPSED. The links wrap onto their own row below
 * the wordmark rather than disappearing behind a hamburger — with two primary
 * destinations, a disclosure menu would hide the whole site behind a tap for no
 * benefit. Every destination stays reachable without JavaScript.
 *
 * Active and hover states are communicated with WEIGHT and UNDERLINE, never
 * with colour. The reference set paints the active item in RETA blue, but that
 * would make a product world into NEOGEN's generic UI accent — and colour alone
 * is a weak affordance regardless.
 *
 * `About NEOGEN` is routed in `config/routes.ts` but deliberately absent from
 * the nav until the page exists — a link to a 404 is worse than no link.
 */
export function SiteHeader({ locale, dict }: SiteHeaderProps) {
  return (
    <header id="site-header" data-surface="light" className={styles.header}>
      <HeaderSurfaceSync />

      <Container width="full">
        <div className={styles.inner}>
          <Link
            href={localizePath(routes.home, locale)}
            className={`neogen-display text-xl ${styles.wordmark}`}
            data-brand-mark=""
          >
            {/*
             * Decorative: the wordmark beside it is already the accessible
             * name. Still at rest; pointing at the link (or tabbing to it)
             * lets its connections go and reach again. On the homepage it
             * forms as the poster NEOGEN is scrolled into the page.
             */}
            <NeogenMark className={styles.wordmarkMark} assemble="hero" respond />
            <span data-brand-word="" className={styles.word}>
              <Wordmark label={dict.meta.siteName} />
            </span>
          </Link>

          <nav
            aria-label={dict.a11y.mainNavigation}
            className={styles.nav}
            data-outside-checkout=""
          >
            <ul className={styles.navList}>
              {primaryNav.map((item) => (
                <li key={item.key}>
                  <NavLink
                    href={localizePath(item.href, locale)}
                    className={styles.navLink}
                    others={primaryNav
                      .filter((other) => other.href.startsWith(`${item.href}/`))
                      .map((other) => localizePath(other.href, locale))}
                  >
                    {dict.nav[item.key]}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className={styles.actions}>
            <LanguageSwitcher currentLocale={locale} label={dict.a11y.languageSwitcher} />

            {/* Hidden while paying, like the navigation. */}
            <SiteSearch
              source={`/api/buscar/${locale}`}
              catalog={localizePath(routes.products, locale)}
              resultsId={RESULTS_ID}
              copy={dict.siteSearch}
              availability={dict.commerce.availability}
            />

            {/*
             * The bag and its count, live.
             *
             * A one-element client island (`BagIndicator`) reads the bag store
             * directly, so the count moves the moment something is added. The
             * rest of the header stays a server component.
             */}
            <BagIndicator
              href={localizePath(routes.cart, locale)}
              label={dict.cart.title}
              ariaLabel={dict.cart.title}
              className={styles.bag}
            />

            {/* What opens when something is added, from any page (PED-01). */}
            {bagEnabled() ? (
              <BagSummary
                productBase={localizePath(routes.products, locale)}
                bagHref={localizePath(routes.cart, locale)}
                locale={locale}
                localeTag={localeTags[locale]}
                copy={{
                  heading: dict.cart.heading,
                  empty: dict.cart.empty,
                  added: dict.bagUi.added,
                  addedMany: dict.bagUi.addedMany,
                  close: dict.bagUi.close,
                  keepShopping: dict.bagUi.keepShopping,
                  fullBag: dict.bagUi.fullBag,
                  availability: dict.commerce.availability,
                  madeToOrder: dict.commerce.madeToOrder.replace(
                    "{weeks}",
                    String(fulfilmentFacts().madeToOrderWeeks),
                  ),
                  each: dict.bagUi.each,
                  remove: dict.bagUi.remove,
                  removed: dict.bagUi.removed,
                  undo: dict.bagUi.undo,
                  decrease: dict.bagUi.decrease,
                  increase: dict.bagUi.increase,
                  gift: { name: dict.bagUi.giftRow, price: dict.offer.line.price },
                  shipping: dict.cart.summary.shipping,
                  shippingFree: dict.bagUi.shippingFree,
                  ...deliveryCopy(dict),
                  repriced: dict.bagUi.repriced,
                  gone: dict.bagUi.gone,
                  total: dict.cart.summary.total,
                  totalsNote: dict.bagUi.totalsNote,
                  condition: dict.researchUse.label,
                  checkout: dict.cart.checkout,
                  checkoutBusy: dict.cart.checkoutBusy,
                  unchecked: dict.bagUi.unchecked,
                }}
              />
            ) : null}
          </div>
        </div>
      </Container>
    </header>
  );
}
