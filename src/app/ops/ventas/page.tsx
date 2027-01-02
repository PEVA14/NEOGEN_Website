import Link from "next/link";

import { dayAt, nextPeriod, parseDay, periodOf, PERIODS, previousPeriod } from "@/domain/order";
import { requireOperator } from "@/server/ops/auth";
import { salesFor } from "@/server/ops/sales";

import { money, periodDates, SALES } from "../copy";
import styles from "../ops.module.css";
import { Shell } from "../Shell";
import { Fold, PageHeader } from "../ui";
import { SalesError, Undated } from "./SalesSummary";

import type { Period, PeriodKind } from "@/domain/order";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ventas" };

/**
 * VENTAS — one day, week, month or year: how many orders were paid and what was
 * charged, and apart from that, what was given back. It reads and changes
 * nothing. An address that names no period, or one still to come, is today's.
 */
export default async function SalesPage({
  searchParams,
}: {
  searchParams: Promise<{ periodo?: string | string[]; fecha?: string | string[] }>;
}) {
  const operator = await requireOperator();
  const { periodo, fecha } = await searchParams;
  const today = dayAt(new Date().toISOString());
  const kind: PeriodKind = PERIODS.find((k) => SALES.slug[k] === periodo) ?? "day";
  const asked = parseDay(typeof fecha === "string" ? fecha : undefined);
  const period = periodOf(kind, asked && asked <= today ? asked : today);

  const isCurrent = (p: Period) => p.first <= today && today <= p.last;
  const current = isCurrent(period);
  /* The current period is the address without a date: it stays current tomorrow. */
  const href = (p: Period) =>
    `/ops/ventas?periodo=${SALES.slug[p.kind]}${isCurrent(p) ? "" : `&fecha=${p.first}`}`;

  const report = await salesFor([period]);
  const s = report?.periods[0];

  return (
    <Shell current="home" operator={operator}>
      <PageHeader
        title={SALES.title}
        description={SALES.description}
        back={{ href: "/ops", label: "Inicio" }}
      />

      <nav aria-label={SALES.kindsLabel} className={styles.tabGroups}>
        <ul className={styles.tabs}>
          {PERIODS.map((k) => (
            <li key={k}>
              <Link
                href={href(periodOf(k, current ? today : period.first))}
                className={styles.tab}
                aria-current={k === kind ? "page" : undefined}
              >
                {SALES.kinds[k]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className={styles.column}>
        <section className={styles.panel} aria-labelledby="periodo-title">
          <div className={styles.salesHead}>
            <div>
              <h2 id="periodo-title" className={styles.listTitle}>
                {periodDates(period)}
              </h2>
              {current ? <p className={styles.listHelp}>{SALES.running[kind]}</p> : null}
            </div>
            <nav aria-label={SALES.moveLabel} className={styles.actions}>
              <Link
                href={href(previousPeriod(period))}
                className={styles.button}
                data-variant="quiet"
              >
                <span aria-hidden="true">←</span> {SALES.previous}
              </Link>
              {current ? null : (
                <>
                  <Link
                    href={href(nextPeriod(period))}
                    className={styles.button}
                    data-variant="quiet"
                  >
                    {SALES.next} <span aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href={href(periodOf(kind, today))}
                    className={styles.button}
                    data-variant="quiet"
                  >
                    {SALES.back[kind]}
                  </Link>
                </>
              )}
            </nav>
          </div>

          <div className={styles.panelBody}>
            {s && report ? (
              <>
                {s.orders === 0 && s.refunds === 0 ? (
                  <p className={styles.sentence}>{SALES.empty}</p>
                ) : null}
                <dl className={styles.salesFigures}>
                  <div>
                    <dt>{SALES.ordersLabel}</dt>
                    <dd>{s.orders}</dd>
                  </div>
                  <div>
                    <dt>{SALES.grossLabel}</dt>
                    <dd>{money(s.gross)}</dd>
                    <dd className={styles.hint}>{SALES.includes}</dd>
                  </div>
                  <div>
                    <dt>{SALES.refundedLabel}</dt>
                    <dd>{money(s.refunded)}</dd>
                    <dd className={styles.hint}>{SALES.refundsHint(s.refunds)}</dd>
                  </div>
                </dl>
                {s.tests > 0 ? <p className={styles.hint}>{SALES.tests(s.tests)}</p> : null}
                <Undated report={report.undated} />
              </>
            ) : (
              <SalesError href={href(period)} />
            )}
          </div>
        </section>

        <div className={styles.folds}>
          <Fold id="que-cuenta" title={SALES.rulesTitle}>
            <ul className={styles.salesRules}>
              {SALES.rules.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </Fold>
        </div>
      </div>
    </Shell>
  );
}
