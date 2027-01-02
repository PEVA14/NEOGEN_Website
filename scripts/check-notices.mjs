/**
 * NOTICE INVARIANTS — the small notices say only what is true.
 *
 * WHAT IS PROVEN, because each is a way to tell a shopper something false:
 *
 *   nothing is shown until an operator turns it on, and a failed read shows nothing
 *   an order counts once per product, and only while the sale stands: no test,
 *     refund, dispute, cancellation or undated payment — in memory and in SQL
 *   below its minimum a kind is silent, and no minimum can be under three orders
 *   figures are rounded down, and "among the 5" is never said of a sixth
 *   the words carry no customer, no exact time and no count below the minimum
 *   a product's page never speaks of another product, and a visit has an end
 *   they stay out of Research, the bag, the checkout and the policies
 *   the preview's invented numbers cannot be saved, and no storefront file
 *     reaches them
 *
 *   npm run check:notices
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

delete process.env.DATABASE_URL;
globalThis.__neogen_signal_sinks__ = [{ write: () => {} }];

const ROOT = path.resolve(import.meta.dirname, "..");
const failures = [];
let passed = 0;
const json = (value) =>
  JSON.stringify(value, (_key, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b)))
      : v,
  );
const eq = (actual, expected, what) => {
  const [a, e] = [json(actual), json(expected)];
  if (a === e) passed += 1;
  else failures.push(`${what}: expected ${e}, got ${a}`);
};
const ok = (cond, what) => eq(Boolean(cond), true, what);

const n = await import("../src/domain/notices/index.ts");
const es = (await import("../src/i18n/dictionaries/es.ts")).default.notices;
const en = (await import("../src/i18n/dictionaries/en.ts")).default.notices;

const NOW = Date.parse("2027-01-31T18:00:00.000Z");
const HOUR = 3_600_000;
const before = (hours) => new Date(NOW - hours * HOUR).toISOString();
const demand = (slug, orders, recent = orders, hours = 3) => ({
  slug,
  orders,
  recent,
  lastPaidAt: before(hours),
});
const NAMES = ["a", "b", "c", "d", "e", "f", "g"];
const catalogue = {
  products: Object.fromEntries(
    NAMES.map((s) => [s, { name: s.toUpperCase(), image: `/${s}.webp` }]),
  ),
  compounds: 84,
  presentations: 146,
  images: { shipping: "/s.webp", gift: "/g.webp", range: "/r.webp" },
};
const on = { ...n.DEFAULT_NOTICES, enabled: true };
const only = (...kinds) => ({
  ...on,
  on: Object.fromEntries(n.KINDS.map((k) => [k, kinds.includes(k)])),
});
const say = (settings, orders, copy = es) =>
  n.publicNotices(settings, orders, catalogue, copy, NOW);
const ids = (list) => list.map((x) => x.id);

/* ---------------------------------------------------------------- settings */
eq(n.DEFAULT_NOTICES.enabled, false, "off until somebody turns it on");
eq(say(n.DEFAULT_NOTICES, [demand("a", 500)]), [], "and off means nothing at all");
const form = (over = {}) => {
  const fields = {
    enabled: "yes",
    position: "top",
    stay: "8",
    gap: "30",
    "min.popular": "10",
    "min.month": "12",
    "min.recent": "3",
    "on.month": "yes",
    "on.gift": "yes",
    ...over,
  };
  return { get: (k) => fields[k] ?? null };
};
const read = n.readNoticeForm(form());
ok(read.ok, "a complete form is read");
eq(
  [read.settings.enabled, read.settings.position, read.settings.stay, read.settings.gap],
  [true, "top", 8, 30],
  "with what it says",
);
eq(
  n.KINDS.filter((k) => read.settings.on[k]),
  ["month", "gift"],
  "a switch that was not sent is off",
);
for (const [field, value] of [
  ["min.month", "2"],
  ["min.recent", "1"],
  ["min.popular", "0"],
  ["min.month", ""],
  ["min.month", "4.5"],
  ["min.month", "muchos"],
  ["stay", "1"],
  ["stay", "60"],
  ["gap", "1"],
]) {
  eq(
    n.readNoticeForm(form({ [field]: value })),
    { ok: false, fields: [field] },
    `${field} = "${value}" is refused`,
  );
}
eq(
  n.readNoticeForm(form({ viewers: "4800", orders: "98765", simulated: "yes" })).settings,
  read.settings,
  "invented numbers sent by hand are not read",
);
for (const raw of [null, undefined, "x", 7, [], {}, { enabled: "yes" }, { on: null, min: 3 }]) {
  eq(n.storedNotices(raw).enabled, false, `a stored row that says ${json(raw)} shows nothing`);
}
eq(n.storedNotices({ ...on, min: { month: 1 } }).min, on.min, "nor can a stored minimum be lower");
eq(n.storedNotices(read.settings), read.settings, "what was saved reads back the same");

