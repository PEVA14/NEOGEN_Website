import type { Money } from "@/data/commerce/types";
import type { Locale } from "@/i18n/config";
import type { PaymentState } from "@/domain/order/types";

/**
 * NOTIFICATIONS — what NEOGEN tells people when an order happens.
 *
 * PROVIDER-INDEPENDENT, the same way payments are. No Resend, SendGrid, Gmail
 * or SES name appears outside `./adapters`, and the order domain never imports
 * this module at all: the server action that places an order hands the order
 * to `server/notifications`, which builds messages and passes them to whatever
 * channel is registered.
 *
 * A MESSAGE IS STRUCTURED FACTS, NOT PROSE. Subject lines and bodies are copy,
 * copy is localized, and customer email copy is exactly the kind of text that
 * starts making promises — delivery dates, next steps — nobody approved. So the
 * domain produces the facts an email may state, and rendering those facts into
 * words is the adapter's job, reviewed when an adapter exists.
 */
export type NotificationKind =
  /** Payment confirmed — the order is real. Sent once, on the first `paid`. */
  | "order.placed.customer"
  | "order.placed.internal"
  /** A carrier has the parcel. Tracking included when it is known. */
  | "order.shipped.customer"
  /** Tracking arrived after the parcel shipped. */
  | "order.tracking.customer"
  | "order.delivered.customer"
  /** D1: the carrier could not deliver, or holds the parcel at a branch. Once per shipment. */
  | "order.delivery_issue.customer"
  /** Cancelled after the customer paid. An unpaid, abandoned order sends nothing. */
  | "order.cancelled.customer"
  /** The provider confirmed the money went back — never on a request alone. */
  | "order.refunded.customer"
  /** A chargeback: operations must act. Never sent to the customer. */
  | "order.disputed.internal";

export const NOTIFICATION_KINDS: readonly NotificationKind[] = [
  "order.placed.customer",
  "order.placed.internal",
  "order.shipped.customer",
  "order.tracking.customer",
  "order.delivered.customer",
  "order.delivery_issue.customer",
  "order.cancelled.customer",
  "order.refunded.customer",
  "order.disputed.internal",
];

/**
 * WHAT IS DELIBERATELY NOT A MESSAGE: "preparing", "ready to ship", a failed
 * payment (the customer is on the page when it fails), a refund merely
 * requested (money has not moved), and every internal hold or lot change.
 * A customer hears about their order when something happened to it that they
 * would want to know, not every time an operator clicks.
 */

/** The shipment a shipping message is about. Only what the customer needs. */
export interface ShipmentFacts {
  id: string;
  carrier: string | null;
  service: string | null;
  trackingNumber: string | null;
  trackingUrl: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
}

export type OrderPlacedFacts = OrderFacts;

export interface OrderFacts {
  orderId: string;
  placedAt: string;
  /** Stated plainly in both messages. With no processor this is `created`. */
  paymentState: PaymentState;
  lines: readonly {
    name: string;
    presentation: string;
    quantity: number;
    lineTotal: Money;
    /** Sold without stock. The whole order waits for it. */
    madeToOrder?: true;
  }[];
  /** What goes in the box for free. Absent on messages queued before 2026-12-30. */
  gifts?: readonly { name: string; presentation: string; quantity: number }[];
  subtotal: Money;
  shipping: Money;
  total: Money;
  deliveryMethod: string;
  /** Null when the provider gave no estimate — the email then states none. */
  estimateDays: number | null;
  /** Shipping messages only. */
  shipment?: ShipmentFacts;
  /** Refund messages only: the amount the provider confirmed. */
  refunded?: Money;
}

/**
 * Who a message is for.
 *
 * The internal recipient carries NO address. Where NEOGEN's operations inbox
 * is — or whether it is an inbox at all rather than a chat channel — is an
 * operational setting, never the public support mailbox, and the channel
 * resolves it from configuration when one is registered.
 */
export type NotificationRecipient =
  { role: "customer"; email: string; name: string } | { role: "internal" };

export interface NotificationMessage {
  /** Idempotency key: one message per (order, kind), ever. */
  id: string;
  kind: NotificationKind;
  orderId: string;
  locale: Locale;
  recipient: NotificationRecipient;
  createdAt: string;
  facts: OrderFacts;
  /**
   * Internal messages only: where it ships and how to reach the customer.
   * Kept off the customer message, which does not need to repeat their own
   * address back to an inbox that may be read on a shared screen.
   */
  fulfilment?: {
    contact: { name: string; email: string; phone: string };
    address: string;
    notes: string | null;
  };
}

export type SendResult =
  | { ok: true; providerMessageId: string }
  | {
      ok: false;
      error: { code: "unconfigured" | "rejected" | "provider_error"; retryable: boolean };
    };

/** THE CHANNEL CONTRACT. One adapter per provider, under `./adapters`. */
export interface NotificationChannel {
  readonly id: string;
  isConfigured(): boolean;
  /**
   * `attempt` is how many sends the outbox has already recorded for this
   * message. With the message id it makes the provider's idempotency key:
   * a send that reached the provider but was never recorded (a crash) is
   * repeated under the same key and deduplicated there; a recorded failure
   * is retried under a new one.
   */
  send(message: NotificationMessage, meta?: { attempt: number }): Promise<SendResult>;
}

/** Recorded failures after which a message is no longer retried on its own. */
export const MAX_SEND_ATTEMPTS = 8;

export type OutboxStatus = "pending" | "sent" | "failed";

export interface OutboxEntry {
  message: NotificationMessage;
  status: OutboxStatus;
  attempts: number;
  lastError: string | null;
  providerMessageId: string | null;
  updatedAt: string;
}

/**
 * THE OUTBOX — why a message is recorded BEFORE it is sent.
 *
 * Sending is a network call that fails. If the order is saved and the send
 * throws, the only record that a customer was owed an email is the one written
 * first. `enqueue` is idempotent on message id, so a retried order placement
 * cannot queue the same email twice.
 */
export interface NotificationOutbox {
  enqueue(message: NotificationMessage): Promise<{ created: boolean; entry: OutboxEntry }>;
  get(id: string): Promise<OutboxEntry | null>;
  markSent(id: string, providerMessageId: string, at: string): Promise<void>;
  markFailed(id: string, error: string, at: string): Promise<void>;
  /**
   * Rewrite a message that has NOT gone out, and make it due again: its order
   * was corrected, and what waits still names the old email or address. A sent
   * message is never touched.
   */
  replaceUnsent(message: NotificationMessage): Promise<void>;
  pending(): Promise<readonly OutboxEntry[]>;
  /** Every entry for one order, oldest first — the console's message history. */
  forOrder(orderId: string): Promise<readonly OutboxEntry[]>;
  /** The most recent entries, any status — the console's outbox view. */
  recent(limit: number): Promise<readonly OutboxEntry[]>;
}
