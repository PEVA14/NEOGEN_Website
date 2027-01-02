import { Suspense } from "react";

import {
  Acknowledgements,
  AdjustmentNotice,
  BlockNotice,
  QuoteWait,
  SubmitButton,
} from "@/components/checkout";
import { acknowledgementItems } from "@/components/checkout/acknowledgementItems";
import { routes } from "@/config/routes";
import { acknowledgementsAt } from "@/domain/acknowledgements";
import { addressRefused, placementBlock } from "@/domain/checkout";
import { paymentAvailable } from "@/payments";
import { placeOrder, refreshShippingQuote } from "@/server/checkout/actions";
import { settleDelivery } from "@/server/checkout/delivery";

import { CheckoutShell, DETAILS_ANCHORS, loadStep, stepMetadata } from "../shared";
import styles from "../page.module.css";

import type { StepContext } from "../shared";
import type { Metadata } from "next";

/**
 * NEVER CACHED, NEVER PRERENDERED.
 *
 * Every screen in this flow is specific to one browser's checkout session, and
 * several render a customer's own name, phone and address. A cached copy
 * served to a second visitor would be a data leak rather than a stale page.
 *
 * Declared explicitly rather than relying on `cookies()` having been read.
 * That inference is real but fragile: the flag-off branch of this route
 * returns before it touches a cookie, which was enough for the build to
 * prerender the entire checkout as static HTML — exactly the failure this
 * export prevents.
 */
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return stepMetadata(locale, "review");
}

/**
 * REVIEW — the screen that answers "is this exactly what I'm ordering?"
 *
 * Everything that would compete with that question is absent: no upsell, no
 * newsletter, no shipping protection, no last-minute cross-sell. This is the
 * screen before a commitment and its job is certainty, not conversion.
 *
 * NOTHING IS REPEATED TO BE REVIEWED. The steps above open to show every
 * answer whole, each with its way back, and the order beside them is open too.
 * Its numbers are the server's snapshot — the same object `createOrder`
 * freezes — so there is no transformation between what is reviewed and what
 * is recorded.
 *
 * THE PLACE BUTTON IS DISABLED ONLY WITH AN EXPLANATION. `placementBlock`
 * returns a code, the block notice names it and links to the step that fixes
 * it. A disabled primary action with no stated reason is the single most
 * frustrating thing a checkout can do.
 *
 * THE DELIVERY IS SETTLED HERE when it is not known yet: no JavaScript, or a
 * customer whose details came from their last order. It is the included service,
 * so there is nothing to ask; a carrier can take ten seconds to say when it
 * arrives, so the screen stands at once and only the order waits (`QuoteWait`).
 *
 * THE DECLARATIONS ARE REQUIRED: the Terms, and the research-use condition.
 * `placeOrder` refuses to create an order without them — the checkboxes are
 * the visible half of a server-side gate, not the gate itself, and posting the
 * form with a box removed lands back here rather than in an order. While the
 * Terms are under review their box shows only on Preview and in development;
 * see `domain/acknowledgements`.
 */
export default async function ReviewStep({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ limite?: string }>;
}) {
  const { locale } = await params;
  /* Set by `placeOrder` when this connection has placed too many orders. */
  const limited = (await searchParams).limite === "1";
  const load = await loadStep(locale, "review");
  if (load.kind === "notice") return load.node;

  const { ctx } = load;
  if (ctx.draft.delivery) return <Review ctx={ctx} limited={limited} />;

  const { loading } = ctx.dict.checkout.steps.delivery.options.quoted;
  return (
    <Suspense
      fallback={
        <CheckoutShell ctx={ctx} step="review">
          <QuoteWait title={loading.title} note={loading.note} />
        </CheckoutShell>
      }
    >
      <SettledReview ctx={ctx} limited={limited} />
    </Suspense>
  );
}

/** The review once its delivery is known, or what stopped it. */
async function SettledReview({ ctx, limited }: { ctx: StepContext; limited: boolean }) {
  const { draft, error } = await settleDelivery(ctx.draft);
  const settled = { ...ctx, draft };
  if (!error) return <Review ctx={settled} limited={limited} />;

  const { quoted } = ctx.dict.checkout.steps.delivery.options;
  const refused = addressRefused(error);
  return (
    <CheckoutShell ctx={settled} step="review">
      <BlockNotice
        title={quoted.errorTitle}
        body={quoted.errors[error]}
        action={
          refused
            ? {
                href: `${ctx.stepPath("details")}#${DETAILS_ANCHORS.shipping}`,
                label: quoted.editAddress,
              }
            : undefined
        }
      />
      {/* Asking again is its own action, with nothing else to press. */}
      {refused ? null : (
        <form action={refreshShippingQuote} className={styles.retry}>
          <input type="hidden" name="locale" value={ctx.locale} />
          <SubmitButton busy={quoted.loading.title}>{quoted.retry}</SubmitButton>
        </form>
      )}
    </CheckoutShell>
  );
}