/* ------------------------------------------------------------------- words */
eq(
  [3, 9, 10, 11, 47, 99, 100, 149, 999, 1000, 1290].map((x) => {
    const { shown, more } = n.atLeast(x);
    ok(shown <= x && more === shown < x, `${x} is never rounded up`);
    return shown;
  }),
  [3, 9, 10, 10, 40, 90, 100, 100, 950, 1000, 1200],
  "figures are rounded down",
);
const month = (orders, copy) => say(only("month"), [demand("a", orders)], copy)[0]?.title;
eq(month(9), undefined, "under the minimum: silent");
eq(month(10), "10 pedidos", "at the minimum");
eq(month(47), "Más de 40 pedidos", "and over it");
eq(month(1290, en), "More than 1,200 orders", "in English");
const recent = (hours, count = 3) => say(only("recent"), [demand("a", 20, count, hours)])[0]?.text;
eq(recent(0.5), "A, hace menos de una hora", "minutes are not told");
eq(recent(1.9), "A, hace 1 hora", "one hour");
eq(recent(5.2), "A, hace 5 horas", "hours");
eq(recent(30), "A, hace un día", "a day");
eq(recent(48), undefined, "two days old is not recent");
eq(recent(-1), undefined, "nor is a date still to come");
eq(recent(3, 2), undefined, "two orders in a week are two people: silent");

/* --------------------------------------------------------------- the top 5 */
const ranked = NAMES.map((s, i) => demand(s, 70 - i * 10));
eq(
  ids(say(only("popular"), ranked)),
  ["a", "b", "c", "d", "e"].map((s) => `popular:${s}`),
  "five are named, not a sixth",
);
const tied = [...ranked.slice(0, 4), demand("e", 30), demand("f", 30), demand("g", 20)];
eq(
  ids(say(only("popular"), tied)),
  ["a", "b", "c", "d"].map((s) => `popular:${s}`),
  "with a tie for the fifth place, neither is",
);
eq(
  ids(say(only("popular"), [demand("retirado", 900), ...ranked])).length,
  5,
  "a product no longer published takes no place",
);
ok(!json(say(on, [demand("retirado", 900)])).includes("retirado"), "and is never named");

/* ------------------------------------------------------- failure and facts */
eq(ids(say(on, null)), ["shipping", "gift", "range"], "orders unread: only the facts");
eq(ids(say(on, [])), ["shipping", "gift", "range"], "a shop with no orders: the same");
eq(
  say(only("range"), null, en)[0],
  {
    id: "range",
    kind: "range",
    slug: null,
    title: "84 compounds",
    text: "146 presentations to choose from",
    image: "/r.webp",
  },
  "the catalogue's size is counted, not written",
);
for (const [name, copy] of [
  ["es", es],
  ["en", en],
]) {
  const all = json(say(on, ranked, copy));
  ok(
    !/[{}]\w+[{}]|undefined|null,"title/.test(all.replace(/"slug":null/g, "")),
    `${name}: no empty place`,
  );
  ok(
    !/peso|apetito|piel|salud|cura|weight|appetite|skin|health|agot|quedan|last units|left in stock/i.test(
      all,
    ),
    `${name}: no health, no scarcity`,
  );
}
eq(Object.keys(es).sort(), Object.keys(en).sort(), "both languages say the same things");

