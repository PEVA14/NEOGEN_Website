import Link from "next/link";

import {
  Acknowledgements,
  ErrorSummary,
  Field,
  StepForm,
  SubmitButton,
  errorsFor,
} from "@/components/checkout";
import { acknowledgementItems } from "@/components/checkout/acknowledgementItems";
import { routes } from "@/config/routes";
import { fillFacts } from "@/content/legal/facts";
import { PRIVACY_SHORT } from "@/content/legal/privacy";
import { publicPolicies } from "@/content/policies";
import { acknowledgementsAt } from "@/domain/acknowledgements";
import { validateContact } from "@/domain/checkout";
import { submitContact } from "@/server/checkout/actions";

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
  return stepMetadata(locale, "contact");
}

/**
 * CONTACT — three fields, and no account.
 *
 * GUEST CHECKOUT IS THE ONLY CHECKOUT, deliberately. There is no account
 * system, and adding a sign-up wall in front of a first purchase is the most
 * reliable way to lose it. Nothing here depends on identity: the order is
 * addressed by a cookie, and if accounts ever arrive they attach to an order
 * that already exists rather than gating one.
 *
 * WHY THREE FIELDS AND NOT TWO. Phone is required, not optional, because
 * delivery in Mexico routinely depends on a courier being able to call — an
 * unreachable number is a failed delivery rather than a cosmetic gap. Email
 * is required because it is where the record goes. Nothing else is asked.
 *
 * ONE NAME FIELD. Mexican names commonly carry two surnames, and a fixed
 * first/last pair mangles them.
 */
export default async function ContactStep({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const load = await loadStep(locale, "contact");
  if (load.kind === "notice") return load.node;

  const { ctx } = load;
  const { dict, draft } = ctx;
  const copy = dict.checkout.steps.contact;

  /*
   * Errors are DERIVED from the stored values on every render, and shown only
   * once the step has been submitted. Nothing stale is possible: there is no
   * error list in the draft to outlive the value it described.
   */
  const issues = validateContact(draft.contact);
  const errors = messagesFor(
    errorsFor(issues, draft.attempted.contact === true),
    dict.checkout.errors,
  );

  const labels: Record<string, string> = {
    email: copy.email,
    name: copy.name,
    phone: copy.phone,
  };

  /*
   * THE PRIVACY NOTICE, where the data is asked for, and the promotions box.
   * Both only where the notice itself can be read (`content/policies`).
   */
  const privacy = publicPolicies().find((policy) => policy.id === "privacy");
  const facts: Readonly<Record<string, string>> = dict.policies.draft.facts;
  const declarations = dict.checkout.steps.review.acknowledgements;
  const readPrivacy = declarations.read.replace("{title}", dict.policies.titles.privacy);
  /* The notice is linked in the line above the box, so the box does not repeat it. */
  const marketing = acknowledgementItems(acknowledgementsAt("contact"), dict, ctx.locale).map(
    (item) => ({ ...item, policy: null }),
  );

  return (
    <CheckoutShell ctx={ctx} step="contact">
      <p className={styles.note}>{copy.note}</p>
      <StepForm
        action={submitContact}
        step="contact"
        messages={dict.checkout.errors}
        className={styles.step}
      >
        {/* The action has no route params, so the locale travels with the
            submission — see `localeOf` in the actions module. */}
        <input type="hidden" name="locale" value={ctx.locale} />

        <ErrorSummary title={dict.checkout.errors.title} entries={entriesFor(errors, labels)} />

        <div className={styles.fields}>
          <Field
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            maxLength={254}
            copy={{ label: copy.email, hint: copy.emailHint }}
            error={errors.email}
            defaultValue={draft.contact.email}
            required
          />
          <Field
            name="name"
            autoComplete="name"
            autoCapitalize="words"
            maxLength={120}
            copy={{ label: copy.name }}
            error={errors.name}
            defaultValue={draft.contact.name}
            required
          />
          <Field
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={40}
            copy={{ label: copy.phone, hint: copy.phoneHint }}
            error={errors.phone}
            defaultValue={draft.contact.phone}
            required
          />
        </div>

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

        <SubmitButton busy={dict.checkout.saving}>{copy.submit}</SubmitButton>
      </StepForm>
    </CheckoutShell>
  );
}