function Review({ ctx, limited }: { ctx: StepContext; limited: boolean }) {
  const { dict, draft, tag, path } = ctx;
  const copy = dict.checkout.steps.review;
  const { quoted } = dict.checkout.steps.delivery.options;

  const block = placementBlock(draft);
  /*
   * The ONE block a customer can clear without leaving this screen. Before
   * they have tried, it is not a problem to report — it is the checkbox
   * below. After a refused attempt (`attempted.review`), it is.
   */
  const unacknowledgedOnly = block === "acknowledgements_missing" && !draft.attempted.review;
  /*
   * An order is registered only when it can be paid. Stated on screen, with
   * the reason, rather than a button that silently does nothing.
   */
  const payable = paymentAvailable();

  /* What is missing was written in the details; an unticked declaration is here. */
  const fix = block === "contact_incomplete" || block === "shipping_incomplete";

  const acknowledgements = acknowledgementItems(acknowledgementsAt("review"), dict, ctx.locale);

  return (
    <CheckoutShell ctx={ctx} step="review">
      {/*
       * `noValidate` is the convention on every other step, where the server
       * owns validation and native bubbles would duplicate it in a different
       * voice. THIS form is the exception: its only inputs are the declaration
       * checkboxes, and the browser's own `required` handling is the one thing
       * that stops an accidental submit with no JavaScript at all. The server
       * still refuses the order either way.
       */}
      <p className={styles.note}>{copy.note}</p>
      <form action={placeOrder} className={styles.step}>
        <input type="hidden" name="locale" value={ctx.locale} />

        {draft.prefilled ? (
          <BlockNotice title={copy.prefilledTitle} body={copy.prefilled} quiet />
        ) : null}

        {/* What the server changed since the bag — dropped lines, moved
            prices, clamped quantities. Never silent. */}
        <AdjustmentNotice
          adjustments={draft.adjustments}
          copy={dict.checkout.adjustments}
          localeTag={tag}
        />

        {block && !unacknowledgedOnly ? (
          <BlockNotice
            title={copy.blocked.title}
            body={copy.blocked[block]}
            action={
              block === "empty"
                ? { href: path(routes.cart), label: dict.checkout.summary.editBag }
                : fix
                  ? { href: ctx.stepPath("details"), label: copy.blocked.action }
                  : undefined
            }
          />
        ) : null}

        {!block && !payable ? (
          <BlockNotice title={copy.blocked.notNow} body={copy.blocked.payment_unavailable} />
        ) : null}

        {draft.deliveryNotice === "unavailable" ? (
          <BlockNotice title={quoted.unavailableTitle} body={quoted.unavailable} quiet />
        ) : null}

        {draft.deliveryNotice === "repriced" ? (
          <BlockNotice title={copy.shippingRepricedTitle} body={copy.shippingRepriced} quiet />
        ) : null}

        {!block && payable && limited ? (
          <BlockNotice title={copy.blocked.notNow} body={copy.blocked.rate_limited} />
        ) : null}

        <Acknowledgements items={acknowledgements} copy={copy.acknowledgements} />

        {/*
         * DISABLED FOR WHAT THE CUSTOMER CANNOT FIX HERE — an incomplete
         * address, an unquotable delivery, no processor. NOT for an unticked
         * declaration: that is fixable on this very screen, and a button that
         * stays dead after the box is ticked is a dead end, because this form
         * is server-rendered and nothing re-renders on a click.
         *
         * The checkboxes are `required`, so the browser refuses the submit on its
         * own — no JavaScript involved — and `placeOrder` re-checks regardless.
         * The disabled state is a courtesy; the gate is the server.
         */}
        <SubmitButton
          busy={copy.busy}
          disabled={(block !== null && !unacknowledgedOnly) || !payable}
        >
          {copy.submit}
        </SubmitButton>
      </form>
    </CheckoutShell>
  );
}