/* --------------------------------------------------- which page shows what */
const everything = say(on, ranked);
ok(
  n.noticesFor(everything, "b", []).every((x) => x.slug === "b" || x.slug === null),
  "a product's page never speaks of another product",
);
eq(
  ids(n.noticesFor(everything, null, [])),
  ["popular:a", "popular:b", "popular:c", "shipping", "gift", "range"],
  "elsewhere, three products, once each, and the shop",
);
eq(
  ids(n.noticesFor(everything, null, ["popular:a", "shipping"])),
  ["popular:b", "popular:c", "gift", "range"],
  "what was seen does not come back",
);
eq(
  n.noticesFor(everything, "g", ["1", "2", "3", "4", "5", "6"]),
  [],
  "six in a visit, and no more",
);
for (const p of ["/", "/productos", "/productos/bpc157", "/productos/area/piel"]) {
  ok(n.noticesMayAppearOn(p), `they may appear on ${p}`);
}
for (const p of [
  "/carrito",
  "/checkout",
  "/checkout/revision",
  "/pedido/x",
  "/rastrear",
  "/investigacion",
  "/investigacion/bpc157",
  "/preguntas",
  "/legal/privacidad",
  "/productosx",
]) {
  ok(!n.noticesMayAppearOn(p), `never on ${p}`);
}
eq(
  ["/productos/bpc157", "/productos", "/productos/area/piel", "/"].map(n.productOf),
  ["bpc157", null, null, null],
  "a page's product is its address",
);

/* --------------------------------------------------------------- the visit */
{
  const v = await import("../src/domain/notices/visit.ts");
  const kept = new Map();
  globalThis.window = {
    sessionStorage: { getItem: (k) => kept.get(k) ?? null, setItem: (k, x) => kept.set(k, x) },
  };
  eq(v.visit(), { closed: false, seen: [] }, "a new visit has seen nothing");
  v.rememberSeen("gift");
  v.rememberSeen("gift");
  eq(v.visit().seen, ["gift"], "one seen is kept once");
  for (const broken of ["{", "7", '{"seen":3}', '"x"']) {
    for (const k of kept.keys()) kept.set(k, broken);
    eq(v.visit().closed, false, `unreadable storage breaks nothing: ${broken}`);
  }
  globalThis.window = {
    sessionStorage: {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    },
  };
  v.endVisitNotices();
  eq(v.visit().closed, true, "closed stays closed, even where storage is blocked");
  delete globalThis.window;
}

/* -------------------------------------------- counting orders, both stores */
const { productDemand } = await import("../src/domain/order/demand.ts");
const { memoryOrderRepository, __resetOrderStore } =
  await import("../src/domain/order/adapters/memory.ts");
const { createPostgresOrderRepository } = await import("../src/domain/order/adapters/postgres.ts");
const { TEST_REF_PREFIXES } = await import("../src/payments/index.ts");
const { PGlite } = await import("@electric-sql/pglite");

let count = 0;
const mxn = (amount) => ({ amount, currency: "MXN" });
const order = (slugs, paidHoursAgo, over = {}) => {
  count += 1;
  const id = `NG-${String(count).padStart(6, "0")}`;
  const at = before(paidHoursAgo ?? 1);
  return {
    id,
    version: 1,
    schema: 2,
    locale: "es",
    state: "paid",
    provider: "mercadopago",
    providerRef: `ORD01REAL${count}`,
    createdAt: at,
    updatedAt: at,
    contact: { name: "Persona Privada", email: "persona@example.mx", phone: "5555555555" },
    shipping: null,
    lines: slugs.map((slug) => ({
      variantId: `${slug}-5mg`,
      slug,
      name: slug,
      presentation: "5 mg",
      unitPrice: mxn(1),
      quantity: 10,
      lineTotal: mxn(10),
    })),
    totals: { subtotal: mxn(10), shipping: mxn(0), total: mxn(10) },
    attempts: [],
    fulfilment: { state: "queued", hold: null, lots: [] },
    shipments: [],
    refunds: [],
    notes: [],
    milestones: {},
    cancellation: null,
    attention: null,
    events:
      paidHoursAgo === null
        ? []
        : [
            {
              seq: 1,
              at,
              kind: "payment_event_applied",
              providerEventId: `mp:${id}`,
              from: "payment_processing",
              to: "paid",
              note: null,
            },
          ],
    ...over,
  };
};
const DAY = 24;
const orders = [
  order(["a"], 2),
  order(["a", "b"], 5 * DAY),
  order(["a", "a"], 8 * DAY),
  order(["b"], 29.9 * DAY),
  order(["a"], 31 * DAY),
  order(["a"], null),
  order(["a"], 3, { providerRef: `${TEST_REF_PREFIXES[0]}X` }),
  order(["a"], 3, { state: "refunded" }),
  order(["a"], 3, { state: "disputed" }),
  order(["a"], 3, { state: "payment_failed" }),
  order(["a"], 3, { refunds: [{ id: "r", amount: mxn(10), status: "requested" }] }),
  order(["a"], 3, { fulfilment: { state: "cancelled", hold: null, lots: [] } }),
];
const query = {
  since: before(30 * DAY),
  recentSince: before(7 * DAY),
  to: new Date(NOW).toISOString(),
  testRefPrefixes: TEST_REF_PREFIXES,
};
const want = [
  { slug: "a", orders: 3, recent: 2, lastPaidAt: before(2) },
  { slug: "b", orders: 2, recent: 1, lastPaidAt: before(5 * DAY) },
];
eq(productDemand(orders, query), want, "only sales that stand, one per order and product");

