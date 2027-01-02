import { notFound, redirect } from "next/navigation";

import { FlowNotice, MercadoPagoCardForm, PaymentSlot } from "@/components/checkout";
import { fillWeeks } from "@/components/checkout/days";
import { Container, Section } from "@/components/primitives";
import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { formatPrice } from "@/data/commerce/format";
import { isPayable, lastDecline } from "@/domain/order";
import { isLocale, localeTags } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { localizePath } from "@/i18n/routing";
import { activeProvider, bagEnabled, DECLINE_REASONS, paymentAvailable } from "@/payments";
import { ownsOrder } from "@/server/checkout/session";
import { refreshPayment } from "@/server/payments";
import { orderRepository } from "@/server/persistence";

import { OrderShell } from "../../shared";
import styles from "../../page.module.css";

import type { DeclineReason } from "@/payments";
import type { Metadata } from "next";

/**
 * NEVER CACHED, NEVER PRERENDERED — one browser's order, with its address.
 */
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return {
    title: `${dict.checkout.title} — ${dict.checkout.progress.steps.payment}`,
    robots: { index: false, follow: false },
  };
}

/**
 * PAYMENT — pay one registered order.
 *
 * ACCESS. The same rule as the confirmation: this browser must have created
 * the order (httpOnly cookie), checked before the order is loaded.
 *
 * STATE FIRST. The order is brought up to date from the provider if a payment
 * is in flight (`refreshPayment`), and anything that is not payable — paid,
 * processing, awaiting a transfer, refunded — goes to the confirmation, which
 * says where it stands. Only `created` and `payment_failed` render the card
 * form, so a reload can never offer a second charge for money in flight.
 *
 * A DECLINE IS NOT A DEAD END. After `payment_failed` the page opens with the
 * reason and a fresh form; the order, its reference and the bag are as they
 * were. Nothing has to be rebuilt.
 */
export default async function OrderPaymentPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();

  const dict = await getDictionary(locale);
  const tag = localeTags[locale];
  const path = (to: string) => localizePath(to, locale);
  const copy = dict.checkout.steps.payment;
  const confirmation = dict.checkout.confirmation;

  const notice = (c: { title: string; body: string; catalogue: string; bag: string }) => (
    <Section mode="quiet" padded={false}>
      <Container width="full">
        <FlowNotice
          title={c.title}
          body={c.body}
          actions={[
            { href: path(routes.products), label: c.catalogue, primary: true },
            { href: path(routes.cart), label: c.bag },
          ]}
        />
      </Container>
    </Section>
  );

  if (!bagEnabled()) return notice(dict.checkout.unavailable);

  const owned = await ownsOrder(id);
  const stored = owned ? await orderRepository().get(id) : null;
  if (!stored) return notice(confirmation.notFound);

  const order = await refreshPayment(stored);
  if (!isPayable(order.state)) redirect(path(routes.orderConfirmation(order.id)));

  const prepared = paymentAvailable() ? activeProvider().prepare(order) : null;
  const action = prepared?.ok ? prepared.action : null;

  const declineNote = lastDecline(order);
  const decline: DeclineReason | null =
    order.state !== "payment_failed"
      ? null
      : DECLINE_REASONS.includes(declineNote as DeclineReason)
        ? (declineNote as DeclineReason)
        : "generic";

  const contact = {
    href: `tel:${siteConfig.contact.phone}`,
    display: siteConfig.contact.phoneDisplay,
  };

  return (
    <OrderShell dict={dict} order={order} tag={tag}>
      <p className={styles.note}>{copy.note}</p>
      <div className={styles.step}>
        {action?.kind === "embedded" && action.testMode ? (
          <p className={styles.testMode}>{copy.card.testMode}</p>
        ) : null}

        <dl className={styles.facts}>
          <div>
            <dt>{copy.card.amountLabel}</dt>
            <dd>{formatPrice(order.totals.total, tag)}</dd>
          </div>
        </dl>

        {action?.kind === "embedded" && action.component === "mercadopago.cardPayment" ? (
          <PaymentSlot
            view={{ kind: "embedded" }}
            copy={copy.slot}
            localeTag={tag}
            contact={contact}
          >
            <MercadoPagoCardForm
              orderId={order.id}
              locale={locale}
              publicKey={action.publicKey}
              amount={action.amount.amount}
              email={order.contact.email}
              sdkLocale={locale === "en" ? "en-US" : "es-MX"}
              copy={copy.card}
              retry={copy.retry}
              declines={{
                ...copy.declines,
                out_of_stock: fillWeeks(copy.declines.out_of_stock),
              }}
              initialDecline={decline}
            />
          </PaymentSlot>
        ) : (
          <PaymentSlot
            view={{ kind: "no_provider" }}
            copy={copy.slot}
            localeTag={tag}
            contact={contact}
          />
        )}

        <p className={styles.frozen}>
          {action ? `${copy.card.provider} ` : ""}
          {copy.frozen} <a href={path(routes.cart)}>{copy.back}</a>
        </p>
      </div>
    </OrderShell>
  );
}
