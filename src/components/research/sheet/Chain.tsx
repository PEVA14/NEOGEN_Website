import styles from "./Chain.module.css";

import type { EvidenceChainCopy } from "@/components/quality";

/** What a document is tied to: the rule, never that a document exists. */
export function Chain({
  copy,
  heading: Heading = "h3",
}: {
  copy: EvidenceChainCopy;
  heading?: "h2" | "h3";
}) {
  return (
    <ol className={styles.chain} aria-label={copy.label}>
      {(["product", "variant", "lot", "document"] as const).map((step) => (
        <li key={step}>
          <Heading>{copy.steps[step].title}</Heading>
          <p>{copy.steps[step].rule}</p>
        </li>
      ))}
    </ol>
  );
}
