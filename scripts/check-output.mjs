/**
 * PRODUCTION OUTPUT CHECKS.
 *
 * Reads what the build actually emits, because the risks here are not
 * expressible in the source: a placeholder reaches a customer through rendered
 * text, and a supplier's name reaches the public through a bundle, not through
 * a variable. Both have happened, so both are asserted.
 *
 *   node scripts/check-output.mjs            # after `next build`
 *   npm run check:output
 *
 * Set CHECK_ORIGIN to audit a running server instead of the build directory.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { publicAreaOverview } from "../src/content/areas/index.ts";
import { lineIds, recordSlugs } from "../src/content/compendium.ts";
import { STUDIED_FOR } from "../src/content/overview/index.ts";
import { BATCH_7_PLAIN_SUMMARIES, PLAIN_SUMMARIES_IN_SHOP } from "../src/content/review.ts";
import { areaResearch, researchReferenceIndex } from "../src/content/research.ts";
import { publishedProducts } from "../src/data/catalog/index.ts";
import { productsInArea, publicAreas } from "../src/data/discovery/index.ts";
import { relatedAreas } from "../src/domain/discovery/index.ts";
import { publicEvidenceIndex, resolveEvidence } from "../src/domain/quality/index.ts";

const OUT = ".next";
const failures = [];
const fail = (what, detail) => failures.push(`${what}: ${detail}`);

/* ------------------------------------------------------------------ files */

