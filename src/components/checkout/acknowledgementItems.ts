import { policyById } from "@/content/policies";
import { routes } from "@/config/routes";
import { localizePath } from "@/i18n/routing";

import type { AcknowledgementDefinition } from "@/domain/acknowledgements";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";
import type { AcknowledgementItem } from "./Acknowledgements";

/**
 * Declarations → what the checkboxes print: the wording for this locale, and a
 * link to the document for an agreement.
 *
 * The wording comes from the dictionary, keyed by id — never from the domain,
 * which holds no copy. A declaration with no wording would be a checkbox with
 * no statement on it, so it is dropped; `check:checkout` asserts that every
 * declaration that can show has wording in both dictionaries, so that never
 * happens to a required one.
 */
export function acknowledgementItems(
  definitions: readonly AcknowledgementDefinition[],
  dict: Dictionary,
  locale: Locale,
): readonly AcknowledgementItem[] {
  const copy = dict.checkout.steps.review.acknowledgements;
  const wording: Readonly<Record<string, string>> = copy.declarations;
  return definitions
    .map((ack) => {
      const policy = ack.policy ? policyById(ack.policy) : undefined;
      return {
        id: ack.id,
        version: ack.version,
        label: wording[ack.id] ?? "",
        required: ack.required,
        policy: policy
          ? {
              href: localizePath(routes.policy(policy.slug), locale),
              label: copy.read.replace("{title}", dict.policies.titles[policy.id]),
            }
          : null,
      };
    })
    .filter((item) => item.label !== "");
}
