import Link from "next/link";

import {
  Acknowledgements,
  BlockNotice,
  ColoniaField,
  DeliveryChoice,
  ErrorSummary,
  Field,
  PostalFill,
  SelectField,
  StepForm,
  SubmitButton,
  TextareaField,
  errorsFor,
  type DetailsPart,
} from "@/components/checkout";
import { acknowledgementItems } from "@/components/checkout/acknowledgementItems";
import { fillWeeks } from "@/components/checkout/days";
import { routes } from "@/config/routes";
import { fillFacts } from "@/content/legal/facts";
import { PRIVACY_SHORT } from "@/content/legal/privacy";
import { publicPolicies } from "@/content/policies";
import { acknowledgementsAt } from "@/domain/acknowledgements";
import {
  MX_STATES,
  deliveryAnswer,
  methodsFor,
  normaliseAddress,
  validateDetails,
  type CheckoutDraft,
  type DeliveryAnswer,
} from "@/domain/checkout";
import { destinationOf } from "@/domain/checkout/validate";
import { hasMadeToOrder } from "@/domain/fulfilment";
import { submitDetails } from "@/server/checkout/actions";
import { readyQuote, shippingQuotesEnabled } from "@/server/shipping/quote";

import {
  CheckoutShell,
  DETAILS_ANCHORS,
  entriesFor,
  loadStep,
  messagesFor,
  stepMetadata,
} from "../shared";
import styles from "../page.module.css";

import type { Metadata } from "next";
import type { ReactNode } from "react";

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
  return stepMetadata(locale, "details");
}

/**
 * TUS DATOS — who you are, where it goes and how, in one form (owner,
 * 2027-01-02). Three screens asked this before, and each was a wait and a
 * chance to leave.
 *
 * GUEST CHECKOUT IS THE ONLY CHECKOUT. There is no account system, and a
 * sign-up wall in front of a first purchase is the most reliable way to lose it.
 *
 * WHAT IS ASKED, AND WHAT IS NOT. Phone is required because delivery in Mexico
 * routinely depends on a courier being able to call. One name field: Mexican
 * names commonly carry two surnames, and a first/last pair mangles them. Who
 * receives it is asked only if it is somebody else. Invoicing is not asked at
 * all: NEOGEN does not issue CFDI yet (`docs/INVOICING_READINESS.md`).
 *
 * A MEXICAN ADDRESS, in the shape Mexican addresses take: the exterior number is
 * its own field, as on every label, and without a colonia a parcel routinely
 * does not arrive. It asks where it goes first, then the door. Those four facts
 * are all a carrier needs, so the delivery is looked up while the rest is
 * written (`DeliveryChoice`). The postal code proposes the state and municipality
 * (`PostalFill`) and the colonias to choose from (`ColoniaField`).
 *
 * A form that comes back with an error comes back whole: whatever was written is
 * in the draft, right or wrong, and errors are DERIVED from it on every render.
 */
