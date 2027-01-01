import "server-only";

import { readResendConfig } from "@/domain/notifications/adapters/resend";
import { activeProvider, paymentBlockers } from "@/payments";
import { refundsSwitchedOn } from "@/server/payments";
import { probeDatabase } from "@/server/persistence";
import { activeShippingProvider } from "@/shipping";

/**
 * WHAT THIS DEPLOYMENT CAN REALLY DO, in five lines for the console.
 *
 * Read from the same functions that decide each thing (`paymentBlockers`, the
 * shipping adapter's `labels()`, the refund switch, the email configuration,
 * the database probe), so the panel cannot say "on" about something the code
 * would refuse. Codes only: the words are the console's (`OPS.system`), and no
 * variable name, key or host ever leaves here.
 */
export type SystemPart = "payments" | "labels" | "refunds" | "emails" | "database";

/** `off` stops real work; `test` works, without real money, labels or recipients. */
export interface SystemStatus {
  part: SystemPart;
  level: "on" | "test" | "off";
  code: string;
}

function paymentsStatus(): SystemStatus {
  const part = "payments";
  const provider = activeProvider();
  const blockers = paymentBlockers();
  if (blockers.includes("provider_unconfigured")) return { part, level: "off", code: "missing" };
  if (blockers.includes("live_without_database")) {
    return { part, level: "off", code: "no_database" };
  }
  if (blockers.includes("order_access_unconfigured")) {
    return { part, level: "off", code: "incomplete" };
  }
  if (blockers.includes("commerce_disabled")) return { part, level: "off", code: "closed" };
  return provider.mode() === "live"
    ? { part, level: "on", code: "live" }
    : { part, level: "test", code: "test" };
}

function labelsStatus(): SystemStatus {
  const part = "labels";
  const provider = activeShippingProvider();
  const labels = provider.labels();
  if (labels === null) return { part, level: "off", code: "missing" };
  if (labels === "off") return { part, level: "off", code: "switched_off" };
  if (labels === "incomplete") return { part, level: "off", code: "incomplete" };
  return provider.mode() === "live"
    ? { part, level: "on", code: "live" }
    : { part, level: "test", code: "test" };
}

function refundsStatus(): SystemStatus {
  const part = "refunds";
  const provider = activeProvider();
  if (!provider.isConfigured()) return { part, level: "off", code: "missing" };
  if (!refundsSwitchedOn(provider)) return { part, level: "off", code: "switched_off" };
  return provider.mode() === "live"
    ? { part, level: "on", code: "live" }
    : { part, level: "test", code: "test" };
}

function emailsStatus(): SystemStatus {
  const part = "emails";
  const config = readResendConfig();
  if (!config) return { part, level: "off", code: "missing" };
  if (config.redirectTo) return { part, level: "test", code: "test" };
  if (config.operationsTo.length === 0) return { part, level: "test", code: "no_team_inbox" };
  return { part, level: "on", code: "live" };
}

async function databaseStatus(): Promise<SystemStatus> {
  const part = "database";
  const probe = await probeDatabase();
  if (probe.storage === "memory") return { part, level: "off", code: "memory" };
  return probe.database === "ok"
    ? { part, level: "on", code: "live" }
    : { part, level: "off", code: "unreachable" };
}

export async function systemStatus(): Promise<readonly SystemStatus[]> {
  return [
    paymentsStatus(),
    labelsStatus(),
    refundsStatus(),
    emailsStatus(),
    await databaseStatus(),
  ];
}