function walk(dir, match) {
  const found = [];
  const visit = (d) => {
    let entries;
    try {
      entries = readdirSync(d, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const full = path.join(d, e.name);
      if (e.isDirectory()) visit(full);
      else if (match.test(e.name)) found.push(full);
    }
  };
  visit(dir);
  return found;
}

const htmlFiles = walk(path.join(OUT, "server", "app"), /\.html$/);
const clientAssets = [
  ...walk(path.join(OUT, "static"), /\.(js|css|json|map)$/),
  ...walk(path.join(OUT, "server", "app"), /\.(html|rsc|json)$/),
  /* Prerendered route handlers (the compendium's Quick Record JSON) are
     emitted as `.body`; the browser fetches them like any asset. */
  ...walk(path.join(OUT, "server", "app", "api"), /\.body$/),
];

if (htmlFiles.length === 0) fail("no prerendered HTML found", `run \`next build\` first (${OUT})`);

/* ----------------------------------------------- 1. supplier confidentiality
 *
 * The supplier document is a private internal reference. None of its
 * identifying detail — the company, its people, its channels, its codes or its
 * wholesale cost — may appear in anything the browser can fetch.
 */
const SUPPLIER_TERMS = [
  "ERP Price list",
  "10kits",
  "50kits",
  "100kits",
  "kits+",
  "Cat.No",
  "SUPPLIER_",
  "references/private",
];

/* Supplier catalogue codes: distinctive enough to prove a leak, and they are
   deliberately never emitted by the importer. */
const SUPPLIER_CODES =
  /\b(RT(?:5|10|15|20|30|40|60)|BBG70|KL80|CU(?:50|100)|CND(?:5|10)|CP(?:10|20)|ADA(?:5|10)|LC1201|B1201|FST 344|HHB)\b/;

for (const file of clientAssets) {
  const text = readFileSync(file, "utf8");
  for (const term of SUPPLIER_TERMS) {
    if (text.includes(term)) fail("supplier term in public output", `"${term}" in ${file}`);
  }
  const code = text.match(SUPPLIER_CODES);
  if (code) fail("supplier catalogue code in public output", `"${code[0]}" in ${file}`);
}

/* ------------------------------------------- 1b. the plain summaries' place
 *
 * While they are held, nowhere; once approved, in Research and the JSON that
 * its quick view and its search read, and outside it only if the shop is
 * switched on.
 */
if (!PLAIN_SUMMARIES_IN_SHOP || BATCH_7_PLAIN_SUMMARIES !== "approved") {
  const sentences = Object.values(STUDIED_FOR).flatMap((e) => [e.text.es, e.text.en]);
  const inResearch =
    /[\\/](investigacion(\.(html|rsc|segments)|[\\/])|api[\\/](compendio|preguntas)[\\/])/;
  /* The prototypes are for review, and may show them everywhere but on the public site. */
  const review = process.env.VERCEL_ENV !== "production" && /[\\/]investigacion\.lab/;
  for (const file of clientAssets) {
    if (BATCH_7_PLAIN_SUMMARIES === "approved" && inResearch.test(file)) continue;
    if (review && review.test(file)) continue;
    const text = readFileSync(file, "utf8")
      .replace(/&#x27;/g, "'")
      .replace(/&amp;/g, "&");
    const found = sentences.find((sentence) => text.includes(sentence));
    if (found) fail("a plain summary outside its place", `"${found.slice(0, 60)}…" in ${file}`);
  }
}

/* ------------------------------------------------- 2. prototype language
 *
 * Only what a reader can SEE: scripts, styles and attributes are stripped
 * first, so an internal marker in a comment or a class name is not a failure
 * while the same word in body text is.
 */
/*
 * Two classes of marker, matched differently.
 *
 * CODE MARKERS are conventionally upper-case and must stay case-SENSITIVE.
 * Matching /todo/i against Spanish prose is a false positive waiting to
 * happen, and it happened: "Todo el catálogo" — the catalogue's own "everything"
 * link — tripped a TODO on eight discovery-area pages.
 *
 * PROSE PHRASES are written by people and may be capitalised any way, so they
 * stay case-insensitive.
 */
const CODE_MARKERS = /\b(PLACEHOLDER|TODO|FIXME|TBD|XXX)\b/g;
const PROSE_MARKERS =
  /(COMING SOON|under construction|en construcci[oó]n|[Pp]or definir|pendientes? de verificaci[oó]n|pending verification|lorem ipsum)/gi;

/*
 * NO "PENDING" ALLOWANCE ANY MORE.
 *
 * There used to be one: a document ledger's "Estado — Pendiente de
 * verificación" and a register column headed "Documentación". Phase 11 retired
 * both — a trust surface now shows a resolved document or a deliberate
 * no-evidence state, never a pending one — so the phrase is a failure
 * everywhere a reader can see it.
 */
const visibleText = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z]+;|&#\d+;/gi, " ")
    .replace(/\s+/g, " ");

for (const file of htmlFiles) {
  const text = visibleText(readFileSync(file, "utf8"));
  for (const pattern of [CODE_MARKERS, PROSE_MARKERS]) {
    for (const match of text.matchAll(pattern)) {
      const around = text.slice(Math.max(0, match.index - 60), match.index + match[0].length + 60);
      fail(
        "prototype language visible to a reader",
        `"${match[0]}" in ${file} — …${around.trim()}…`,
      );
    }
  }
}

/* ------------------------------------------- 3. server data in the browser
 *
 * The catalogue and the price map are SERVER data. They are large, they change
 * with every import run, and nothing in the browser needs them: a client
 * island receives the handful of values it renders as props.
 *
 * This has regressed twice, both times through an innocuous-looking import —
 * a media resolver that needed the registry, and `ORDER_LIMITS` sitting in the
 * same barrel as the prices. Neither showed up in a type error or a lint
 * warning; both shipped 85 products to every visitor.
 */
const SERVER_ONLY_MARKERS = [
  /* A variant id: only ever produced by the generated catalogue. */
  "semaglutide-5mg",
  "generatedProducts",
  "PRICES",
  /* The discovery assignment map — server-side merchandising data. */
  "owner-confirmed",
];

for (const file of walk(path.join(OUT, "static"), /\.js$/)) {
  const text = readFileSync(file, "utf8");
  for (const marker of SERVER_ONLY_MARKERS) {
    if (text.includes(marker)) {
      fail(
        "server-only data in a client bundle",
        `"${marker}" in ${file} — a client component is importing a data barrel; ` +
          `import the leaf module (e.g. @/data/commerce/limits) instead`,
      );
    }
  }
}

/*
 * THE PANEL'S INVENTED NUMBERS. The preview of the small notices makes up
 * orders and visitors to show the design. Its file belongs to the panel, and no
 * page of the shop may so much as download it.
 */
{
  const invented = walk(path.join(OUT, "static"), /\.js$/).filter((file) =>
    readFileSync(file, "utf8").includes("sim.viewers"),
  );
  if (invented.length === 0) {
    fail("simulated notices", "their file was not found: this check would prove nothing");
  }
  const names = invented.map((file) => path.basename(file));
  for (const file of htmlFiles) {
    const html = readFileSync(file, "utf8");
    for (const name of names) {
      if (html.includes(name)) fail("simulated notices in the shop", `${file} loads ${name}`);
    }
  }
}

/* --------------------------------------------------- 4. environment leakage
 *
 * Only `NEXT_PUBLIC_*` is meant to reach the client. Anything else in a client
 * bundle is a server value that escaped.
 */
const ENV_LEAK = /process\.env\.(?!NEXT_PUBLIC_)([A-Z][A-Z0-9_]{3,})/g;
for (const file of walk(path.join(OUT, "static"), /\.js$/)) {
  const text = readFileSync(file, "utf8");
  for (const m of text.matchAll(ENV_LEAK)) {
    if (["NODE_ENV", "TURBOPACK", "NEXT_RUNTIME"].includes(m[1])) continue;
    fail("non-public env var referenced in a client bundle", `${m[1]} in ${file}`);
  }
}

/* ------------------------------------------- 5. checkout & policy surfaces
 *
 * Both checked against what the build emitted rather than against the source.
 *
 * POLICIES. The four approved texts exist in both languages, and no other
 * policy does. A missing one would leave the checkout asking for consent to a
 * page that 404s; an extra one would be a legal document published without
 * approval — the failure `content/policies.ts` is shaped to prevent. None may
 * carry the draft notice's `noindex`.
 *
 * CHECKOUT. The flow is `force-dynamic`, so no HTML should be emitted for it
 * either. If a future change reintroduces prerendering, the page must at
 * least carry `noindex` — a cached checkout step is a customer's address
 * served to whoever asks next.
 */
const POLICY_PAGES = ["es", "en"].flatMap((locale) =>
  ["terminos", "privacidad", "envios", "devoluciones"].map((slug) => `${locale}/${slug}`),
);
const publishedPolicies = new Set();
for (const file of htmlFiles) {
  const policyPage = /[\\/](es|en)[\\/]politicas[\\/]([^\\/]+)\.html$/.exec(file);
  if (policyPage) {
    const page = `${policyPage[1]}/${policyPage[2]}`;
    publishedPolicies.add(page);
    if (!POLICY_PAGES.includes(page)) fail("an unapproved policy page was published", file);
    if (/<meta name="robots" content="[^"]*noindex/.test(readFileSync(file, "utf8"))) {
      fail("an approved policy page is still marked as a draft", file);
    }
  }
  if (/[\\/]checkout[\\/]/.test(file)) {
    const html = readFileSync(file, "utf8");
    if (!/<meta name="robots" content="[^"]*noindex/.test(html)) {
      fail("a checkout page was prerendered without noindex", file);
    }
  }
}
for (const page of POLICY_PAGES) {
  if (!publishedPolicies.has(page)) fail("an approved policy page is missing", page);
}