export default async function DetailsStep({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const load = await loadStep(locale, "details");
  if (load.kind === "notice") return load.node;

  const { ctx } = load;
  const { dict, draft } = ctx;
  const { contact, address } = draft;
  const copy = dict.checkout.steps;
  const { optional, errors: messages } = dict.checkout;
  const waits = hasMadeToOrder(draft.snapshot.lines);
  /* The credit the list's licence asks for, around its two links. */
  const [before, between, after] = copy.shipping.source.split(/\{\w+\}/);

  const errors = messagesFor(
    errorsFor(validateDetails({ ...contact, ...address }), draft.attempted.details === true),
    messages,
  );
  const labels: Record<string, string> = { ...copy.contact, ...copy.shipping };

  /*
   * THE PRIVACY NOTICE, where the data is asked for, and the promotions box.
   * Both only where the notice itself can be read (`content/policies`).
   */
  const privacy = publicPolicies().find((policy) => policy.id === "privacy");
  const facts: Readonly<Record<string, string>> = dict.policies.draft.facts;
  const declarations = copy.review.acknowledgements;
  const readPrivacy = declarations.read.replace("{title}", dict.policies.titles.privacy);
  /* The notice is linked in the line above the box, so the box does not repeat it. */
  const marketing = acknowledgementItems(acknowledgementsAt("details"), dict, ctx.locale).map(
    (item) => ({ ...item, policy: null }),
  );

  const part = (id: DetailsPart, note: string, children: ReactNode) => (
    <section
      id={DETAILS_ANCHORS[id]}
      aria-labelledby={`part-${id}`}
      className={styles.part}
      tabIndex={-1}
    >
      <h3 id={`part-${id}`}>{dict.checkout.progress.parts[id]}</h3>
      <p className={styles.partNote}>{note}</p>
      {children}
    </section>
  );

  return (
    <CheckoutShell ctx={ctx} step="details">
      <StepForm action={submitDetails} messages={messages} className={styles.step}>
        {/* The action has no route params, so the locale travels with the
            submission — see `localeOf` in the actions module. */}
        <input type="hidden" name="locale" value={ctx.locale} />

        <ErrorSummary title={messages.title} entries={entriesFor(errors, labels)} />

        {part(
          "contact",
          copy.contact.note,
          <div className={styles.fields}>
            <Field
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              maxLength={254}
              copy={{ label: copy.contact.email, hint: copy.contact.emailHint }}
              error={errors.email}
              defaultValue={contact.email}
              required
            />
            <Field
              name="name"
              autoComplete="name"
              autoCapitalize="words"
              maxLength={120}
              copy={{ label: copy.contact.name }}
              error={errors.name}
              defaultValue={contact.name}
              required
            />
            <Field
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={40}
              copy={{ label: copy.contact.phone, hint: copy.contact.phoneHint }}
              error={errors.phone}
              defaultValue={contact.phone}
              required
            />
          </div>,
        )}

        {part(
          "shipping",
          copy.shipping.note,
          <div className={styles.fields}>
            <Field
              name="postalCode"
              inputMode="numeric"
              autoComplete="shipping postal-code"
              maxLength={10}
              copy={{ label: copy.shipping.postalCode }}
              error={errors.postalCode}
              defaultValue={address.postalCode}
              required
              span="third"
            />
            <SelectField
              name="state"
              autoComplete="shipping address-level1"
              copy={{ label: copy.shipping.state }}
              error={errors.state}
              defaultValue={address.state}
              required
              span="twoThirds"
              placeholder={copy.shipping.statePlaceholder}
              options={MX_STATES.map((state) => ({ value: state.code, label: state.name }))}
            />
            <PostalFill copy={copy.shipping} />
            <Field
              name="city"
              autoComplete="shipping address-level2"
              maxLength={120}
              copy={{ label: copy.shipping.city }}
              error={errors.city}
              defaultValue={address.city}
              required
              span="half"
            />
            <ColoniaField
              copy={{
                label: copy.shipping.colonia,
                choose: copy.shipping.coloniaChoose,
                other: copy.shipping.coloniaOther,
                back: copy.shipping.coloniaBack,
              }}
              error={errors.colonia}
              defaultValue={address.colonia}
            />
            <Field
              name="street"
              autoComplete="shipping address-line1"
              maxLength={160}
              copy={{ label: copy.shipping.street }}
              error={errors.street}
              defaultValue={address.street}
              required
            />
            <Field
              name="numeroExterior"
              maxLength={20}
              copy={{ label: copy.shipping.numeroExterior }}
              error={errors.numeroExterior}
              defaultValue={address.numeroExterior}
              required
              span="third"
            />
            <Field
              name="numeroInterior"
              maxLength={20}
              copy={{ label: copy.shipping.numeroInterior, optional }}
              error={errors.numeroInterior}
              defaultValue={address.numeroInterior ?? ""}
              span="third"
            />
            <Field
              name="recipient"
              autoComplete="off"
              autoCapitalize="words"
              maxLength={120}
              copy={{
                label: copy.shipping.recipient,
                hint: copy.shipping.recipientHint,
                optional,
              }}
              error={errors.recipient}
              defaultValue={address.recipient === contact.name ? "" : address.recipient}
            />
            <TextareaField
              name="notes"
              maxLength={400}
              copy={{ label: copy.shipping.notes, hint: copy.shipping.notesHint, optional }}
              error={errors.notes}
              defaultValue={address.notes ?? ""}
            />
            <p className={styles.source}>
              {before}
              <a href="https://www.geonames.org" target="_blank" rel="noopener noreferrer">
                GeoNames
              </a>
              {between}
              <a
                href="https://creativecommons.org/licenses/by/4.0/"
                target="_blank"
                rel="noopener noreferrer"
              >
                CC BY 4.0
              </a>
              {after}
            </p>
          </div>,
        )}

        {part(
          "delivery",
          copy.delivery.note,
          <div className={styles.delivery}>
            {waits ? (
              <BlockNotice
                title={fillWeeks(copy.delivery.options.madeToOrder.title)}
                body={copy.delivery.options.madeToOrder.body}
                quiet
              />
            ) : null}
            <DeliveryChoice
              initial={await knownDelivery(draft, waits)}
              selected={draft.delivery?.quote?.rateId ?? draft.delivery?.methodId ?? null}
              copy={copy.delivery}
              localeTag={ctx.tag}
              madeToOrder={waits}
            />
          </div>,
        )}

        {privacy ? (
          <p className={styles.privacy}>
            {fillFacts(PRIVACY_SHORT[ctx.locale], ctx.locale, (key) =>
              dict.policies.draft.blank.replace("{fact}", facts[key] ?? key),
            )}{" "}
            <Link
              href={ctx.path(routes.policy(privacy.slug))}
              target="_blank"
              rel="noopener"
              aria-label={`${readPrivacy} ${declarations.newTab}`}
            >
              {readPrivacy}
            </Link>
          </p>
        ) : null}

        <Acknowledgements
          items={marketing}
          copy={declarations}
          ticked={draft.acknowledged.some((a) => marketing.some((m) => m.id === a.id))}
        />

        <SubmitButton busy={dict.checkout.saving}>{copy.delivery.submit}</SubmitButton>
      </StepForm>
    </CheckoutShell>
  );
}

/** What can be said of the written address without asking anyone. */
async function knownDelivery(draft: CheckoutDraft, waits: boolean): Promise<DeliveryAnswer | null> {
  const destination = destinationOf(draft.address);
  if (!destination) return null;
  const address = normaliseAddress(destination);
  if (!shippingQuotesEnabled()) return { methods: methodsFor(address), error: null };
  const stored = await readyQuote(draft, address);
  return stored && deliveryAnswer(stored, address, waits);
}