const db = new PGlite();
const dir = path.join(ROOT, "db/migrations");
for (const f of readdirSync(dir).sort()) {
  if (f.endsWith(".sql")) await db.exec(readFileSync(path.join(dir, f), "utf8"));
}
await db.exec(readFileSync(path.join(dir, "005_store_notices.sql"), "utf8"));
passed += 1; /* the migration runs twice without harm */
await db.exec("set time zone 'Asia/Tokyo'");
const over = (c) => ({
  query: async (text, params) => ({ rows: (await c.query(text, params ? [...params] : [])).rows }),
});
const sql = { ...over(db), transaction: (fn) => db.transaction((tx) => fn(over(tx))) };
const pg = createPostgresOrderRepository(sql);
eq(await pg.demand(query), [], "Postgres: no orders, nothing to say");
__resetOrderStore();
for (const o of orders) {
  await memoryOrderRepository.create(o);
  await db.query(
    `insert into neogen_orders (id, version, state, provider, provider_ref, total_amount, created_at, updated_at, data)
     values ($1, 1, $2, 'mercadopago', $3, 10, $4, $4, $5::jsonb)`,
    [o.id, o.state, o.providerRef, o.createdAt, JSON.stringify(o)],
  );
}
eq(await pg.demand(query), want, "Postgres counts the same");
eq(await memoryOrderRepository.demand(query), want, "and so does memory");
await db.query(
  `update neogen_orders set data = jsonb_set(data, '{events,0,at}', '"ayer"') where id = $1`,
  [orders[0].id],
);
eq((await pg.demand(query))[0].orders, 2, "an unreadable date hides one order, not the rest");

/* ------------------------------------------------------- the settings' store */
const { memoryNoticeStore } = await import("../src/domain/notices/adapters/memory.ts");
const { createPostgresNoticeStore } = await import("../src/domain/notices/adapters/postgres.ts");
for (const [name, store] of [
  ["memory", memoryNoticeStore],
  ["postgres", createPostgresNoticeStore(sql)],
]) {
  const next = { settings: read.settings, updatedAt: before(1), updatedBy: "sofia" };
  eq(await store.read(), null, `${name}: nothing saved yet`);
  eq(await store.write(next, 0), true, `${name}: the first save`);
  eq(await store.write(next, 0), false, `${name}: a second "first save" is refused`);
  eq(await store.read(), { ...next, version: 1 }, `${name}: reads back what was written`);
  const off = { ...next, settings: { ...read.settings, enabled: false } };
  eq(await store.write(off, 1), true, `${name}: a change`);
  eq(await store.write(next, 1), false, `${name}: an old page cannot overwrite it`);
  eq((await store.read()).settings.enabled, false, `${name}: the change stands`);
}