/* ------------------------------ 6. the payment SDK loads in one place only
 *
 * Mercado Pago's SDK is loaded by exactly one client island — the card form
 * on the payment step (`MercadoPagoCardForm`, marked `data-payment-island`).
 * It must not appear in any other client asset or in any prerendered HTML:
 * a processor's script on the homepage or a product page would be sending
 * every visitor's presence to a third party with no payment to take.
 *
 * No OTHER processor's SDK may appear anywhere — Mercado Pago is the only
 * integrated provider.
 */
const MERCADOPAGO_SDK = "sdk.mercadopago.com";
const OTHER_SDKS = [
  "js.stripe.com",
  "mercadopago.min.js",
  "js.clip.mx",
  "conekta.js",
  "openpay",
  "paypal.com/sdk",
];
let sdkAssets = 0;
for (const file of [...clientAssets, ...htmlFiles]) {
  const text = readFileSync(file, "utf8");
  for (const sdk of OTHER_SDKS) {
    if (text.includes(sdk))
      fail("a non-integrated payment SDK is in the output", `"${sdk}" in ${file}`);
  }
  if (text.includes(MERCADOPAGO_SDK)) {
    if (file.endsWith(".html")) {
      fail("the Mercado Pago SDK is referenced by prerendered HTML", file);
    } else if (!text.includes("data-payment-island")) {
      fail("the Mercado Pago SDK is referenced outside the payment island", file);
    } else {
      sdkAssets += 1;
    }
  }
}
if (sdkAssets > 1)
  fail("the Mercado Pago SDK must live in one client chunk", `${sdkAssets} chunks`);

/* --------------------------------------------- 7. trust states are real
 *
 * Every visible quality state carries `data-evidence-state`, and the resolver
 * is the only thing that can produce one. So the number of those attributes in
 * the built product pages must equal the number of states the resolver
 * produces for the real registries, in both locales. Today that is zero — and
 * a badge rendered by any other means would make it non-zero.
 */
