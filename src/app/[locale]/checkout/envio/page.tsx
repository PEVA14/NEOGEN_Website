import {
  EarlyQuote,
  ErrorSummary,
  Field,
  SelectField,
  StepForm,
  SubmitButton,
  TextareaField,
  errorsFor,
} from "@/components/checkout";
import { MX_STATES, validateAddress } from "@/domain/checkout";
import { submitShipping } from "@/server/checkout/actions";
import { shippingQuotesEnabled } from "@/server/shipping/quote";

import { CheckoutShell, entriesFor, loadStep, messagesFor, stepMetadata } from "../shared";
import styles from "../page.module.css";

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
  return stepMetadata(locale, "shipping");
}

/**
 * ADDRESS — a Mexican address, in the shape Mexican addresses take.
 *
 * WHY THIS IS NOT A GENERIC ADDRESS FORM. `numero exterior` is a separate
 * field because it is separate on every Mexican label, form and courier
 * manifest. `colonia` has no equivalent in the anglophone "address line 2"
 * model, and a package addressed without one routinely does not arrive. Both
 * are required; the interior number is not, because plenty of addresses have
 * none.
 *
 * THE STATE IS A CLOSED LIST, not a text field. It is the coarsest routing
 * fact on the address and it also decides the delivery route, so "Jal",
 * "Jalisco" and "JALISCO" arriving as three values would make every
 * downstream question harder than it needs to be.
 *
 * NO POSTAL-CODE LOOKUP. Filling colonia, municipio and
 * state from the CP via SEPOMEX is the right thing to do — later, against a
 * verified source. Guessing them from an unverified one would put a wrong
 * address on a package with more confidence than a typed one.
 *
 * COUNTRY IS A STATEMENT ("Entregamos en todo México") rather than a disabled
 * select. There is one destination; offering a control that cannot change
 * anything is worse than saying so in a sentence.
 *
 * WHO RECEIVES IT starts as who is buying, which is nearly always right and is
 * there to be changed. Only before the first answer: once the step has been
 * sent, what the customer left is what they see.
 */
export default async function ShippingStep({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const load = await loadStep(locale, "shipping");
  if (load.kind === "notice") return load.node;

  const { ctx } = load;
  const { dict, draft } = ctx;
  const copy = dict.checkout.steps.shipping;

  const issues = validateAddress(draft.address);
  const errors = messagesFor(
    errorsFor(issues, draft.attempted.shipping === true),
    dict.checkout.errors,
  );

  const labels: Record<string, string> = {
    recipient: copy.recipient,
    street: copy.street,
    numeroExterior: copy.numeroExterior,
    numeroInterior: copy.numeroInterior,
    colonia: copy.colonia,
    postalCode: copy.postalCode,
    city: copy.city,
    state: copy.state,
    notes: copy.notes,
    country: copy.country,
  };

  const { address } = draft;
  const attempted = draft.attempted.shipping === true;
  const optional = dict.checkout.optional;

  return (
    <CheckoutShell ctx={ctx} step="shipping">
      <p className={styles.note}>{copy.note}</p>
      <StepForm
        action={submitShipping}
        step="shipping"
        messages={dict.checkout.errors}
        className={styles.step}
      >
        <input type="hidden" name="locale" value={ctx.locale} />
        {shippingQuotesEnabled() ? <EarlyQuote /> : null}

        <ErrorSummary title={dict.checkout.errors.title} entries={entriesFor(errors, labels)} />

        <div className={styles.fields}>
          <Field
            name="recipient"
            autoComplete="shipping name"
            autoCapitalize="words"
            maxLength={120}
            copy={{ label: copy.recipient, hint: copy.recipientHint }}
            error={errors.recipient}
            defaultValue={address.recipient || (attempted ? "" : draft.contact.name)}
            required
          />

          {/* Where it goes first, then the door. Those four facts are all a
              carrier needs to quote, so the quote runs while the rest is
              written (`EarlyQuote`) and the next step opens with it ready. */}
          <Field
            name="postalCode"
            inputMode="numeric"
            autoComplete="shipping postal-code"
            maxLength={10}
            copy={{ label: copy.postalCode }}
            error={errors.postalCode}
            defaultValue={address.postalCode}
            required
            span="third"
          />
          <SelectField
            name="state"
            autoComplete="shipping address-level1"
            copy={{ label: copy.state }}
            error={errors.state}
            defaultValue={address.state}
            required
            span="twoThirds"
            placeholder={copy.statePlaceholder}
            options={MX_STATES.map((state) => ({ value: state.code, label: state.name }))}
          />
          <Field
            name="city"
            autoComplete="shipping address-level2"
            maxLength={120}
            copy={{ label: copy.city }}
            error={errors.city}
            defaultValue={address.city}
            required
            span="half"
          />
          <Field
            name="colonia"
            autoComplete="shipping address-level3"
            maxLength={120}
            copy={{ label: copy.colonia }}
            error={errors.colonia}
            defaultValue={address.colonia}
            required
            span="half"
          />
          <Field
            name="street"
            autoComplete="shipping address-line1"
            maxLength={160}
            copy={{ label: copy.street }}
            error={errors.street}
            defaultValue={address.street}
            required
          />
          <Field
            name="numeroExterior"
            maxLength={20}
            copy={{ label: copy.numeroExterior }}
            error={errors.numeroExterior}
            defaultValue={address.numeroExterior}
            required
            span="third"
          />
          <Field
            name="numeroInterior"
            maxLength={20}
            copy={{ label: copy.numeroInterior, optional }}
            error={errors.numeroInterior}
            defaultValue={address.numeroInterior ?? ""}
            span="third"
          />

          <TextareaField
            name="notes"
            maxLength={400}
            copy={{ label: copy.notes, hint: copy.notesHint, optional }}
            error={errors.notes}
            defaultValue={address.notes ?? ""}
          />
        </div>

        <SubmitButton busy={dict.checkout.saving}>{copy.submit}</SubmitButton>
      </StepForm>
    </CheckoutShell>
  );
}
