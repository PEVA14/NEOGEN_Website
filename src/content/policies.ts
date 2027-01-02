import { fillFacts, missingFactsIn } from "@/content/legal/facts";
import { PRIVACY } from "@/content/legal/privacy";
import { RETURNS } from "@/content/legal/returns";
import { SHIPPING } from "@/content/legal/shipping";
import { TERMS } from "@/content/legal/terms";

import type { Locale } from "@/i18n/config";

/**
 * POLICIES — which legal documents exist, and which may be published.
 *
 * The Terms, the privacy notice, and the shipping and returns policies are
 * written (`content/legal`) and wait on the owner and counsel. This module
 * holds the SLOTS and a review status, and Production serves only what is
 * `approved`.
 *
 * WHY A STATUS FIELD RATHER THAN "IS IT WRITTEN YET".
 * --------------------------------------------------
 * Because written is not the bar. A policy passes through the owner and then
 * counsel, and text that exists but has not cleared both is more dangerous
 * than no text at all — it is a published promise nobody has agreed to. The
 * status is therefore the gate on PUBLICATION, not a progress note: only
 * `approved` reaches a customer.
 *
 * AND WHERE A DRAFT CAN BE READ. A text under review (`owner-review`,
 * `counsel-review`) also renders in `next dev` and on Vercel Preview, marked
 * as a draft, so the owner reviews the real page and the real checkboxes
 * rather than a file. Never on Production: see `draftsVisible`.
 *
 * Every other route below 404s. An empty policy page is worse than a missing
 * one, because a customer who finds a Terms page with nothing on it has been
 * told the terms are nothing.
 */
export type PolicyStatus = "draft" | "owner-review" | "counsel-review" | "approved";

export type PolicyId =
  "terms" | "privacy" | "shipping" | "returns" | "quality" | "research-use" | "medical-disclaimer";

export interface PolicySection {
  heading: string;
  /** May carry `{fact}` tokens — see `content/legal/facts`. */
  paragraphs: readonly string[];
}

export type PolicyBody = Record<Locale, readonly PolicySection[]>;

export interface Policy {
  id: PolicyId;
  /** URL segment under /politicas. Spanish, matching every other route. */
  slug: string;
  status: PolicyStatus;
  /**
   * ISO date the CURRENT text was approved. Null while unapproved.
   *
   * This is the date a customer is shown and the date an acceptance is
   * recorded against, so it is never a "last edited" convenience value.
   */
  approvedOn: string | null;
  /** The text, per locale. Null until written; a new text starts unapproved. */
  body: PolicyBody | null;
}

const POLICIES: readonly Policy[] = [
  /*
   * APPROVED (owner, 2027-01-01): counsel approved the four texts as written,
   * with refunds only before dispatch.
   *
   * CHANGING A WORD means a new approval: its date here and, for `terms` and
   * `privacy`, the next version of the declaration that points at it in
   * `domain/acknowledgements`.
   */
  { id: "terms", slug: "terminos", status: "approved", approvedOn: "2027-01-01", body: TERMS },
  {
    id: "privacy",
    slug: "privacidad",
    status: "approved",
    approvedOn: "2027-01-01",
    body: PRIVACY,
  },
  { id: "shipping", slug: "envios", status: "approved", approvedOn: "2027-01-01", body: SHIPPING },
  {
    id: "returns",
    slug: "devoluciones",
    status: "approved",
    approvedOn: "2027-01-01",
    body: RETURNS,
  },
  { id: "quality", slug: "calidad", status: "draft", approvedOn: null, body: null },
  {
    /*
     * The research-use notice. The owner's position is that products carry a
     * short "for research purposes only" statement. That statement is a
     * PRODUCT LABEL, and it already appears on the product surfaces; this
     * policy would be the document behind it, which does not exist.
     */
    id: "research-use",
    slug: "uso-investigacion",
    status: "draft",
    approvedOn: null,
    body: null,
  },
  {
    id: "medical-disclaimer",
    slug: "aviso-medico",
    status: "draft",
    approvedOn: null,
    body: null,
  },
];

export const policies: readonly Policy[] = POLICIES;

/** Facts the text states that nobody has supplied yet, without repeats. */
export function missingFacts(policy: Policy): readonly string[] {
  if (!policy.body) return [];
  const found = Object.entries(policy.body).flatMap(([locale, sections]) =>
    sections.flatMap((s) => s.paragraphs.flatMap((p) => missingFactsIn(p, locale as Locale))),
  );
  return [...new Set(found)];
}

export function isApproved(policy: Policy): boolean {
  /* All of it, deliberately: an approved status with no text would render an
     empty page, text with an unapproved status is unreviewed, and a text with
     a blank in it is not finished whatever its status says. */
  return (
    policy.status === "approved" &&
    policy.body !== null &&
    policy.approvedOn !== null &&
    missingFacts(policy).length === 0
  );
}

/**
 * May a text under review be shown here?
 *
 * Only in `next dev` and on a Vercel Preview deployment. Everything else is
 * no, including a local production build, so an unset or unknown environment
 * is treated as Production.
 */
export function draftsVisible(
  env: Readonly<Record<string, string | undefined>> = process.env,
): boolean {
  return env.VERCEL_ENV ? env.VERCEL_ENV === "preview" : env.NODE_ENV === "development";
}

export function underReview(status: PolicyStatus): boolean {
  return status === "owner-review" || status === "counsel-review";
}

/** May this policy be read here: approved, or a draft where drafts show. */
export function isReadable(policy: Policy, drafts: boolean = draftsVisible()): boolean {
  return isApproved(policy) || (drafts && underReview(policy.status) && policy.body !== null);
}

/** The policies a visitor to this deployment can open. */
export function publicPolicies(drafts: boolean = draftsVisible()): readonly Policy[] {
  return POLICIES.filter((policy) => isReadable(policy, drafts));
}

/** The text with its facts filled in; a missing fact is written with `blank`. */
export function policyText(
  policy: Policy,
  locale: Locale,
  blank?: (key: string) => string,
): readonly PolicySection[] {
  return (policy.body?.[locale] ?? []).map((section) => ({
    heading: section.heading,
    paragraphs: section.paragraphs.map((p) => fillFacts(p, locale, blank)),
  }));
}

export function policyById(id: PolicyId): Policy | undefined {
  return POLICIES.find((p) => p.id === id);
}

/** Resolve a URL segment to a READABLE policy. Anything else → undefined → 404. */
export function publicPolicyBySlug(slug: string): Policy | undefined {
  return publicPolicies().find((p) => p.slug === slug);
}

export function policyStatus(id: PolicyId): PolicyStatus {
  return policyById(id)?.status ?? "draft";
}
