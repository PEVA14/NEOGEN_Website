import { Fragment } from "react";

import { notFound } from "next/navigation";

import { SectionHeader } from "@/components/layout";
import { Container, Section } from "@/components/primitives";
import { Mono, Prose } from "@/components/typography";
import { routes } from "@/config/routes";
import { isPolicyApproved, policyText, publicPolicies, publicPolicyBySlug } from "@/content";
import { isLocale, locales, localeTags } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { alternates } from "@/lib/alternates";
import { socialMetadata } from "@/lib/meta";

import type { Metadata } from "next";

/**
 * A POLICY DOCUMENT.
 *
 * In Production, `publicPolicies()` returns only what is approved, dated and
 * has no missing facts, and every other policy URL is a 404. In development
 * and on Vercel Preview it also returns a text under review, which renders
 * here marked as a draft, with its missing facts in brackets and `noindex`.
 *
 * WHY A 404 RATHER THAN A "COMING SOON" PAGE. A customer who opens a Terms
 * link and finds a page has been told those are the terms, so a placeholder
 * on a legal URL is worse than the page not existing.
 */
/**
 * ONLY THE READABLE SLUGS EXIST — enforced at the ROUTING layer.
 *
 * `dynamicParams = false` means a segment not returned by
 * `generateStaticParams` is a 404 before this module runs at all. That is a
 * correctness fix, not a tightening: with dynamic params allowed, the route
 * rendered on demand, hit `notFound()`, and Next cached that render as an
 * ISR page — which it then served with a **200 OK** carrying not-found
 * content. A soft 404 on a legal URL is the worst of both worlds: crawlers
 * index it, and monitoring never sees the error.
 *
 * It is also the honest declaration for this route. The set of valid policies
 * is fully known at build time — it is whatever has cleared review — so there
 * is nothing for an on-demand render to discover.
 */
export const dynamicParams = false;

export async function generateStaticParams() {
  return locales.flatMap((locale) =>
    publicPolicies().map((policy) => ({ locale, policy: policy.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; policy: string }>;
}): Promise<Metadata> {
  const { locale, policy: slug } = await params;
  if (!isLocale(locale)) return {};
  const policy = publicPolicyBySlug(slug);
  if (!policy) return {};

  const dict = await getDictionary(locale);
  const title = dict.policies.titles[policy.id];
  const description = dict.policies.description.replace("{title}", title);

  return {
    title,
    description,
    ...socialMetadata({ locale, path: routes.policy(policy.slug), title, description }),
    alternates: alternates(locale, routes.policy(policy.slug)),
    ...(isPolicyApproved(policy) ? {} : { robots: { index: false, follow: false } }),
  };
}

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ locale: string; policy: string }>;
}) {
  const { locale, policy: slug } = await params;
  if (!isLocale(locale)) notFound();

  /* The gate. An unapproved policy is indistinguishable from a policy that
     does not exist, which is the correct answer to both. */
  const policy = publicPolicyBySlug(slug);
  if (!policy || !policy.body) notFound();

  const dict = await getDictionary(locale);
  const copy = dict.policies;
  const facts: Readonly<Record<string, string>> = copy.draft.facts;
  const sections = policyText(policy, locale, (key) =>
    copy.draft.blank.replace("{fact}", facts[key] ?? key),
  );
  const approved = policy.approvedOn
    ? new Intl.DateTimeFormat(localeTags[locale], {
        dateStyle: "long",
        // A bare date is read as UTC; west of it, it would print the day before.
        timeZone: "UTC",
      }).format(new Date(policy.approvedOn))
    : null;

  return (
    <Section mode="quiet" aria-labelledby="policy-title">
      <Container width="prose">
        <SectionHeader
          index={copy.index}
          label={`${copy.label} // ${copy.qualifier}`}
          title={copy.titles[policy.id]}
          id="policy-title"
          as="h1"
        />

        {/* The approval date is part of the document, not metadata: a policy
            without one cannot be cited. */}
        {approved ? (
          <Mono size="2xs" className="block text-(--ink-muted)">
            {copy.approvedLabel} — {approved}
          </Mono>
        ) : null}

        {!isPolicyApproved(policy) ? (
          <aside
            aria-label={copy.draft.label}
            className="mb-(--space-lg) border-l-2 border-(--border-strong) pl-(--space-sm) text-(length:--text-sm) text-(--ink-secondary)"
          >
            <strong className="text-(--ink-primary)">{copy.draft.label}.</strong> {copy.draft.note}
          </aside>
        ) : null}

        <Prose>
          {sections.map((section, index) => (
            <Fragment key={section.heading}>
              <h2 id={`s${index + 1}`}>
                {index + 1}. {section.heading}
              </h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </Fragment>
          ))}
        </Prose>
      </Container>
    </Section>
  );
}
