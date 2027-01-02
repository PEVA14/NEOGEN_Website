import Link from "next/link";

import { dayAt, periodOf, PERIODS } from "@/domain/order";
import { salesFor } from "@/server/ops/sales";

import { money, periodDates, SALES } from "../copy";
import styles from "../ops.module.css";
import { Section } from "../ui";

const Frame = ({ children }: { children: React.ReactNode }) => (
  <Section id="ventas" title={SALES.title} description={SALES.includes}>
    <div className={styles.sales}>{children}</div>
  </Section>
);

/**
 * VENTAS ON INICIO — today, this week, this month and this year, each opening
 * its own page. It comes after the day's work and is read on its own, so the
 * work neither waits for it nor moves when it arrives.
 */
export async function SalesSummary({ now }: { now: string }) {
  const today = dayAt(now);
  const periods = PERIODS.map((kind) => periodOf(kind, today));
  const report = await salesFor(periods);
  if (!report) {
    return (
      <Frame>
        <SalesError href="/ops#ventas" />
      </Frame>
    );
  }
  const tests = report.periods[PERIODS.indexOf("year")].tests;
  return (
    <Frame>
      <ul className={styles.salesCards}>
        {periods.map((p, i) => {
          const s = report.periods[i];
          return (
            <li key={p.kind}>
              <Link href={`/ops/ventas?periodo=${SALES.slug[p.kind]}`} className={styles.salesCard}>
                <strong>{SALES.current[p.kind]}</strong>
                <span>{periodDates(p, "short")}</span>
                <span className={styles.salesAmount}>{money(s.gross)}</span>
                <span>{SALES.orders(s.orders)}</span>
                {s.refunds > 0 ? (
                  <span>{SALES.refundedLine(s.refunds, money(s.refunded))}</span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
      {tests > 0 ? <p className={styles.hint}>{SALES.tests(tests)}</p> : null}
      <Undated report={report.undated} />
    </Frame>
  );
}

/** The same frame and height while the figures are read. */
export function SalesLoading() {
  return (
    <Frame>
      <p className={styles.hint} role="status">
        {SALES.loading}
      </p>
    </Frame>
  );
}

/** Not "nothing sold": nobody knows, and the page says so. */
export function SalesError({ href }: { href: string }) {
  return (
    <div className={styles.flash} data-tone="error" role="alert">
      <p>{SALES.error}</p>
      {/* A full load on purpose: the same address again would not be asked for. */}
      <a href={href} className={styles.textLink}>
        {SALES.retry}
      </a>
    </div>
  );
}

/** Paid orders whose history does not say when: in no period, and never hidden. */
export function Undated({ report }: { report: { count: number; ids: readonly string[] } }) {
  if (report.count === 0) return null;
  return (
    <p className={styles.hint}>
      {SALES.undated(report.count)}{" "}
      {report.ids.map((id, i) => (
        <span key={id}>
          {i > 0 ? ", " : null}
          <Link href={`/ops/pedidos/${id}`} className={styles.textLink}>
            {id}
          </Link>
        </span>
      ))}
      {report.count > report.ids.length ? ` y ${report.count - report.ids.length} más` : null}.
    </p>
  );
}
