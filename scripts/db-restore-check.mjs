/**
 * READ THE ORDERS BACK FROM A RESTORED COPY of the database.
 *
 *   npm run db:restore-check -- <order that must be there> <order that must not>
 *
 * Asks for the copy's connection string (not echoed, never printed, stored or
 * passed on the command line). Reads only: the whole check runs in a READ ONLY
 * transaction, so Postgres itself refuses any write, whichever database the
 * string points to. See `docs/REHEARSAL.md`, "The restore drill".
 */
import { stdin, stdout } from "node:process";

import pg from "pg";

import { restoreCheck } from "./lib/restoreCheck.mjs";

const [present, absent] = process.argv.slice(2).map((a) => a.trim().toUpperCase());

/** Unlike a password, this is pasted: one chunk, perhaps with its line break. */
async function readHidden(prompt) {
  stdout.write(prompt);
  if (stdin.isTTY) stdin.setRawMode(true);
  stdin.setEncoding("utf8");
  let value = "";
  for await (const chunk of stdin) {
    for (const ch of chunk) {
      if (ch === "\u0003") process.exit(130);
      if (ch === "\r" || ch === "\n") {
        if (stdin.isTTY) stdin.setRawMode(false);
        stdout.write("\n");
        return value;
      }
      value = ch === "\u007f" ? value.slice(0, -1) : value + ch;
    }
  }
  return value;
}

const pasted = await readHidden("Connection string of the copy (it stays hidden): ");
/* Neon's dialog can copy `psql 'postgresql://…'`; take the address out of it. */
const url = pasted.match(/postgres(?:ql)?:\/\/[^\s'"]+/)?.[0];
if (!url) {
  console.error("That is not a connection string: it starts with postgresql://");
  process.exit(1);
}

const client = new pg.Client({
  /* What `require` already means to this driver, said so it does not warn. */
  connectionString: url.replace(/sslmode=(prefer|require|verify-ca)/, "sslmode=verify-full"),
  connectionTimeoutMillis: 15_000,
});
let result;
try {
  await client.connect();
  await client.query("begin read only");
  result = await restoreCheck(client, { present, absent });
  await client.query("rollback");
} catch (error) {
  /* The code only: a driver's message can name the host or the user. */
  console.error(`Could not read the database (${error?.code ?? "no code"}).`);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => undefined);
}

if (result) {
  const { orders, problems } = result;
  console.log(`\n${orders.length} orders. The newest:`);
  for (const o of orders.slice(0, 5)) {
    const when = o.createdAt.toLocaleString("en-GB", { timeZone: "America/Mexico_City" });
    console.log(`  ${o.id}  ${when}  ${o.state}  $${o.total.toLocaleString("en-US")}`);
  }
  if (problems.length) {
    console.error(`\nrestore check FAILED\n${problems.map((p) => `  ${p}`).join("\n")}`);
    process.exitCode = 1;
  } else {
    console.log(
      `\nrestore check passed: every order opens${present ? `, ${present} is here` : ""}` +
        `${absent ? `, ${absent} is not` : ""}`,
    );
  }
}
process.exit();
