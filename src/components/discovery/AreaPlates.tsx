import { Container, Section } from "@/components/primitives";

import styles from "./AreaPlates.module.css";

import type { ReactNode } from "react";

import type { DiscoveryAreaId } from "@/data/discovery";

/**
 * A SECTION OF AN AREA PAGE, as the product page's scientific summary sets it:
 * a title, one line of fact, one way on, and the content on paper plates.
 *
 * `wash` stands on the area's own ground; without it, on the page's.
 */
export function AreaSection({
  id,
  areaId,
  title,
  detail,
  lede,
  action,
  wash = false,
  children,
}: {
  /** The anchor; its heading is `${id}-title`. */
  id: string;
  areaId: DiscoveryAreaId;
  title: string;
  /** A count, under the title. */
  detail?: string;
  lede?: string;
  action?: ReactNode;
  wash?: boolean;
  children: ReactNode;
}) {
  return (
    <Section
      mode="quiet"
      rhythm="record"
      id={id}
      data-area={areaId}
      aria-labelledby={`${id}-title`}
      className={wash ? styles.wash : undefined}
    >
      <Container width="full">
        <header className={styles.head}>
          <div>
            <h2 id={`${id}-title`} className={styles.title}>
              {title}
            </h2>
            {detail ? <p className={styles.detail}>{detail}</p> : null}
          </div>
          {lede ? <p className={styles.lede}>{lede}</p> : null}
          {action ? <div className={styles.action}>{action}</div> : null}
        </header>
        {children}
      </Container>
    </Section>
  );
}

/** Two plates side by side: what is said, and where it was published. */
export function Plates({ children }: { children: ReactNode }) {
  return <div className={styles.plates}>{children}</div>;
}

export function Plate({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <div className={styles.plate}>
      {label ? <h3 className={styles.label}>{label}</h3> : null}
      {children}
    </div>
  );
}
