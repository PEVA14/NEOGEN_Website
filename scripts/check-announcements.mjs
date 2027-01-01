/**
 * ANNOUNCEMENT INVARIANTS — what the storefront shows, when, and to whom.
 *
 * WHAT IS PROVEN, because each is a way to show the wrong thing:
 *
 *   nothing is visible before its start, at its end, as a draft or once taken down
 *   at most one is visible at any moment, and a finished one never comes back —
 *     not even when the one that replaced it is deleted
 *   the operator is told every conflict before saving, and only real ones
 *   dates are Mexico City's whatever the clock of the machine
 *   a link leads to a page of this site or to https, never to code
 *   words are plain text, and the public view carries nothing internal
 *   fixing a typo keeps the key a visitor dismissed; showing it again changes it
 *   it never appears where somebody buys, pays or follows an order
 *   closed once in a browser, it stays closed there
 *   an upload is redrawn: wrong types, broken files and hidden data do not survive
 *   the colour a photograph melts into always lets its words be read
 *   both stores behave alike, and a save over somebody else's is refused
 *
 *   npm run check:announcements
 */
import { readFileSync } from "node:fs";
import path from "node:path";

import sharp from "sharp";

delete process.env.DATABASE_URL;
globalThis.__neogen_signal_sinks__ = [{ write: () => {} }];

const failures = [];
let passed = 0;
/* Postgres returns a document's keys in its own order: compare without it. */
const json = (value) =>
  JSON.stringify(value, (_key, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b)))
      : v,
  );
const eq = (actual, expected, what) => {
  const a = json(actual);
  const e = json(expected);
  if (a === e) passed += 1;
  else failures.push(`${what}: expected ${e}, got ${a}`);
};
const ok = (cond, what) => eq(Boolean(cond), true, what);

const d = await import("../src/domain/announcement/index.ts");

/* ------------------------------------------------------------------- dates */
eq(d.fromLocal("2026-12-24T09:00"), "2026-12-24T15:00:00.000Z", "Mexico City is UTC−6 in December");
eq(d.fromLocal("2026-07-01T00:00"), "2026-07-01T06:00:00.000Z", "and in July: no summer time");
eq(
  d.fromLocal("2021-07-01T00:00"),
  "2021-07-01T05:00:00.000Z",
  "the zone's own rules, not a constant",
);
eq(d.fromLocal("2026-02-31T10:00"), null, "a day that does not exist");
eq(d.fromLocal("mañana"), null, "a date that is not one");
eq(d.toLocal("2027-01-01T05:59:00.000Z"), "2026-12-31T23:59", "New Year's Eve in Mexico City");

/* ---------------------------------------------------------------- schedule */
const T = (day, hour = 12) => new Date(Date.UTC(2026, 11, day, hour)).toISOString();
const at = (day, hour = 12) => Date.parse(T(day, hour));
const item = (id, startsAt, endsAt = null, extra = {}) => ({
  id,
  name: id.toUpperCase(),
  state: "published",
  startsAt,
  endsAt,
  publishedAt: new Date(Date.UTC(2026, 11, 0)).toISOString(),
  ...extra,
});
const seen = (list, when) => d.visibleAt(list, when)?.id ?? null;
const status = (list, id, when) =>
  d.statusOf(
    list.find((x) => x.id === id),
    d.windows(list),
    when,
  );

const navidad = item("navidad", T(20), T(26));
eq(seen([navidad], at(20, 11)), null, "not seen an hour before it starts");
eq(seen([navidad], at(20)), "navidad", "seen from its first minute");
eq(seen([navidad], at(26) - 1), "navidad", "seen until its last moment");
eq(seen([navidad], at(26)), null, "gone at its end");
eq(status([navidad], "navidad", at(19)), "scheduled", "before: programado");
eq(status([navidad], "navidad", at(22)), "active", "during: activo");
eq(status([navidad], "navidad", at(27)), "finished", "after: finalizado");
for (const state of ["draft", "disabled"]) {
  const off = { ...navidad, state };
  eq(seen([off], at(22)), null, `${state}: never seen`);
  eq(status([off], "navidad", at(22)), state, `${state}: says so`);
}

