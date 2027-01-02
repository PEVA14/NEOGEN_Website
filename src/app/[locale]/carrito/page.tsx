import Link from "next/link";
import { notFound } from "next/navigation";

import { BagLines, shippingLines } from "@/components/commerce";
import { Container, Section } from "@/components/primitives";
import { routes } from "@/config/routes";
import { publishedProducts } from "@/data/catalog";
import { fulfilmentFacts } from "@/domain/fulfilment";
import { bagPictures } from "@/content/media/bagPictures";
import { isLocale, localeTags } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { localizePath } from "@/i18n/routing";
import { alternates } from "@/lib/alternates";
import { bagEnabled } from "@/payments";
import { availabilityFor } from "@/server/availability";

import styles from "./page.module.css";

import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return {
    title: dict.cart.title,
    description: dict.meta.descriptions.cart,
    alternates: alternates(locale, routes.cart),
    /* A bag is per-browser and has no indexable content. */
    robots: { index: false, follow: true },
  };
}

/* Re-rendered at most every 5 minutes so "Sobre pedido" follows the stock counts. */
export const revalidate = 300;

/**
 * THE BAG.
 *
 * The page is a server component that resolves copy and the commerce switch,
 * then hands both to one client island. The bag itself lives in this browser
 * — `localStorage`, read through `useSyncExternalStore` — so it cannot be
 * rendered on the server, and there is nothing here worth prerendering beyond
 * the shell.
 *
 * Shipping is included and the free water is listed as a line (owner,
 * 2026-12-30), so the total here is the total at checkout unless the customer
 * picks the priority service.
 */
export default async function CartPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = await getDictionary(locale);
  const cart = dict.cart;
  const bagUi = dict.bagUi;
  const tag = localeTags[locale];
  const commerce = bagEnabled();
  const variantIds = publishedProducts.flatMap((p) => p.variants.map((v) => v.id));
  const availability = await availabilityFor(variantIds);

  return (
    <Section mode="quiet" padded={false} className={styles.page} aria-labelledby="bag-title">
      <Container width="full">
        <BagLines
          copy={{
            heading: cart.heading,
            items: cart.items,
            empty: cart.empty,
            /*
             * WHY THIS IS CONDITIONAL. The note explaining that purchasing is
             * not yet enabled is true with the flag off — and flatly false
             * with it on, where it sat next to a working Add to Bag button.
             * An empty bag on an enabled shop needs an invitation, not a
             * regulatory disclaimer.
             */
            emptyNote: commerce ? cart.emptyNoteEnabled : cart.emptyNote,
            browse: cart.browse,
            each: bagUi.each,
            madeToOrder: dict.commerce.madeToOrder.replace(
              "{weeks}",
              String(fulfilmentFacts().madeToOrderWeeks),
            ),
            remove: bagUi.remove,
            removed: bagUi.removed,
            undo: bagUi.undo,
            decrease: bagUi.decrease,
            increase: bagUi.increase,
            summary: cart.summary.title,
            shipping: cart.summary.shipping,
            shippingFree: bagUi.shippingFree,
            total: cart.summary.total,
            gift: { name: bagUi.giftRow, price: dict.offer.line.price, count: bagUi.giftCount },
            checkout: cart.checkout,
            checkoutBusy: cart.checkoutBusy,
            checkoutPending: cart.checkoutPending,
            totalsNote: bagUi.totalsNote,
          }}
          pictures={bagPictures()}
          madeToOrder={variantIds.filter((id) => availability.get(id) === "made-to-order")}
          productBase={localizePath(routes.products, locale)}
          catalogHref={localizePath(routes.products, locale)}
          /*
           * `bagEnabled()`, not `paymentAvailable()`. The two gates answer
           * different questions: entering checkout needs prices and a
           * business decision, while PAYING additionally needs a configured
           * adapter. That separation is what lets the whole flow be walked
           * and reviewed while payment remains impossible.
           */
          checkoutEnabled={commerce}
          /* A locale TAG, not a formatter — functions cannot cross the
             server/client boundary. */
          localeTag={tag}
          locale={locale}
          /*
           * THE CONDITIONS, BESIDE THE ACTION. The bag is the last screen
           * before a customer commits to a flow, so it is where the fulfilment
           * facts stop being marketing and start being what they bought, and
           * where the research-use condition is stated once more before the
           * step that asks them to accept it.
           */
          notes={
            <div className={styles.conditions}>
              <ul>
                {shippingLines(dict.shipping).map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <p>
                <strong>{dict.researchUse.label}.</strong> {dict.researchUse.statement}{" "}
                <Link href={localizePath(routes.article("uso-exclusivo-en-investigacion"), locale)}>
                  {dict.researchUse.readMore}
                </Link>
              </p>
            </div>
          }
        />
      </Container>
    </Section>
  );
}
