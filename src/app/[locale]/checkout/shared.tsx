import { notFound, redirect } from "next/navigation";

import {
  CheckoutSteps,
  CheckoutStepsMenu,
  deliveryEstimate,
  FlowNotice,
  OrderSummary,
  type DetailsPart,
  type StepAnswer,
  type StepRow,
} from "@/components/checkout";
import { Container, Section } from "@/components/primitives";
import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { formatPrice } from "@/data/commerce/format";
import {
  CHECKOUT_STEPS,
  canEnter,
  firstIncomplete,
  formatAddress,
  formatPhoneDisplay,
  normaliseAddress,
  normaliseContact,
  progression,
  provisionalShipping,
  tierOf,
} from "@/domain/checkout";
import { hasMadeToOrder } from "@/domain/fulfilment";
import { giftsFor } from "@/domain/gift";
import { isLocale, localeTags, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { localizePath } from "@/i18n/routing";
import { bagEnabled } from "@/payments";
import { currentDraft } from "@/server/checkout/session";

import styles from "./page.module.css";

import type {
  CheckoutDraft,
  CheckoutStepId,
  DeliverySelection,
  MxAddress,
  PricedLine,
} from "@/domain/checkout";
import type { Order } from "@/domain/order";
import type { Dictionary } from "@/i18n/types";
import type { ReactNode } from "react";

/**
 * SHARED CHECKOUT PLUMBING — the gate every step passes through.
 *
 * Every step needs identical prerequisites: a valid locale, commerce switched
 * on, a draft with something in it, and permission to be on this particular
 * step. Writing that four times per page would guarantee that one of them
 * eventually drifted — and the one that drifts is the one that lets a customer
 * reach the review screen without an address.
 *
 * `canEnter` is enforced HERE, on the server, at render time. Hiding a link is
 * not access control: a URL typed directly has to meet the same rule, because
 * the steps it would skip are the ones that collect where the order ships.
 */

export interface StepContext {
  locale: Locale;
  dict: Dictionary;
  draft: CheckoutDraft;
  /** BCP-47 tag for `Intl`. */
  tag: string;
  path: (to: string) => string;
  stepPath: (step: CheckoutStepId) => string;
}

export type StepLoad = { kind: "ok"; ctx: StepContext } | { kind: "notice"; node: ReactNode };

export async function loadStep(rawLocale: string, step: CheckoutStepId): Promise<StepLoad> {
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const dict = await getDictionary(locale);
  const path = (to: string) => localizePath(to, locale);
  const stepPath = (s: CheckoutStepId) => path(routes.checkoutStep(s));

  /*
   * THE COMMERCE FLAG, server-side. Production defaults to off, so this is
   * what every visitor currently sees — a stated position, not a 404, because
   * the customer asked a reasonable question and deserves the answer.
   */
  if (!bagEnabled()) {
    return {
      kind: "notice",
      node: <Notice copy={dict.checkout.unavailable} path={path} />,
    };
  }

  const draft = await currentDraft();

  /*
   * No draft, or a draft that repriced down to nothing. Both are the same
   * thing from the customer's side — there is no order in progress — and both
   * get the same honest screen rather than a silent bounce.
   */
  if (!draft || draft.snapshot.lines.length === 0) {
    return {
      kind: "notice",
      node: <Notice copy={dict.checkout.expired} path={path} />,
    };
  }

  /* Already ordered from this draft: the order's payment page is the only
     sensible destination (it forwards to the confirmation once paid), and
     re-entering the flow would risk a second order. */
  if (draft.orderId && step !== "confirmation") {
    redirect(path(routes.orderPayment(draft.orderId)));
  }

  if (!canEnter(draft, step)) redirect(stepPath(firstIncomplete(draft)));

  return { kind: "ok", ctx: { locale, dict, draft, tag: localeTags[locale], path, stepPath } };
}

function Notice({
  copy,
  path,
}: {
  copy: Dictionary["checkout"]["unavailable"];
  path: (to: string) => string;
}) {
  return (
    <Section mode="quiet" padded={false}>
      <Container width="full">
        <FlowNotice
          title={copy.title}
          body={copy.body}
          actions={[
            { href: path(routes.products), label: copy.catalogue, primary: true },
            { href: path(routes.cart), label: copy.bag },
          ]}
        />
      </Container>
    </Section>
  );
}

/** Confirmation is where the checkout ends, not one more step of it. */
const SHOWN_STEPS = CHECKOUT_STEPS.filter((id) => id !== "confirmation");

/** Where each part of "Tus datos" stands in its form. */
export const DETAILS_ANCHORS: Record<DetailsPart, string> = {
  contact: "contacto",
  shipping: "direccion",
  delivery: "entrega",
};

/**
 * WHAT "TUS DATOS" ANSWERED: who, where and how, each with its own way back to
 * its place in the form. The first line is the one that identifies the answer:
 * it is all that shows until the review opens every one whole.
 */
function answers(
  given: {
    contact: Order["contact"];
    address: MxAddress;
    delivery: DeliverySelection | null;
    lines: readonly PricedLine[];
  },
  dict: Dictionary,
  tag: string,
  href: string | null,
): readonly StepAnswer[] {
  const { contact, address, delivery, lines } = given;
  const words = dict.checkout.progress.answers;
  const options = dict.checkout.steps.delivery.options;
  const estimate = deliveryEstimate(delivery, options, hasMadeToOrder(lines));
  const at = (part: DetailsPart) => (href ? `${href}#${DETAILS_ANCHORS[part]}` : null);
  const said: Record<DetailsPart, readonly string[]> = {
    contact: [contact.email, contact.name, formatPhoneDisplay(contact.phone)],
    shipping: [
      formatAddress(address),
      `${words.recipient}: ${address.recipient}`,
      ...(address.notes ? [`${words.notes}: ${address.notes}`] : []),
    ],
    delivery: delivery
      ? [
          `${options.tiers[tierOf(delivery)].title}, ${
            delivery.price?.amount ? formatPrice(delivery.price, tag) : options.free.toLowerCase()
          }`,
          ...(estimate ? [estimate] : []),
        ]
      : [],
  };
  return (["contact", "shipping", "delivery"] as const)
    .filter((part) => said[part].length > 0)
    .map((part) => ({ id: part, lines: said[part], href: at(part) }));
}

/**
 * THE SHEET — the steps, and the order beside them.
 *
 * On a computer the order stands at the right and stays in view, and from 75rem
 * the steps stand at the left (`CheckoutStepsMenu`). On a phone it
 * is a bar at the top that always shows the total and opens in place, so the
 * amount is never below a form. Both are the same component with the same
 * server figures; CSS shows one or the other.
 *
 * `QUIET_SITE` quiets the site around it, for as long as the sheet is on the
 * page: the header gives up its navigation and scrolls away with the page, so it
 * never stands over a field; the footer keeps only its legal line, which must
 * always be there; the strip of benefits goes, because the order itself says
 * what is included. It is a stylesheet of the checkout's own, not a
 * `:root:has([data-checkout])` in theirs: that made every other page restyle
 * itself whole on any change (CONVENTIONS §4).
 */
const QUIET_SITE = `
:root [data-outside-checkout], #site-footer > [data-mark-field] { display: none; }
#site-header { position: static; }
#site-footer { padding-block: var(--space-md); }
`;

function Sheet({
  dict,
  rows,
  full = false,
  summary,
  children,
}: {
  dict: Dictionary;
  rows: readonly StepRow[];
  full?: boolean;
  summary: Omit<Parameters<typeof OrderSummary>[0], "form" | "open" | "copy" | "giftCopy">;
  children: ReactNode;
}) {
  const { checkout, offer } = dict;
  const shared = { ...summary, copy: checkout.summary, giftCopy: offer.line };
  return (
    <Section mode="quiet" padded={false} aria-labelledby="checkout-title">
      <Container width="full">
        <style>{QUIET_SITE}</style>
        <div data-checkout="" className={styles.sheet}>
          <h1 className="sr-only" id="checkout-title">
            {checkout.title}
          </h1>

          <OrderSummary form="bar" open={full} {...shared} />

          <div className={styles.menu}>
            <CheckoutStepsMenu rows={rows} copy={checkout.progress} />
          </div>

          <div className={styles.flow}>
            <CheckoutSteps rows={rows} copy={checkout.progress} full={full}>
              {children}
            </CheckoutSteps>
            <p className={styles.help}>
              {checkout.help}{" "}
              <a href={`tel:${siteConfig.contact.phone}`}>{siteConfig.contact.phoneDisplay}</a>
            </p>
          </div>

          {/*
           * A plain div, not an <aside>: a complementary landmark nested
           * inside <main> is reported as a landmark violation, and the order
           * is not complementary content — it is the point of the page. The
           * summary inside carries its own labelled <section>.
           */}
          <div className={styles.aside}>
            <OrderSummary form="aside" {...shared} />
          </div>
        </div>
      </Container>
    </Section>
  );
}

/** One step of an order that is still being put together: it reads the DRAFT. */
export function CheckoutShell({
  ctx,
  step,
  children,
}: {
  ctx: StepContext;
  step: CheckoutStepId;
  children: ReactNode;
}) {
  const { dict, draft, tag, path, stepPath } = ctx;
  const given = answers(
    {
      contact: normaliseContact(draft.contact),
      address: normaliseAddress(draft.address),
      delivery: draft.delivery,
      lines: draft.snapshot.lines,
    },
    dict,
    tag,
    stepPath("details"),
  );
  const rows = progression(draft, step)
    .filter((s) => s.id !== "confirmation")
    .map((s): StepRow => {
      if (s.current) return { id: s.id, state: "current" };
      if (!s.complete || !s.available) return { id: s.id, state: "upcoming" };
      const answers = s.id === "details" ? given : [];
      return { id: s.id, state: "done", answers, href: stepPath(s.id) };
    });

  return (
    <Sheet
      dict={dict}
      rows={rows}
      full={step === "review"}
      summary={{
        lines: draft.snapshot.lines,
        subtotal: draft.snapshot.subtotal,
        gifts: giftsFor(draft.snapshot.lines, ctx.locale),
        delivery: draft.delivery,
        /* Included, unless the customer chose to pay for the priority service. */
        shipping: draft.delivery?.price ?? provisionalShipping(),
        localeTag: tag,
        bagHref: path(routes.cart),
      }}
    >
      {children}
    </Sheet>
  );
}

/**
 * THE PAYMENT STEP'S — the same sheet, read from the ORDER instead of the
 * draft: once review registers an order the draft is spent, and what is shown
 * and charged from here on is the order's frozen snapshot. Earlier steps keep
 * their answers and are no longer links — the order they produced cannot be
 * edited, only paid (or abandoned for a new one from the bag, which is
 * untouched).
 */
export function OrderShell({
  dict,
  order,
  tag,
  children,
}: {
  dict: Dictionary;
  order: Order;
  tag: string;
  children: ReactNode;
}) {
  const given = answers(
    {
      contact: order.contact,
      address: order.shipping,
      delivery: order.delivery,
      lines: order.lines,
    },
    dict,
    tag,
    null,
  );
  /* Review leaves nothing behind but the order itself. */
  const rows = SHOWN_STEPS.map((id): StepRow =>
    id === "payment"
      ? { id, state: "current" }
      : {
          id,
          state: "done",
          answers:
            id === "review"
              ? [
                  {
                    id,
                    lines: [`${dict.checkout.steps.payment.card.orderLabel} ${order.id}`],
                    href: null,
                  },
                ]
              : given,
          href: null,
        },
  );

  return (
    <Sheet
      dict={dict}
      rows={rows}
      summary={{
        lines: order.lines,
        subtotal: order.totals.subtotal,
        gifts: order.gifts ?? [],
        delivery: order.delivery,
        shipping: order.totals.shipping,
        localeTag: tag,
        bagHref: null,
      }}
    >
      {children}
    </Sheet>
  );
}

/** Every step's `<head>`: a title, and never indexable. */
export async function stepMetadata(rawLocale: string, step: CheckoutStepId) {
  if (!isLocale(rawLocale)) return {};
  const dict = await getDictionary(rawLocale);
  return {
    title: `${dict.checkout.title} — ${dict.checkout.progress.steps[step]}`,
    description: dict.meta.descriptions.checkout,
    /*
     * NOINDEX, and deliberately without an `alternates` block. A checkout
     * step is per-session and carries a customer's own data; advertising
     * hreflang alternates for it would be inviting a crawler to enumerate a
     * transactional surface.
     */
    robots: { index: false, follow: false },
  };
}

/**
 * Turn validator output into localized field messages.
 *
 * The domain returns CODES; the dictionary owns sentences. Joined here so
 * neither has to know about the other, and so Spanish and English cannot
 * drift from the rule they describe.
 */
export function messagesFor(
  errors: Record<string, string | undefined>,
  copy: Dictionary["checkout"]["errors"],
): Record<string, string | null> {
  const out: Record<string, string | null> = {};
  for (const [field, code] of Object.entries(errors)) {
    if (!code) continue;
    out[field] = copy[code as keyof typeof copy] ?? copy.required;
  }
  return out;
}

/** Those messages as the list above a form, each with its field's name. */
export function entriesFor(
  errors: Record<string, string | null>,
  labels: Record<string, string>,
): { field: string; label: string; message: string }[] {
  return Object.entries(errors).flatMap(([field, message]) =>
    message ? [{ field, label: labels[field] ?? field, message }] : [],
  );
}