const marca = item("marca", T(1));
const both = [navidad, marca];
eq(seen(both, at(10)), "marca", "the open-ended one until the next starts");
eq(seen(both, at(21)), "navidad", "then only the new one");
eq(seen(both, at(27)), null, "and the older one does not come back");
eq(status(both, "marca", at(21)), "finished", "the replaced one is finished");
const kept = d.settled(
  both.map((a) => ({ ...a })),
  at(22),
);
eq(
  kept.map((a) => [a.id, a.endsAt]),
  [["marca", T(20)]],
  "its real end is written down",
);
eq(seen(kept, at(22)), null, "so deleting its replacement does not bring it back");
eq(d.settled(both, at(10)), [], "nothing is written before it happens");
const tie = [
  item("a", T(5), null, { publishedAt: T(1) }),
  item("b", T(5), null, { publishedAt: T(2) }),
];
eq(seen(tie, at(6)), "b", "same start: the one published last");

/* Any mix of dates: never two at once, and never a return. */
let seed = 7;
const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
let two = 0;
let returned = 0;
for (let round = 0; round < 300; round += 1) {
  const list = Array.from({ length: 5 }, (_, i) => {
    const s = 1 + rnd(20);
    return item(`x${i}`, T(s), rnd(3) ? T(s + 1 + rnd(8)) : null);
  });
  const w = d.windows(list);
  const trace = [];
  for (let day = 0; day < 32; day += 1) {
    if (w.filter((x) => d.isVisible(x, at(day))).length > 1) two += 1;
    const id = seen(list, at(day));
    if (id && trace.at(-1) !== id) trace.push(id);
  }
  if (new Set(trace).size !== trace.length) returned += 1;
}
eq(two, 0, "never two visible at once (300 random calendars)");
eq(returned, 0, "never one that comes back (300 random calendars)");

/* --------------------------------------------------------------- conflicts */
const told = (c, others, now) => {
  const r = d.consequences({ id: "nuevo", ...c }, others, now);
  return {
    ends: r.ends.map((e) => `${e.id}@${e.at.slice(8, 10)}${e.never ? " never" : ""}`),
    by: r.endedBy ? `${r.endedBy.id}@${r.endedBy.at.slice(8, 10)}` : null,
  };
};
eq(told({ startsAt: T(10), endsAt: T(15) }, [navidad], at(5)), { ends: [], by: null }, "no clash");
eq(
  told({ startsAt: T(10), endsAt: null }, both, at(5)),
  { ends: ["marca@10"], by: "navidad@20" },
  "ends the current one, and the next one ends it",
);
eq(
  told({ startsAt: null, endsAt: T(12) }, both, at(5)),
  { ends: ["marca@05"], by: null },
  "published now: the current one ends now",
);
eq(
  told({ startsAt: T(20), endsAt: T(22) }, [navidad], at(5)),
  { ends: ["navidad@20 never"], by: null },
  "same start: the other one never appears",
);
eq(
  told({ startsAt: T(28), endsAt: null }, [navidad], at(27)),
  { ends: [], by: null },
  "a finished one is not a conflict",
);
ok(
  d.conflictKey(d.consequences({ id: "n", startsAt: null, endsAt: null }, both, at(5))) !==
    d.conflictKey(d.consequences({ id: "n", startsAt: null, endsAt: null }, [], at(5))),
  "what was accepted names the conflicts it accepted",
);

/* ------------------------------------------------------------------- links */
const site = {
  hosts: ["neogen.example"],
  isPage: (p) => ["/", "/productos", "/productos/semaglutide"].includes(p),
};
const link = (raw) => {
  const r = d.cleanLink(raw, site);
  return r.ok ? r.href : r.reason;
};
for (const [raw, want] of [
  ["", ""],
  ["/productos", "/productos"],
  ["/es/productos/", "/productos"],
  ["/en/productos?orden=precio#lista", "/productos?orden=precio#lista"],
  ["https://neogen.example/es", "/"],
  ["https://neogen.example/es/productos/semaglutide", "/productos/semaglutide"],
  ["/no-existe", "link_unknown_page"],
  ["/ops/pedidos", "link_unknown_page"],
  ["/checkout", "link_unknown_page"],
  ["/productos/../ops", "link_unknown_page"],
  ["https://www.instagram.com/neogen", "https://www.instagram.com/neogen"],
  ["instagram.com/neogen", "https://instagram.com/neogen"],
  ["http://otro.com", "link_unsafe"],
  ["javascript:alert(1)", "link_unsafe"],
  ["JaVaScRiPt:alert(1)", "link_unsafe"],
  ["data:text/html,x", "link_unsafe"],
  ["mailto:a@b.co", "link_unsafe"],
  ["//otro.com", "link_unsafe"],
  ["https://neogen.example@otro.com", "link_unsafe"],
  ["java\nscript:alert(1)", "link_invalid"],
  ["/\\otro.com", "link_invalid"],
  ["https://localhost/x", "link_invalid"],
  ["hola", "link_invalid"],
]) {
  eq(link(raw), want, `link ${JSON.stringify(raw)}`);
}

