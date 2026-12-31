import { Suspense } from "react";

import {
  BlockNotice,
  DeliveryOptions,
  QuoteWait,
  ShipTo,
  StepActions,
} from "@/components/checkout";
import { routes } from "@/config/routes";
import {
  formatAddress,
  methodsFor,
  normaliseAddress,
  quotedMethods,
  validateAddress,
} from "@/domain/checkout";
import { refreshShippingQuote, submitDelivery } from "@/server/checkout/actions";
import { saveDraft } from "@/server/checkout/session";
import { quoteForDraft, shippingQuotesEnabled } from "@/server/shipping/quote";

import { CheckoutShell, StepHead, loadStep, stepMetadata } from "../shared";
import styles from "../page.module.css";

import type { StepContext } from "../shared";
import type { MxAddress } from "@/domain/checkout";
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
  return stepMetadata(locale, "delivery");
}

/**
 * 03 DELIVERY — shipping is included; a faster service is optional.
 *
 * The customer is not asked to pick a carrier (owner, 2026-12-30). The included
 * service is selected already, so the step can be passed with one press. When a
 * carrier quotes something faster, it is offered for the difference.
 *
 * THE WAIT. A carrier quote can take ~10 s (the quote policy allows up to
 * ~20 s), so the step does not wait for it: the heading and the address the
 * quote is for render at once, and only the options stream in behind
 * `QuoteWait`. Everything that depends on the quote — its notices, the
 * options, the actions — lives in `DeliveryChoices`. The order summary does
 * not depend on it: a changed address already cleared the delivery choice.
 */
export default async function DeliveryStep({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const load = await loadStep(locale, "delivery");
  if (load.kind === "notice") return load.node;

  const { ctx } = load;
  const { dict, path } = ctx;
  const copy = dict.checkout.steps.delivery;
  const quoted = copy.options.quoted;

  /* `canEnter` has already proved the address is valid, so this cannot fail —
     but normalising through the validator keeps one definition of "valid". */
  const address =
    validateAddress(ctx.draft.address).length === 0 ? normaliseAddress(ctx.draft.address) : null;
  const quoting = shippingQuotesEnabled();
  const back = { href: path(routes.checkoutStep("shipping")), label: copy.back };

  return (
    <CheckoutShell ctx={ctx} step="delivery">
      <div className={styles.step}>
        <StepHead
          index={copy.index}
          title={copy.title}
          note={quoting ? quoted.note : copy.note}
          id="step-delivery"
        />

        {quoting && address ? (
          <ShipTo
            label={quoted.shipTo}
            recipient={address.recipient}
            address={formatAddress(address)}
            change={{ href: back.href, label: quoted.changeAddress }}
          />
        ) : null}

        <Suspense
          fallback={
            <>
              <QuoteWait title={quoted.loading.title} note={quoted.loading.note} />
              <StepActions submit={copy.submit} back={back} disabled />
            </>
          }
        >
          <DeliveryChoices ctx={ctx} address={address} quoting={quoting} />
        </Suspense>
      </div>
    </CheckoutShell>
  );
}

/** Everything on the step that waits for the quote. */
async function DeliveryChoices({
  ctx,
  address,
  quoting,
}: {
  ctx: StepContext;
  address: MxAddress | null;
  quoting: boolean;
}) {
  const { dict, tag, path } = ctx;
  const copy = dict.checkout.steps.delivery;
  const quoted = copy.options.quoted;

  /*
   * QUOTED SHIPPING (D1). With a shipping provider configured, the options
   * are the carrier rates for this address, fetched and kept on the server
   * (`quoteForDraft`). Without one, the address decides the included service.
   */
  const { draft, stored } = quoting
    ? await quoteForDraft(ctx.draft, async (d) => void (await saveDraft(d)))
    : { draft: ctx.draft, stored: null };
  const methods = !address
    ? []
    : quoting
      ? stored
        ? quotedMethods(stored, address)
        : []
      : methodsFor(address);
  const quoteError = quoting ? (stored?.error ?? null) : null;

  return (
    <>
      <form action={submitDelivery} className={styles.step} noValidate>
        <input type="hidden" name="locale" value={ctx.locale} />

        {draft.deliveryNotice === "unavailable" ? (
          <BlockNotice title={copy.title} body={quoted.unavailable} />
        ) : null}

        {quoteError ? (
          <BlockNotice
            title={copy.title}
            body={quoted.errors[quoteError]}
            action={
              quoteError === "invalid_address" || quoteError === "no_coverage"
                ? { href: path(routes.checkoutStep("shipping")), label: quoted.editAddress }
                : undefined
            }
          />
        ) : null}

        <DeliveryOptions
          methods={methods}
          selected={draft.delivery?.quote?.rateId ?? draft.delivery?.methodId ?? null}
          copy={copy.options}
          localeTag={tag}
        />

        <StepActions
          submit={copy.submit}
          back={{ href: path(routes.checkoutStep("shipping")), label: copy.back }}
        />
      </form>

      {/* Outside the step's form: asking again is its own action. */}
      {quoteError && quoteError !== "invalid_address" && quoteError !== "no_coverage" ? (
        <form action={refreshShippingQuote} className={styles.step}>
          <input type="hidden" name="locale" value={ctx.locale} />
          <StepActions submit={quoted.retry} />
        </form>
      ) : null}
    </>
  );
}
