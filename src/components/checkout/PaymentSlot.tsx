import { formatPrice } from "@/data/commerce/format";

import styles from "./PaymentSlot.module.css";

import type { Money } from "@/data/commerce";
import type { PaymentErrorCode } from "@/payments";
import type { ReactNode } from "react";
import { siteConfig } from "@/config/site";

/**
 * THE PAYMENT STEP — every state a processor can put us in, and one of them live.
 *
 * WHY ALL SEVEN ARE BUILT NOW. The brief asked for them, and the reason is
 * sound: these branches are not speculative UI. They are the complete set of
 * things `PaymentAction` can be, plus the three outcomes a payment can have,
 * and each needs different copy, a different affordance and a different
 * promise. Discovering that after a processor is live means designing a
 * failure screen while payments are failing.
 *
 * THE SHAPES, NOT THE PROCESSORS. `embedded`, `redirect` and `instructions`
 * are the three ways a payment can be completed anywhere; nothing below knows
 * whether it is talking to Mercado Pago, Clip or a bank transfer reference.
 * Adding a provider therefore adds no state and no branch here.
 *
 * NO CARD INPUT IS EVER AUTHORED HERE. The `embedded` branch is a frame
 * whose contents are the provider's own client island (for Mercado Pago, the
 * Card Payment Brick in `MercadoPagoCardForm`), passed in as children. A card
 * number never passes through markup this project writes.
 *
 * THE INACTIVE STATE IS DESIGNED, not disabled. `no_provider` gets a real
 * explanation and a real next action — the phone number that is
 * NEOGEN's live channel — because "intentional" and "broken" look identical
 * when the answer is a greyed box.
 */
export type PaymentView =
  /** No adapter configured. */
  | { kind: "no_provider" }
  /** The processor's hosted fields mount into our page (as children). */
  | { kind: "embedded" }
  /** We hand the customer to the processor and they come back. */
  | { kind: "redirect"; url: string }
  /** SPEI or similar: a reference the customer takes to their bank. */
  | { kind: "instructions"; reference: string; expiresAt: string; amount: Money }
  | { kind: "processing" }
  | { kind: "failed"; code: PaymentErrorCode }
  | { kind: "approved" };

export interface PaymentStateCopy {
  title: string;
  body: string;
  /** Label for the affordance, where the state has one. */
  action?: string;
}

export interface PaymentSlotCopy {
  states: {
    no_provider: PaymentStateCopy & { contactLabel: string };
    embedded: PaymentStateCopy & { mountLabel: string };
    redirect: PaymentStateCopy;
    instructions: PaymentStateCopy & {
      referenceLabel: string;
      amountLabel: string;
      expiresLabel: string;
    };
    processing: PaymentStateCopy;
    failed: PaymentStateCopy & { reasons: Record<PaymentErrorCode, string> };
    approved: PaymentStateCopy;
  };
}

export function PaymentSlot({
  view,
  copy,
  localeTag,
  contact,
  children,
}: {
  view: PaymentView;
  /** The provider's client island, for the `embedded` state. */
  children?: ReactNode;
  copy: PaymentSlotCopy;
  localeTag: string;
  /** NEOGEN's only live channel, for the states where there is nothing to click. */
  contact: { href: string; display: string };
}) {
  const state = copy.states[view.kind];

  return (
    <div className={styles.slot} data-state={view.kind}>
      <h3 className={styles.title}>{state.title}</h3>
      <p className={styles.body}>{state.body}</p>

      {view.kind === "no_provider" ? (
        <p className={styles.contact}>
          {copy.states.no_provider.contactLabel} <a href={contact.href}>{contact.display}</a>
        </p>
      ) : null}

      {view.kind === "embedded" ? (
        <div className={styles.mount} aria-label={copy.states.embedded.mountLabel} role="group">
          {children}
        </div>
      ) : null}

      {view.kind === "redirect" ? (
        <a href={view.url} className={styles.action} rel="noopener">
          {copy.states.redirect.action}
        </a>
      ) : null}

      {view.kind === "instructions" ? (
        <dl className={styles.reference}>
          <div>
            <dt>{copy.states.instructions.referenceLabel}</dt>
            {/* Selectable and monospaced: this is a number someone retypes
                into a banking app, so digit shapes must not be ambiguous. */}
            <dd className={styles.number}>{view.reference}</dd>
          </div>
          <div>
            <dt>{copy.states.instructions.amountLabel}</dt>
            <dd>{formatPrice(view.amount, localeTag)}</dd>
          </div>
          <div>
            <dt>{copy.states.instructions.expiresLabel}</dt>
            <dd>
              {new Intl.DateTimeFormat(localeTag, {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: siteConfig.market.timeZone,
              }).format(new Date(view.expiresAt))}
            </dd>
          </div>
        </dl>
      ) : null}

      {view.kind === "failed" ? (
        <p className={styles.reason}>{copy.states.failed.reasons[view.code]}</p>
      ) : null}
    </div>
  );
}