/* ------------------------------------------------------------------- words */
eq(
  d.cleanText("  Feliz\u0000  año\u202e \n nuevo "),
  "Feliz año nuevo",
  "a title is one plain line",
);
eq(
  d.cleanText("Uno \r\n\r\n\r\n\r\nDos\nTres", true),
  "Uno\n\nDos\nTres",
  "a message keeps its breaks",
);
eq(d.paragraphs("Uno\n\nDos\nTres"), [["Uno"], ["Dos", "Tres"]], "paragraphs and lines");

const content = {
  layout: "cover",
  title: "Feliz año",
  message: "Gracias.",
  ctaLabel: "Ver catálogo",
  ctaHref: "/productos",
  imageAlt: "Un vial",
  image: { id: "im_1234567890abcdef", width: 1760, height: 1100, tone: "#132e6e" },
  en: null,
};
eq(d.missing(content), {}, "complete");
eq(d.missing({ ...content, title: "" }), { title: "title_missing" }, "needs a title");
eq(
  d.missing({ ...content, imageAlt: "" }),
  { imageAlt: "alt_missing" },
  "a picture needs its words",
);
eq(d.missing({ ...content, ctaHref: "" }), { ctaHref: "link_missing" }, "a button needs a place");
eq(
  d.missing({ ...content, ctaLabel: "" }),
  { ctaLabel: "label_missing" },
  "a place needs a button",
);
eq(
  d.missing({ ...content, layout: "text", image: null, imageAlt: "", message: "" }),
  { message: "message_missing" },
  "a title alone is not an announcement",
);
eq(d.missing({ ...content, message: "" }), {}, "over a photograph, it is");
eq(
  d.missing({ ...content, image: null, imageAlt: "" }),
  { image: "image_missing" },
  "a cover needs its photograph",
);
const alone = { ...content, layout: "photo", title: "", message: "", ctaLabel: "" };
eq(d.missing(alone), {}, "a photograph alone needs no words, nor a button to lead somewhere");
eq(d.missing({ ...alone, ctaHref: "" }), {}, "nor to lead anywhere");
eq(d.missing({ ...alone, image: null }), { image: "image_missing" }, "only the photograph");
eq(d.missing({ ...alone, imageAlt: "" }), { imageAlt: "alt_missing" }, "and what it shows");
const en = {
  title: "Happy New Year",
  message: "Thank you.",
  ctaLabel: "See it",
  imageAlt: "A vial",
};
eq(
  d.missing({ ...content, en: { ...en, message: "" } }),
  { en: "en_incomplete" },
  "half a translation",
);

const view = (locale, over = {}) =>
  d.publicView({ id: "an_x", edition: 1, name: "INTERNO", content, ...over }, locale);
ok(!JSON.stringify(view("es")).includes("INTERNO"), "the internal name never leaves the panel");
eq(view("en").lang, "es", "without a translation the English site says it is Spanish");
eq(view("en", { content: { ...content, en } }).title, "Happy New Year", "with one, it is English");
eq(
  view("es", { content: { ...content, title: "Feliz año nuevo" } }).key,
  view("es").key,
  "fixing a typo does not show it again",
);
{
  const photo = { ...content, layout: "photo", en: { ...en, imageAlt: "" } };
  const shown = view("es", { content: photo });
  eq(
    [shown.title, shown.message, shown.ctaLabel, shown.ctaHref, shown.imageAlt],
    ["", "", "", "/productos", "Un vial"],
    "a photograph alone sends no words, only where it leads and what it shows",
  );
  eq(view("en", { content: photo }).imageAlt, "Un vial", "its description falls back to Spanish");
  eq(view("en", { content: { ...photo, en } }).imageAlt, "A vial", "or is in English");
  eq(view("es", { content: { ...content, layout: "text" } }).image, null, "words alone, no photo");
}
ok(view("es", { edition: 2 }).key !== view("es").key, "asking to show it again does");