const expectedStates =
  publishedProducts.reduce((n, product) => {
    const evidence = resolveEvidence(product);
    return (
      n +
      [...evidence.product, ...evidence.presentations.flatMap((p) => p.records)].reduce(
        (m, record) => m + record.states.length,
        0,
      )
    );
  }, 0) * 2;
let renderedStates = 0;
for (const file of htmlFiles) {
  renderedStates += (readFileSync(file, "utf8").match(/data-evidence-state=/g) ?? []).length;
}
if (renderedStates !== expectedStates) {
  fail(
    "rendered quality states do not match the evidence resolver",
    `${renderedStates} rendered, ${expectedStates} resolved — a state reached a page without a document`,
  );
}

/* ---------------------------------------- 7b. area pages follow their data
 *
 * A discovery area page renders a section exactly when its derivation returns
 * something. Read back from the build, in both locales: a context, research or
 * evidence section that appears with no source behind it — or a related section
 * that silently vanished — fails here. The area ledger's
 * states are counted against the resolver separately from the product pages.
 */
for (const area of publicAreas()) {
  const items = productsInArea(area.id);
  const expected = {
    "area-context": ["es", "en"].some((l) => publicAreaOverview(area.id, l) !== null),
    "area-compounds": true,
    "area-research": areaResearch(area.id).length > 0,
    "area-evidence": publicEvidenceIndex(items).length > 0,
    "area-related": relatedAreas(area.id).length > 0,
    "area-continue": true,
  };
  const expectedStates = publicEvidenceIndex(items).reduce((n, r) => n + r.states.length, 0);
  for (const locale of ["es", "en"]) {
    const file = htmlFiles.find((f) =>
      new RegExp(`[\\\\/]${locale}[\\\\/]productos[\\\\/]area[\\\\/]${area.slug}\\.html$`).test(f),
    );
    if (!file) {
      fail("public area page was not prerendered", `${locale}/${area.slug}`);
      continue;
    }
    const html = readFileSync(file, "utf8");
    for (const [id, shouldRender] of Object.entries(expected)) {
      const rendered = html.includes(`id="${id}"`);
      if (rendered !== shouldRender) {
        fail(
          "area section does not follow its data",
          `${locale}/${area.slug} #${id} ${rendered ? "rendered" : "missing"}, derivation says ${shouldRender}`,
        );
      }
    }
    const states = (html.match(/data-area-evidence-state=/g) ?? []).length;
    if (states !== expectedStates) {
      fail(
        "area evidence states do not match the resolver",
        `${locale}/${area.slug}: ${states} rendered, ${expectedStates} resolved`,
      );
    }
    /* No area-level trust claim may be printed, whatever the registries hold. */
    for (const phrase of [
      /verificad[oa] por janoshik en (toda|el área)|area (is )?janoshik.verified/i,
      /≥\s*\d+\s*%/,
    ]) {
      if (phrase.test(html))
        fail("area page prints an aggregate trust claim", `${locale}/${area.slug} ${phrase}`);
    }
  }
}

