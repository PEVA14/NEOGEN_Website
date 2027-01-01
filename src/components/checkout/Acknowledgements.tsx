import Link from "next/link";

import styles from "./Acknowledgements.module.css";

export interface AcknowledgementItem {
  id: string;
  version: string;
  /** Localized declaration text. Only ever present for an APPROVED declaration. */
  label: string;
  required: boolean;
  /** The policy being agreed to. Null when the declaration stands alone. */
  policy: { href: string; label: string } | null;
}

/**
 * DECLARATIONS — the required checkboxes, at review and on "Rastrear mi
 * pedido".
 *
 * Which ones show is decided by `domain/acknowledgements`: an agreement never
 * appears without a document the customer can open. Each is an unchecked box
 * carrying the declaration and a link to its policy; at checkout, the id AND
 * VERSION accepted are kept on the order.
 *
 * Nothing is pre-ticked — a pre-ticked consent is not a consent. `ticked` is
 * for a form that comes back with an error: it restores what this customer
 * just ticked, like the other fields.
 *
 * The document opens in a new tab, so reading it does not lose the form.
 */
export function Acknowledgements({
  items,
  copy,
  ticked = false,
}: {
  items: readonly AcknowledgementItem[];
  copy: { title: string; newTab: string };
  ticked?: boolean;
}) {
  if (items.length === 0) return null;

  return (
    <fieldset className={styles.set}>
      <legend className="sr-only">{copy.title}</legend>

      {items.map((item) => (
        <div key={item.id}>
          <label className={styles.label}>
            <input
              type="checkbox"
              /* One field name for all of them, read with `getAll` — so adding
                 a declaration needs no change to the action. */
              name="acknowledge"
              value={item.id}
              required={item.required}
              defaultChecked={ticked}
              className={styles.checkbox}
            />
            <span className={styles.text}>
              {item.label}
              {item.policy ? (
                <>
                  {" "}
                  <Link
                    href={item.policy.href}
                    className={styles.policy}
                    target="_blank"
                    rel="noopener"
                    aria-label={`${item.policy.label} ${copy.newTab}`}
                  >
                    {item.policy.label}
                  </Link>
                </>
              ) : null}
            </span>
          </label>
        </div>
      ))}
    </fieldset>
  );
}