/* ----------------------------------------------------------------- effects */
eq(d.readEffects([]), [], "none is an answer");
eq(
  d.readEffects(["snow:home", "confetti:window", "snow:both"]),
  [
    { id: "confetti", place: "window" },
    { id: "snow", place: "both" },
  ],
  "each once, in the list's order, with the last place chosen",
);
for (const bad of [
  "rain:home",
  "snow",
  "snow:",
  "snow:checkout",
  "snow:home:x",
  "__proto__:home",
]) {
  eq(d.readEffects(["confetti:home", bad]), null, `"${bad}" is not an effect and a place`);
}
{
  const effects = [
    { id: "confetti", place: "window" },
    { id: "snow", place: "both" },
    { id: "hearts", place: "home" },
  ];
  const shown = view("es", { content: { ...content, effects } });
  eq(
    shown.effects,
    { window: ["confetti", "snow"], home: ["snow", "hearts"] },
    "each effect only where it was asked for",
  );
  eq(view("es").effects, { window: [], home: [] }, "one saved before effects has none");
  eq(shown.key, view("es").key, "adding effects does not show the window again");
}

/* ------------------------------------------------------------------- where */
const { routes, checkoutSegments } = await import("../src/config/routes.ts");
for (const path of [
  routes.home,
  routes.products,
  routes.product("reta"),
  routes.area("x"),
  routes.research,
  routes.compound("bpc157"),
  routes.peptides,
  routes.faq,
]) {
  ok(d.mayAppearOn(path), `may appear on ${path}`);
}
for (const path of [
  routes.cart,
  routes.checkout,
  ...Object.keys(checkoutSegments).map((step) => routes.checkoutStep(step)),
  routes.orderPayment("NG-1"),
  routes.orderConfirmation("NG-1"),
  routes.orderStatus("NG-1"),
  routes.orderAccess("NG-1"),
  routes.orderLookup,
  routes.policy("terminos"),
  "/ops",
  "/productos-nuevos",
  "/una-pagina-futura",
]) {
  ok(!d.mayAppearOn(path), `never on ${path}`);
}

/* ------------------------------------------------------------------ closed */
const browser = (over = {}) => {
  const kept = new Map();
  globalThis.window = {
    localStorage: {
      getItem: (k) => kept.get(k) ?? null,
      setItem: (k, v) => void kept.set(k, v),
      ...over,
    },
  };
  return kept;
};
const stored = browser();
ok(d.mayShow("an_a.1"), "one never closed here is shown");
d.rememberClosed("an_a.1");
ok(!d.mayShow("an_a.1"), "closed once, it does not come back");
ok(d.mayShow("an_a.2"), "unless an operator asks to show it again");
d.rememberClosed("an_b.1");
ok(!d.mayShow("an_a.1"), "closing another does not forget the first");
for (let i = 0; i < 200; i += 1) d.rememberClosed(`an_${i}.1`);
ok([...stored.values()][0].length < 2000, "the list does not grow for ever");
for (const broken of ["{", "null", '{"a":1}', "[1,2]"]) {
  for (const k of stored.keys()) stored.set(k, broken);
  ok(d.mayShow("an_a.1"), `unreadable storage starts over: ${broken}`);
}
const refuse = () => {
  throw new Error("blocked");
};
browser({ setItem: refuse });
ok(!d.mayShow("an_a.1"), "a browser that cannot remember is not asked every page");
browser({ getItem: refuse });
ok(!d.mayShow("an_a.1"), "nor one that blocks storage altogether");
d.rememberClosed("an_a.1");
delete globalThis.window;

/* ---------------------------------------------------------------- pictures */
const { prepareImage } = await import("../src/server/announcementImage.ts");
const flat = (width, height) =>
  sharp({ create: { width, height, channels: 3, background: "#2459d3" } });
const photo = await flat(2400, 1500)
  .withExif({ IFD0: { Copyright: "SECRETO-GPS" } })
  .jpeg()
  .toBuffer();