/* ------------------------------------------- 7d. the knowledge system
 *
 * A compound record exists exactly for the compounds with a sourced profile in
 * both locales, and a research line exactly for the lines a sourced statement
 * backs. Read back from the build: every expected page was emitted, no other
 * record or line page was, and no page anywhere links a record or a line that
 * does not exist. The compendium's server-rendered index lists every
 * published compound, so the archive is complete before any JavaScript runs.
 */
{
  const records = new Set(recordSlugs());
  const lines = new Set(lineIds());
  for (const locale of ["es", "en"]) {
    const under = (segment) =>
      htmlFiles
        .map((f) =>
          f.match(
            new RegExp(
              `[\\\\/]${locale}[\\\\/]investigacion[\\\\/]${segment}[\\\\/]([^\\\\/]+)\\.html$`,
            ),
          ),
        )
        .filter(Boolean)
        .map((m) => m[1]);
    const builtRecords = new Set(under("compuestos"));
    const builtLines = new Set(under("lineas"));
    for (const slug of records) {
      if (!builtRecords.has(slug)) fail("a record was not prerendered", `${locale}/${slug}`);
    }
    for (const slug of builtRecords) {
      if (!records.has(slug))
        fail("a record page exists without a sourced profile", `${locale}/${slug}`);
    }
    for (const id of lines) {
      if (!builtLines.has(id)) fail("a research line was not prerendered", `${locale}/${id}`);
    }
    for (const id of builtLines) {
      if (!lines.has(id)) fail("a line page exists with no sourced compound", `${locale}/${id}`);
    }
    for (const page of ["compuestos", "lineas", "glosario", "manejo", "empezar"]) {
      if (
        !htmlFiles.some((f) =>
          new RegExp(`[\\\\/]${locale}[\\\\/]investigacion[\\\\/]${page}\\.html$`).test(f),
        )
      ) {
        fail("a knowledge page was not prerendered", `${locale}/investigacion/${page}`);
      }
    }
    const compendium = htmlFiles.find((f) =>
      new RegExp(`[\\\\/]${locale}[\\\\/]investigacion[\\\\/]compuestos\\.html$`).test(f),
    );
    if (compendium) {
      const html = readFileSync(compendium, "utf8");
      for (const product of publishedProducts) {
        if (!html.includes(`id="compound-${product.slug}"`)) {
          fail("the compendium's server HTML is missing a compound", `${locale}/${product.slug}`);
        }
      }
    }
  }
  /* The Quick Record JSON: one per published compound and locale, a record
     exactly where a record page exists, every citation resolving inside it,
     documentation counts equal to what the quality resolver says. */
  for (const locale of ["es", "en"]) {
    for (const product of publishedProducts) {
      const file = path.join(
        OUT,
        "server",
        "app",
        "api",
        "compendio",
        locale,
        `${product.slug}.body`,
      );
      let data;
      try {
        data = JSON.parse(readFileSync(file, "utf8"));
      } catch {
        fail("a Quick Record was not prerendered", `${locale}/${product.slug}`);
        continue;
      }
      const where = `${locale}/${product.slug}`;
      if ((data.record !== null) !== records.has(product.slug))
        fail("a Quick Record's science does not follow its record page", where);
      if (data.record) {
        const n = data.record.sources.length;
        for (const s of data.record.statements) {
          if (s.citations.length === 0)
            fail("a Quick Record statement has no citation", `${s.id} in ${where}`);
          if (s.citations.some((c) => c < 1 || c > n))
            fail("a Quick Record citation does not resolve", `${s.id} in ${where}`);
        }
      }
      if (data.docs.product !== resolveEvidence(product).product.length)
        fail("a Quick Record's documentation count is not the resolver's", where);
    }
  }

  /* No dead links into the archive, from any page. */
  for (const file of htmlFiles) {
    const html = readFileSync(file, "utf8");
    for (const m of html.matchAll(/href="\/(?:es|en)\/investigacion\/compuestos\/([^"#?/]+)/g)) {
      if (!records.has(m[1]))
        fail("a page links a record that does not exist", `${m[1]} in ${file}`);
    }
    for (const m of html.matchAll(/href="\/(?:es|en)\/investigacion\/lineas\/([^"#?/]+)/g)) {
      if (!lines.has(m[1]))
        fail("a page links a research line that does not exist", `${m[1]} in ${file}`);
    }
  }
}

/* ------------------------------------------- 7c. the design preview never ships
 *
 * `…/area/<slug>/vista-previa` renders SAMPLE context, research and evidence
 * for design review, in development only. In production the route must not
 * exist, and neither sample marker phrase may appear in anything emitted.
 */
for (const file of htmlFiles) {
  if (/[\\/]vista-previa\.html$/.test(file)) {
    fail("the area design preview was prerendered into production", file);
  }
}
for (const file of clientAssets) {
  const text = readFileSync(file, "utf8");
  for (const phrase of ["MUESTRA FICTICIA", "FICTIONAL SAMPLE", "muestra-ficticia"]) {
    if (text.includes(phrase))
      fail("design-preview sample data in production output", `"${phrase}" in ${file}`);
  }
}

/* The documentation explorer exists only once a public document does. */
if (publicEvidenceIndex(publishedProducts).length === 0) {
  for (const file of htmlFiles) {
    if (/[\\/]investigacion[\\/]calidad/.test(file)) {
      fail("the documentation explorer was published with no public document", file);
    }
  }
}

/* The reference index exists only once a public reference is cited. */
{
  const indexFiles = htmlFiles.filter((file) => /[\\/]investigacion[\\/]referencias/.test(file));
  const cited = researchReferenceIndex().length;
  if (cited === 0 && indexFiles.length > 0) {
    fail("the reference index was published with no cited reference", indexFiles[0]);
  }
  if (cited > 0 && indexFiles.length === 0) {
    fail("references are cited but the reference index was not published", `${cited} cited`);
  }
  /* And the hub links it exactly when it exists. */
  const linked = htmlFiles.filter((file) =>
    /href="\/(?:es|en)\/investigacion\/referencias"/.test(readFileSync(file, "utf8")),
  );
  if (cited === 0 && linked.length > 0) {
    fail("a page links the reference index while it 404s", linked.slice(0, 3).join(", "));
  }
  if (cited > 0 && linked.length === 0) {
    fail("the reference index exists but nothing links it", `${cited} cited`);
  }
}

/*
 * Private lot fields and the issuer registry stay on the server. If either
 * name appears in a browser bundle, quality data is being shipped to clients.
 */
for (const file of walk(path.join(OUT, "static"), /\.js$/)) {
  const text = readFileSync(file, "utf8");
  for (const marker of ["supplierBatchReference", "internalReference", "Janoshik Analytical"]) {
    if (text.includes(marker))
      fail("private quality data in a client bundle", `"${marker}" in ${file}`);
  }
}

/* ------------------------------------------- 7e. no `:has()` on the root
 *
 * `:root:has(…)`, `html:has(…)` or `body:has(…)` in ANY stylesheet makes Chrome
 * restyle the whole document each time an element is added anywhere. A link's
 * prefetch brings its page's CSS along, so one such rule in the checkout slows
 * the homepage. See CONVENTIONS §4.
 */
const ROOT_HAS =
  /(?<![\w.#-])(?::root|html|body)(?:\[[^\]]*\]|[.#][\w-]+|:(?!has\()[\w-]+(?:\([^()]*\))?)*:has\([^{]{0,80}/g;
for (const file of walk(path.join(OUT, "static"), /\.css$/)) {
  for (const m of readFileSync(file, "utf8").matchAll(ROOT_HAS)) {
    fail("a root-level :has() is in a shipped stylesheet", `"${m[0]}" in ${file}`);
  }
}

/* ------------------------------------------------------------- 8. canonicals
 *
 * A build that shipped with the fallback origin would publish canonical URLs
 * pointing at a developer's machine.
 */
for (const file of htmlFiles) {
  // Error and 404 pages are not indexable destinations and carry no canonical.
  if (/_(global-error|not-found)\.html$/.test(file)) continue;
  const html = readFileSync(file, "utf8");
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/);
  if (!canonical) fail("page has no canonical", file);
  else if (/localhost|127\.0\.0\.1/.test(canonical[1])) {
    fail(
      "canonical points at localhost",
      `${canonical[1]} — set NEXT_PUBLIC_SITE_URL at build time`,
    );
  }
}

/* ---------------------------------------------------------------- report */

const scanned = `${htmlFiles.length} HTML / ${clientAssets.length} client assets`;
/* ------------------------------------------- 8. no links to gated-off routes
 *
 * The documentation explorer 404s in production until a public document
 * resolves. Any page that links it before then ships a link to a 404 — the
 * homepage hub and the Research Hub both gate on `publicEvidenceIndex`, and
 * this asserts the gate actually held in what was built.
 */
{
  const explorerLinked = htmlFiles.filter((file) =>
    /href="\/(?:es|en)\/investigacion\/calidad"/.test(readFileSync(file, "utf8")),
  );
  if (publicEvidenceIndex(publishedProducts).length === 0 && explorerLinked.length > 0) {
    fail(
      "a page links the documentation explorer while it 404s",
      explorerLinked.slice(0, 3).join(", "),
    );
  }
}

/*
 * The panel's "Textos" opens a JSON file when it runs. The build leaves it out
 * of the deployed server unless `next.config.ts` names it, and everything works
 * on a laptop either way: it was missing in production until 2027-01-01.
 */
{
  const dir = path.join(OUT, "server/app/ops/contenido");
  const traces = readdirSync(dir, { recursive: true }).filter((f) => f.endsWith(".nft.json"));
  const without = traces.filter(
    (f) => !readFileSync(path.join(dir, f), "utf8").includes("effects/simple-effects.json"),
  );
  if (traces.length === 0 || without.length > 0) {
    fail("the panel's texts file is not deployed with it", without.join(", ") || dir);
  }
}

if (failures.length) {
  console.error(`\noutput check FAILED — ${failures.length} problem(s)\n`);
  for (const f of failures.slice(0, 40)) console.error(`  ${f}`);
  if (failures.length > 40) console.error(`  … and ${failures.length - 40} more`);
  console.error(`\n${scanned}\n`);
  process.exit(1);
}
console.log(`output check passed — ${scanned}`);