/* ------------------------------------------- what the storefront receives */
{
  const server = await import("../src/server/notices.ts");
  const write = async (settings) => {
    const was = await memoryNoticeStore.read();
    await memoryNoticeStore.write(
      { settings, updatedAt: before(0), updatedBy: "sofia" },
      was?.version ?? 0,
    );
  };
  eq(await server.visibleNotices("es"), null, "switched off: nothing leaves the server");
  await write(on);
  const real = memoryOrderRepository.demand;
  memoryOrderRepository.demand = async () => [
    {
      slug: "bpc157",
      orders: 47,
      recent: 9,
      lastPaidAt: new Date(Date.now() - HOUR).toISOString(),
    },
  ];
  const sent = await server.visibleNotices("es");
  eq(
    Object.keys(sent).sort(),
    ["gap", "notices", "position", "stay"],
    "the public view has its four parts",
  );
  ok(json(sent).includes("Más de 40 pedidos"), "real orders over the minimum are told");
  ok(!/47|persona@|Privada|"min"|"orders"|lastPaidAt|NG-/.test(json(sent)), "and nothing internal");
  memoryOrderRepository.demand = async () => {
    throw new Error("unreachable");
  };
  eq(
    (await server.visibleNotices("en")).notices.map((x) => x.kind),
    ["shipping", "gift", "range"],
    "orders that cannot be read: only the facts",
  );
  eq(await server.demandNow(), null, "and the panel is told so, not zero");
  memoryOrderRepository.demand = real;
  const readStore = memoryNoticeStore.read;
  memoryNoticeStore.read = async () => {
    throw new Error("migration 005 has not run");
  };
  eq(await server.visibleNotices("es"), null, "settings that cannot be read: nothing at all");
  memoryNoticeStore.read = readStore;
  const pictures = server.noticeCatalogue();
  for (const [what, file] of Object.entries(pictures.images)) {
    ok(readFileSync(path.join(ROOT, "public", file)).length > 0, `${what} has its picture`);
  }
  for (const [slug, { image }] of Object.entries(pictures.products)) {
    ok(readFileSync(path.join(ROOT, "public", image)).length > 0, `${slug} has its picture`);
  }
}

/* ------------------------------------- the invented numbers stay in the panel */
{
  const HOME = path.join("app", "ops", "anuncios", "notificaciones");
  const SRC = path.join(ROOT, "src");
  const files = readdirSync(SRC, { recursive: true }).filter((f) => /\.tsx?$/.test(f));
  const source = (f) => readFileSync(path.join(SRC, f), "utf8");
  ok(files.includes(path.join(HOME, "simulate.ts")), "(the simulator is where this looks)");
  /* One folder may import it, and only a page behind the session imports that folder. */
  for (const f of files) {
    if (f.startsWith(HOME)) continue;
    const text = source(f);
    ok(
      !/notificaciones\/|\/simulate["']|SimulatedN/.test(
        [...text.matchAll(/(?:from|import)\s*\(?\s*["'][^"']+["']/g)].map((m) => m[0]).join("\n"),
      ),
      `${f} does not import the preview`,
    );
  }
  eq(
    files.filter(
      (f) => /<NoticeLedge|<Ledge\b[^>]*\n?[^>]*mark=/.test(source(f)) && /\bmark=/.test(source(f)),
    ),
    [path.join(HOME, "Preview.tsx")],
    "only the preview marks a notice",
  );
  ok(
    /simulated: true/.test(source(path.join(HOME, "simulate.ts"))) &&
      /mark=\{invented \? /.test(source(path.join(HOME, "Preview.tsx"))),
    "and it marks every invented one",
  );
  ok(
    !/\bname=/.test(source(path.join(HOME, "Preview.tsx"))),
    "nothing in the preview has a name a form could send",
  );
  ok(
    !/simulat|viewers|random/i.test(
      source(path.join("server", "ops", "notices.ts")).replace(/\/\*[\s\S]*?\*\//g, "") +
        source(path.join("server", "notices.ts")).replace(/\/\*[\s\S]*?\*\//g, "") +
        source(path.join("components", "notices", "NoticeHost.tsx")),
    ),
    "neither the server nor the storefront's host knows of it",
  );
  const { simulated, shuffle, START } =
    await import("../src/app/ops/anuncios/notificaciones/simulate.ts");
  for (const locale of ["es", "en"]) {
    for (const s of simulated(START, locale)) {
      ok(s.simulated === true && s.id.startsWith("sim."), `${locale} ${s.id} says what it is`);
    }
  }
  ok(
    Array.from({ length: 200 }, () => shuffle()).every(
      (s) => s.viewers >= 18 && s.orders >= 400 && s.minutes >= 1 && s.minutes <= 25,
    ),
    "invented numbers are high, as asked",
  );
  const action = source(path.join("server", "ops", "notices.ts"));
  ok(
    action.indexOf("await requireOperator()") < action.indexOf("readNoticeForm(form)"),
    "saving asks who it is first",
  );
}

await db.close();
if (failures.length > 0) {
  console.error(`notices: ${failures.length} failed, ${passed} passed`);
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}
console.log(`notices: ${passed} assertions passed`);