ok(photo.includes("SECRETO-GPS"), "(the test photo does carry hidden data)");
const made = await prepareImage(Buffer.concat([photo, Buffer.from("<script>alert(1)</script>")]));
ok(made.ok, "a photograph is accepted");
eq([made.image.width, made.image.height], [1760, 1100], "reduced, with its proportions");
eq(
  made.image.files.map((f) => f.width),
  d.widthsFor(1760),
  "one file per size",
);
for (const f of made.image.files) {
  const meta = await sharp(f.webp).metadata();
  eq(
    [meta.format, meta.width, meta.exif],
    ["webp", f.width, undefined],
    `${f.width}: a clean WebP`,
  );
  ok(!Buffer.from(f.webp).includes("<script>"), `${f.width}: nothing rides along`);
}
/* The colour under the words: whatever is uploaded, they can be read on it. */
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
for (const c of ["#ffffff", "#000000", "#2459d3", "#c66a10", "#808080", "#b0b0b0", "#e8d5b5"]) {
  const { image } = await prepareImage(
    await sharp({ create: { width: 800, height: 600, channels: 3, background: c } })
      .png()
      .toBuffer(),
  );
  const words = d.isLight(image.tone) ? [20, 20, 20] : [250, 249, 246];
  ok(
    /^#[0-9a-f]{6}$/.test(image.tone) && d.contrast(rgb(image.tone), words) >= 11,
    `${c} gives ${image.tone}, which its words stand out on`,
  );
}
const turned = await prepareImage(
  await flat(1600, 1000).withMetadata({ orientation: 6 }).jpeg().toBuffer(),
);
eq([turned.image.width, turned.image.height], [1000, 1600], "a phone's photo is stood upright");
const small = await prepareImage(await flat(900, 700).png().toBuffer());
eq(
  small.image.files.map((f) => f.width),
  [640, 900],
  "a smaller one is never enlarged",
);
const refused = async (bytes) => (await prepareImage(bytes)).reason;
eq(await refused(await flat(500, 400).png().toBuffer()), "image_small", "too small");
eq(
  await refused(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900"/>')),
  "image_type",
  "no SVG",
);
eq(await refused(await flat(900, 900).gif().toBuffer()), "image_type", "no GIF");
eq(await refused(Buffer.from("no soy una foto")), "image_broken", "not a picture");
eq(await refused(photo.subarray(0, 900)), "image_broken", "a file cut short");

/* ------------------------------------------------------------- both stores */
const { memoryAnnouncementStore } = await import("../src/domain/announcement/adapters/memory.ts");
const { createPostgresAnnouncementStore } =
  await import("../src/domain/announcement/adapters/postgres.ts");
const { PGlite } = await import("@electric-sql/pglite");
const db = new PGlite();
const migration = readFileSync(
  path.resolve(import.meta.dirname, "../db/migrations/004_announcements.sql"),
  "utf8",
);
await db.exec(migration);
await db.exec(migration);
passed += 1; /* the migration runs twice without harm */
const over = (c) => ({
  query: async (text, params) => ({ rows: (await c.query(text, params ? [...params] : [])).rows }),
});
const sql = { ...over(db), transaction: (fn) => db.transaction((tx) => fn(over(tx))) };

const base = {
  id: "an_1234567890abcdef",
  name: "Año nuevo",
  state: "draft",
  content,
  startsAt: null,
  endsAt: null,
  publishedAt: null,
  edition: 1,
  version: 1,
  createdAt: T(1),
  updatedAt: T(1),
  updatedBy: "sofia",
};
for (const [name, store] of [
  ["memory", memoryAnnouncementStore],
  ["postgres", createPostgresAnnouncementStore(sql)],
]) {
  const image = { ...made.image, id: content.image.id, createdAt: T(1) };
  await store.saveImage(image);
  await store.saveImage({ ...made.image, id: "im_huerfana00000000", createdAt: T(1) });
  eq(await store.image(image.id), content.image, `${name}: a picture's size`);
  const file = await store.imageFile(image.id, 640);
  eq(file?.length, image.files[0].webp.length, `${name}: a picture's bytes`);
  eq(await store.imageFile(image.id, 641), null, `${name}: a size that was not made`);

  eq(await store.create(base), true, `${name}: created`);
  eq(await store.create(base), false, `${name}: the same form twice creates one`);
  eq(await store.get(base.id), base, `${name}: reads back what was written`);
  const pub = { ...base, state: "published", startsAt: T(20), publishedAt: T(2), updatedAt: T(2) };
  eq(await store.update(pub), true, `${name}: saved`);
  eq(await store.update({ ...pub, name: "otro" }), false, `${name}: an old page cannot overwrite`);
  eq(await store.get(base.id), { ...pub, version: 2 }, `${name}: the first save stands`);

  eq(await store.sweepImages(T(0)), 0, `${name}: a picture just uploaded is kept`);
  eq(await store.sweepImages(T(3)), 1, `${name}: an unused picture is deleted`);
  ok(await store.image(image.id), `${name}: one in use is not`);
  eq(await store.imageFile("im_huerfana00000000", 640), null, `${name}: nor are its files left`);
  await store.remove(base.id);
  eq(await store.list(), [], `${name}: deleted`);
}

if (failures.length > 0) {
  console.error(`announcements: ${failures.length} failed, ${passed} passed`);
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}
console.log(`announcements: ${passed} assertions passed`);
