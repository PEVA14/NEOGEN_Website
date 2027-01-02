/**
 * CONTENT SAFETY INVARIANTS.
 *
 * NEOGEN's content rule is that nothing appears because it "sounds right".
 * These checks enforce the parts of that rule a machine can enforce:
 *
 *   a scientific statement with no public reference     → cannot render
 *   a reference that cannot be followed to its source   → invalid
 *   copy derived from nothing, or from other copy       → cannot render
 *   dosing / administration / protocol vocabulary       → cannot render, and
 *                                                         fails the build if
 *                                                         it is in any
 *                                                         dictionary string
 *   a dose field in the content model                   → does not exist
 *   the research connection                             → resolves both ways
 *   notifications                                       → provider-independent,
 *                                                         idempotent, never
 *                                                         able to fail an order
 *
 *   npm run check:content
 */
import { readFileSync } from "node:fs";

import {
  CONTENT_CLASS_LETTER,
  FORBIDDEN_PUBLIC_TERMS,
  forbiddenTermIn,
  isPublishable,
} from "../src/content/lifecycle.ts";
import {
  AREA_OVERVIEWS,
  areaCitedReferenceIds,
  auditAreaOverviews,
  publicAreaOverview,
} from "../src/content/areas/index.ts";
import {
  auditOverviews,
  citedReferenceIds,
  OVERVIEWS,
  promotionalTermIn,
  publicFunctions,
  publicOverview,
  publicStudiedFor,
  shopStudiedFor,
  STUDIED_FOR,
  STUDIED_FOR_MAX_WORDS,
  studiedForIssues,
} from "../src/content/overview/index.ts";
import { routes } from "../src/config/routes.ts";
import { RESEARCH_FUNCTIONS, RESEARCH_FUNCTION_GROUPS } from "../src/content/functions.ts";
import {
  isPublicReference,
  publicReferencesById,
  REFERENCES,
  referenceHref,
  validateReference,
} from "../src/content/references/index.ts";
import {
  referencesForArea,
  referencesForProduct,
  researchReferenceIndex,
} from "../src/content/research.ts";
import {
  ARTICLES,
  isPublishableBlock,
  PEPTIDE_ARTICLE,
  publicArticle,
  publicArticles,
  RESERVED_ARTICLE_SLUGS,
} from "../src/content/editorial/index.ts";
import { CHAINS, isStated, PIECES } from "../src/content/chains.ts";
import { FAQ_ENTRIES, isPublishableEntry, publicFaq, tokensIn } from "../src/content/faq/index.ts";
import {
  hasCertifications,
  isVerified,
  publicCertifications,
} from "../src/content/certifications.ts";
import { supports } from "../src/domain/fulfilment/index.ts";
import {
  GLOSSARY,
  GLOSSARY_CATEGORIES,
  isPublicTerm,
  publicGlossary,
  termsInText,
} from "../src/content/glossary/index.ts";
import {
  compoundRecord,
  hasRecord,
  lineIds,
  recordSlugs,
  relatedByLines,
  researchLine,
} from "../src/content/compendium.ts";
import { IDENTITIES, publicIdentity } from "../src/content/identity.ts";
import { HIDDEN, publishedProducts } from "../src/data/catalog/index.ts";
import { AREAS, publicAreas } from "../src/data/discovery/index.ts";
import { ATLAS_QUESTIONNAIRE } from "../src/content/atlas/questionnaire.ts";
import { fieldOf, fieldSpecOf } from "../src/domain/atlas/fields.ts";
import { SERVER_PERMISSIONS, permits } from "../src/domain/atlas/policy.ts";
import { ACTIVE_ATLAS_POLICY, GOAL_AREAS } from "../src/domain/atlas/policies/index.ts";
import { dispatch, orderPlacedMessages } from "../src/domain/notifications/index.ts";
import { noneChannel } from "../src/domain/notifications/adapters/none.ts";
import { __resetOutbox, memoryOutbox } from "../src/domain/notifications/adapters/memoryOutbox.ts";

const failures = [];
let assertions = 0;
const fail = (what, detail) => failures.push(`${what}: ${detail}`);
const eq = (actual, expected, what) => {
  assertions += 1;
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    fail(what, `expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
};
const ok = (condition, what, detail = "false") => {
  assertions += 1;
  if (!condition) fail(what, detail);
};

/* ---- lifecycle ---------------------------------------------------------- */

eq(Object.values(CONTENT_CLASS_LETTER), ["A", "B", "C", "D", "E"], "five content classes, A–E");
ok(!isPublishable({ class: "product-fact", status: "draft" }), "draft content does not render");
ok(
  !isPublishable({ class: "product-fact", status: "source-needed" }),
  "source-needed content does not render",
);
ok(
  !isPublishable({ class: "product-fact", status: "owner-review" }),
  "owner-review content does not render",
);
ok(isPublishable({ class: "product-fact", status: "approved" }), "approved product facts render");
ok(
  !isPublishable({ class: "blocked", status: "approved" }),
  "E never renders, even marked approved",
);
ok(
  !isPublishable({ class: "derived-copy", status: "approved" }),
  "D with no lineage does not render",
);
ok(
  !isPublishable({ class: "derived-copy", status: "approved", derivedFrom: [] }),
  "D with an empty lineage does not render",
);
ok(
  !isPublishable({ class: "derived-copy", status: "approved", derivedFrom: ["derived-copy"] }),
  "D derived from D does not render — copy cannot launder copy",
);
ok(
  !isPublishable({
    class: "derived-copy",
    status: "approved",
    derivedFrom: ["product-fact", "blocked"],
  }),
  "D derived from anything blocked does not render — E never becomes D",
);
ok(
  isPublishable({
    class: "derived-copy",
    status: "approved",
    derivedFrom: ["business-decision", "product-fact"],
  }),
  "D derived from A and B renders",
);

/* ---- forbidden vocabulary ---------------------------------------------- */

eq(
  forbiddenTermIn("Dosis recomendada para investigación"),
  "dosis",
  "Spanish dosing language is caught",
);
eq(
  forbiddenTermIn("INYECCIÓN subcutánea"),
  "inyec",
  "caught through case, accents and the double-c noun",
);
eq(forbiddenTermIn("inyectable"), "inyec", "the verb form is caught by the same stem");
eq(
  forbiddenTermIn("Al día siguiente, no el mismo día."),
  null,
  "the delivery promise is not dosing language",
);
eq(
  forbiddenTermIn("Reconstituir con agua bacteriostática"),
  "reconstitu",
  "reconstitution is caught",
);
eq(
  forbiddenTermIn("Administered daily"),
  "administer",
  "English administration language is caught",
);
eq(forbiddenTermIn("A 12-week cycle"), "cycle", "cycle language is caught");
eq(
  forbiddenTermIn("Estudiado en el contexto de la regulación metabólica."),
  null,
  "neutral research framing passes",
);
ok(FORBIDDEN_PUBLIC_TERMS.length >= 20, "the forbidden list covers both locales");

/*
 * NO DOSE FIELD EXISTS in the content model — checked in the source, because a
 * type is erased at runtime and "we did not add one" has to stay true.
 */
/* The area overview (Phase 12.1) is held to the same rule. */
const overviewTypes = ["src/content/overview/types.ts", "src/content/areas/types.ts"]
  .map((file) => readFileSync(file, "utf8"))
  .join("\n")
  .replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
for (const field of [
  "dose",
  "dosage",
  "administration",
  "injection",
  "cycle",
  "protocol",
  "frequency",
  "reconstitution",
  "route",
]) {
  ok(
    !new RegExp(`\\b${field}\\w*\\s*[?]?:`, "i").test(overviewTypes),
    `neither overview model has a \`${field}\` field`,
  );
}

/*
 * EVERY DICTIONARY STRING, scanned. Comments are stripped first: the
 * dictionaries document what may NOT be written, and that documentation names
 * the forbidden words.
 */
/*
 * The transactional email copy and the operations console's vocabulary are
 * customer- and operator-facing text too, held to the same list.
 */
for (const file of ["src/domain/notifications/copy.ts", "src/app/ops/copy.ts"]) {
  const source = readFileSync(file, "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
  for (const [, value] of source.matchAll(/"((?:[^"\\]|\\.)*)"/g)) {
    const term = forbiddenTermIn(value);
    if (term) fail(`forbidden vocabulary in ${file}`, `"${term}" in "${value}"`);
  }
  assertions += 1;
}

for (const locale of ["es", "en"]) {
  const source = readFileSync(`src/i18n/dictionaries/${locale}.ts`, "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
  const strings = [...source.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]);
  for (const value of strings) {
    const term = forbiddenTermIn(value);
    if (term) fail(`forbidden vocabulary in the ${locale} dictionary`, `"${term}" in "${value}"`);
  }
  assertions += 1;
  /* The specific strings Phase 11 removed must not come back. */
  for (const banned of [
    /base de datos de coa|coa database/i,
    /rutas de síntesis|synthesis routes/i,
    /por lote cuando el análisis|per lot once analysis/i,
    /*
     * Phase 12.1: no ranking language: no string may imply sales or reviews
     * nobody counted. The small notices count paid orders, and say so in
     * their own words (`domain/notices`, `check:notices`).
     */
    /más vendid|best.?sell|más popular|most popular|recomendad|recommended|favorit|top ventas|trending/i,
  ]) {
    ok(!banned.test(source), `the ${locale} dictionary does not promise ${banned}`);
  }
}

/* ---- references --------------------------------------------------------- */

const ref = (overrides) => ({
  id: "ref-fixture",
  title: "A study of something",
  authors: ["Author A", "Author B"],
  publication: "Journal",
  year: 2024,
  doi: "10.1000/fixture.1",
  pmid: null,
  url: null,
  sourceType: "journal-article",
  status: "approved",
  ...overrides,
});
const codes = (r) => validateReference(r, 2026).map((i) => i.code);

eq(codes(ref({})), [], "a complete reference validates");
eq(codes(ref({ doi: null })), ["no_identifier"], "a reference with no DOI, PMID or URL is invalid");
eq(
  codes(ref({ doi: "https://doi.org/10.1000/x" })),
  ["doi_invalid"],
  "a DOI stored as a URL is invalid",
);
eq(codes(ref({ doi: null, pmid: "PMID123" })), ["pmid_invalid"], "a non-numeric PMID is invalid");
eq(
  codes(ref({ doi: null, url: "http://example.org" })),
  ["url_invalid"],
  "a non-https URL is invalid",
);
eq(codes(ref({ year: 2031 })), ["year_invalid"], "a year in the future is invalid");
eq(codes(ref({ authors: [] })), ["missing_authors"], "a reference with no authors is invalid");
eq(codes(ref({ title: " " })), ["missing_title"], "a reference with no title is invalid");
eq(
  codes(ref({ sourceType: "blog" })),
  ["source_type_unknown"],
  "an unknown source type is invalid",
);
ok(!isPublicReference(ref({ status: "draft" })), "an unapproved reference is not public");
ok(!isPublicReference(ref({ doi: null })), "an approved but invalid reference is not public");
ok(isPublicReference(ref({})), "an approved, valid reference is public");

eq(referenceHref(ref({})), "https://doi.org/10.1000/fixture.1", "a DOI links through doi.org");
eq(
  referenceHref(ref({ doi: null, pmid: "12345678" })),
  "https://pubmed.ncbi.nlm.nih.gov/12345678/",
  "a PMID links through PubMed",
);
eq(
  referenceHref(ref({ doi: null, url: "https://example.org/a" })),
  "https://example.org/a",
  "a URL is the last resort",
);

const pool = [ref({ id: "r1" }), ref({ id: "r2", status: "draft" }), ref({ id: "r3", doi: null })];
eq(
  publicReferencesById(["r1", "r1", "r2", "r3", "missing"], pool).map((r) => r.id),
  ["r1"],
  "resolving ids keeps only public references, once each",
);

/* ---- overview: unsourced science cannot render ------------------------- */

const science = (overrides) => ({
  id: "s1",
  text: { es: "Estudiado en modelos preclínicos.", en: "Studied in preclinical models." },
  references: ["r1"],
  provenance: { class: "scientific-source", status: "approved" },
  ...overrides,
});
const overview = (overrides) => ({
  slug: "alpha",
  summary: null,
  researchContext: [],
  areasOfInvestigation: [],
  mechanismNotes: [],
  keyReferences: [],
  technicalNotes: [],
  functions: [],
  ...overrides,
});
const render = (o, locale = "es") =>
  publicOverview("alpha", locale, { overviews: { alpha: o }, references: pool });

eq(
  render(overview({ researchContext: [science({})] }))?.researchContext.length,
  1,
  "a sourced, approved statement renders",
);
eq(
  render(overview({ researchContext: [science({})] }))?.researchContext[0].references[0].id,
  "r1",
  "…with its reference",
);
eq(
  render(overview({ researchContext: [science({ references: [] })] })),
  null,
  "a statement with NO reference cannot render",
);
eq(
  render(overview({ researchContext: [science({ references: ["r2"] })] })),
  null,
  "a statement whose only reference is unapproved cannot render",
);
eq(
  render(overview({ researchContext: [science({ references: ["r3"] })] })),
  null,
  "a statement whose only reference is invalid cannot render",
);
eq(
  render(overview({ researchContext: [science({ references: ["missing"] })] })),
  null,
  "a statement citing a missing reference cannot render",
);
eq(
  render(
    overview({
      researchContext: [
        science({
          provenance: { class: "derived-copy", status: "approved", derivedFrom: ["product-fact"] },
        }),
      ],
    }),
  ),
  null,
  "a scientific statement filed as marketing copy cannot render",
);
eq(
  render(
    overview({
      mechanismNotes: [
        science({ provenance: { class: "scientific-source", status: "source-needed" } }),
      ],
    }),
  ),
  null,
  "a statement awaiting a source cannot render",
);
eq(
  render(
    overview({
      researchContext: [
        science({ text: { es: "Sin problema en español.", en: "Recommended dose per day." } }),
      ],
    }),
  ),
  null,
  "forbidden vocabulary in EITHER locale blocks the statement in both",
);
eq(
  render(
    overview({
      summary: {
        id: "sum",
        text: { es: "Resumen.", en: "Summary." },
        provenance: { class: "scientific-source", status: "approved" },
      },
    }),
  ),
  null,
  "a summary may not carry a scientific claim",
);
eq(
  render(
    overview({
      summary: {
        id: "sum",
        text: { es: "Resumen.", en: "Summary." },
        provenance: { class: "derived-copy", status: "approved" },
      },
    }),
  ),
  null,
  "a derived summary with no lineage cannot render",
);
eq(
  render(
    overview({
      summary: {
        id: "sum",
        text: { es: "Presentado en tres escalas.", en: "Offered in three strengths." },
        provenance: { class: "derived-copy", status: "approved", derivedFrom: ["product-fact"] },
      },
    }),
  )?.summary,
  "Presentado en tres escalas.",
  "a derived summary with honest lineage renders",
);
eq(
  render(overview({})),
  null,
  "an overview with nothing publishable is null — the section is omitted",
);

const issues = auditOverviews({
  overviews: {
    alpha: overview({
      researchContext: [
        science({ id: "a", references: [] }),
        science({ id: "b", references: ["r2"] }),
      ],
      mechanismNotes: [
        science({ id: "c", text: { es: "Protocolo de inyección.", en: "Protocol." } }),
      ],
    }),
  },
  references: pool,
});
const issueCodes = issues.map((i) => `${i.itemId}:${i.code}`).sort();
ok(
  issueCodes.includes("a:statement_without_reference"),
  "the audit reports an unsourced statement",
);
ok(
  issueCodes.includes("b:reference_not_public"),
  "the audit reports a statement citing an unapproved reference",
);
ok(issueCodes.includes("c:forbidden_term"), "the audit reports forbidden vocabulary");

eq(
  citedReferenceIds("alpha", {
    overviews: { alpha: overview({ researchContext: [science({})], keyReferences: ["r1", "r2"] }) },
    references: pool,
  }),
  ["r1"],
  "cited ids come only from what renders",
);

/* ---- the vocabulary guard: catches dosing, spares science --------------- */
{
  for (const text of [
    "Una dosis de 5 mg",
    "dose-finding phase 2 trial",
    "increase the dose gradually",
    "two doses per week",
    "dosage form",
    "inyección semanal",
    "inyectar el contenido",
    "injection site",
    "reconstituir con agua bacteriostática",
    "uso diario",
    "por día",
    "per day",
    "10 mg/kg",
    "protocolo de uso",
    "vía subcutánea",
    "ciclo de 8 semanas",
    "frecuencia de uso",
    "dosificación sugerida",
    "administración recomendada",
  ]) {
    ok(forbiddenTermIn(text) !== null, "the guard catches dosing vocabulary", text);
  }
  /* Real scientific and commercial language that merely CONTAINS those letters. */
  for (const text of [
    "sarcoidosis",
    "pérdida de fibras nerviosas asociada a sarcoidosis",
    "edema retiniano inducido por diabetes",
    "Al día siguiente",
    "ciclosporina",
    "bicycle",
    "endocrinología",
  ]) {
    ok(
      forbiddenTermIn(text) === null,
      "the guard spares vocabulary that only contains a forbidden word",
      `${text} → ${forbiddenTermIn(text)}`,
    );
  }
}

/* ---- the Atlas questionnaire: sensitive wording, honest classification ---
 *
 * The questionnaire is owner content and may ASK what the owner decides. This
 * gate holds two things about how the SYSTEM treats what it asks:
 *
 *   representation  a question worded around dosing, administration, health,
 *                   the body or a personal outcome is bound to a field the
 *                   schema declares personal or sensitive — never "standard".
 *   active policy   the ACTIVE advisor policy grants no server-side use of
 *                   such a field, with one exception: a field consumed only as
 *                   an option id translated to a catalogue fact (the goal → its
 *                   catalogue area), which may select candidates but may not
 *                   reach the model. Dosing-worded questions have no exception.
 *
 * A future policy that wants more is a deliberate change here, reviewed.
 */
{
  const SENSITIVE = [
    /bajar de peso|p[eé]rdida de peso|lose weight|weight loss/i,
    /m[uú]scul|muscle/i,
    /apetito|appetite|saciedad|satiety|antojo|craving/i,
    /libido|sexual|er[eé]cti/i,
    /sue[nñ]o|dormir|sleep/i,
    /peso|weight|altura|height|edad\b|\bage\b|sexo|\bsex\b/i,
    /medicament|medication|condici|condition|lesi[oó]n|injur|alcohol|cafe[ií]na|caffeine/i,
  ];
  const TRANSLATED = { goal: GOAL_AREAS };
  const policy = ACTIVE_ATLAS_POLICY;
  const serverUse = (field) =>
    field !== null && SERVER_PERMISSIONS.some((p) => permits(policy, field, p));
  const areaIds = new Set(publicAreas().map((a) => a.id));
  const textsOf = (q) =>
    [
      q.label,
      q.shortLabel,
      q.hint,
      q.placeholder,
      ...(q.options?.kind === "static" ? q.options.items.flatMap((i) => [i.label, i.hint]) : []),
    ]
      .filter(Boolean)
      .flatMap((t) => [t.es, t.en]);

  let sensitiveQuestions = 0;
  for (const group of ATLAS_QUESTIONNAIRE.groups) {
    for (const q of group.questions) {
      const texts = textsOf(q);
      const dosing = texts.map(forbiddenTermIn).find(Boolean);
      const sensitive = dosing || texts.some((t) => SENSITIVE.some((re) => re.test(t)));
      if (!sensitive) continue;
      sensitiveQuestions += 1;
      const field = fieldOf(q.id);
      ok(
        fieldSpecOf(q.id).sensitivity !== "standard",
        "a sensitively worded question is declared personal or sensitive in the profile schema",
        q.id,
      );
      if (dosing) {
        ok(
          fieldSpecOf(q.id).sensitivity === "sensitive" && !serverUse(field),
          "a dosing- or administration-worded question is sensitive and unused by the active policy",
          `${q.id} (${dosing})`,
        );
        continue;
      }
      if (!serverUse(field)) continue;
      const table = field ? TRANSLATED[field] : undefined;
      ok(
        table !== undefined && !permits(policy, field, "ai-context"),
        "a sensitive question the active policy uses is consumed only as a translated option id, never shown to the model",
        q.id,
      );
      if (table && q.options?.kind === "static") {
        for (const item of q.options.items) {
          ok(
            Array.isArray(table[item.id]) && table[item.id].every((id) => areaIds.has(id)),
            "every option of a translated question maps to real catalogue areas",
            `${q.id}/${item.id}`,
          );
        }
      }
    }
  }
  ok(
    sensitiveQuestions > 0,
    "the sensitivity screen recognises the questionnaire's sensitive questions",
  );

  /* Negative controls. */
  for (const id of ["administration-route", "health-conditions", "weight-kg", "medications"]) {
    ok(
      fieldSpecOf(id).sensitivity === "sensitive" && !serverUse(fieldOf(id)),
      "administration, health and body questions are sensitive and unused by the active policy",
      id,
    );
  }
  ok(
    fieldSpecOf("a-question-nobody-bound").category === "unclassified" &&
      fieldSpecOf("a-question-nobody-bound").sensitivity === "sensitive",
    "an unbound question is unclassified and treated as sensitive",
  );
}

/* ---- the research-function vocabulary is grouped, wholly ---------------- */
{
  const groupIds = new Set(RESEARCH_FUNCTION_GROUPS.map((g) => g.id));
  for (const fn of RESEARCH_FUNCTIONS) {
    ok(groupIds.has(fn.group), `research function ${fn.id} names a declared group`, fn.group);
  }
  for (const group of RESEARCH_FUNCTION_GROUPS) {
    ok(
      RESEARCH_FUNCTIONS.some((fn) => fn.group === group.id),
      `group ${group.id} has at least one function`,
    );
    const term = [group.label.es, group.label.en].map(forbiddenTermIn).find(Boolean);
    ok(!term, `group ${group.id} carries no forbidden vocabulary`, term ?? "");
  }
  const ids = RESEARCH_FUNCTIONS.map((fn) => fn.id);
  eq(new Set(ids).size, ids.length, "research function ids are unique");
}

/* ---- research functions: a tag never outlives its source ---------------- */
{
  const tagged = (statement) => ({
    overviews: {
      alpha: overview({
        researchContext: [statement],
        functions: [{ id: "wound-healing", statement: "s1" }],
      }),
    },
    references: pool,
  });
  eq(
    publicFunctions("alpha", tagged(science({}))),
    ["wound-healing"],
    "a function backed by a public statement is public",
  );
  eq(
    publicFunctions(
      "alpha",
      tagged(science({ provenance: { class: "scientific-source", status: "owner-review" } })),
    ),
    [],
    "a function whose statement awaits review is not public",
  );
  eq(
    publicFunctions("alpha", tagged(science({ references: ["r2"] }))),
    [],
    "a function whose statement cites only an unapproved reference is not public",
  );
  const tagIssues = auditOverviews({
    overviews: {
      alpha: overview({
        researchContext: [science({})],
        functions: [
          { id: "wound-healing", statement: "missing" },
          { id: "weight-loss", statement: "s1" },
        ],
      }),
    },
    references: pool,
  }).map((i) => i.code);
  ok(
    tagIssues.includes("function_without_statement"),
    "the audit reports a function pointing at no statement",
  );
  ok(tagIssues.includes("function_unknown"), "the audit reports a function outside the vocabulary");
  for (const fn of RESEARCH_FUNCTIONS) {
    const term = [fn.label.es, fn.label.en, fn.hint.es, fn.hint.en]
      .map(forbiddenTermIn)
      .find(Boolean);
    ok(!term, `research function ${fn.id} carries no forbidden vocabulary`, term ?? "");
  }
}

/* ---- area overview: the same rules, one level up (Phase 12.1) ----------- */

const areaOverview = (overrides) => ({
  area: "metabolic",
  summary: null,
  themes: [],
  pathways: [],
  keyReferences: [],
  ...overrides,
});
const renderArea = (o, locale = "es") =>
  publicAreaOverview("metabolic", locale, { overviews: { metabolic: o }, references: pool });

eq(
  renderArea(areaOverview({ themes: [science({})] }))?.themes.length,
  1,
  "a sourced, approved area theme renders",
);
eq(
  renderArea(areaOverview({ themes: [science({ references: [] })] })),
  null,
  "an area theme with NO reference cannot render, and the section is omitted",
);
eq(
  renderArea(areaOverview({ pathways: [science({ references: ["r2"] })] })),
  null,
  "an area pathway citing only an unapproved reference cannot render",
);
eq(
  renderArea(
    areaOverview({
      themes: [
        science({
          provenance: { class: "derived-copy", status: "approved", derivedFrom: ["product-fact"] },
        }),
      ],
    }),
  ),
  null,
  "a scientific sentence dressed as derived copy cannot render in an area",
);
eq(
  renderArea(
    areaOverview({
      themes: [science({ text: { es: "Protocolo de dosis diaria.", en: "Daily dose protocol." } })],
    }),
  ),
  null,
  "forbidden vocabulary cannot render in an area overview",
);
eq(
  renderArea(
    areaOverview({
      summary: {
        id: "sum",
        text: { es: "Área del catálogo.", en: "Catalogue area." },
        provenance: { class: "business-decision", status: "approved" },
      },
    }),
  ),
  null,
  "a summary with no sourced statement is not a context section",
);
eq(
  areaCitedReferenceIds("metabolic", {
    overviews: { metabolic: areaOverview({ themes: [science({})], keyReferences: ["r1", "r2"] }) },
    references: pool,
  }),
  ["r1"],
  "an area cites only public references",
);
eq(
  auditAreaOverviews({
    overviews: { metabolic: areaOverview({ themes: [science({ references: [] })] }) },
    references: pool,
  }).map((i) => i.code),
  ["statement_without_reference"],
  "the area audit reports an unsourced statement",
);
eq(
  Object.keys(AREA_OVERVIEWS).length,
  0,
  "no area overview is declared until written against sources",
);
eq(auditAreaOverviews().length, 0, "the declared area overviews audit clean");

/* ---- design preview fixtures: visibly fake, never a real source ---------- *
 *
 * `content/preview/areaPreview.ts` feeds sample data to a development-only
 * route. It cannot be imported here (it is server-only), so its SOURCE is
 * scanned: no DOI or PMID, every URL on example.org, every visible sentence
 * marked, and no forbidden vocabulary.
 */
{
  const source = readFileSync("src/content/preview/areaPreview.ts", "utf8");
  /* Comments and import lines out: "@/content/lifecycle" is a path, not copy. */
  const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^import[^;]*;$/gms, "");
  ok(!/doi:\s*"10\./.test(code), "preview fixtures carry no DOI");
  ok(!/pmid:\s*"\d/.test(code), "preview fixtures carry no PMID");
  const urls = [...code.matchAll(/https?:\/\/[^\s"`$]+/g)].map((m) => m[0]);
  ok(
    urls.length > 0 && urls.every((u) => u.startsWith("https://example.org/")),
    "preview URLs are all on example.org",
    urls.join(" "),
  );
  ok(
    /\[MUESTRA FICTICIA\]/.test(code) && /\[FICTIONAL SAMPLE\]/.test(code),
    "preview sentences carry both marker phrases",
  );
  const strings = [...code.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]);
  const term = strings.map((v) => forbiddenTermIn(v)).find(Boolean);
  ok(!term, "preview fixtures contain no forbidden vocabulary", term ?? "");
}

/* ---- the real registries ----------------------------------------------- */

const referenceIds = new Set(REFERENCES.map((r) => r.id));
eq(referenceIds.size, REFERENCES.length, "reference ids are unique");
const citedIds = new Set(
  Object.values(OVERVIEWS).flatMap((o) => [
    ...[
      ...o.researchContext,
      ...o.mechanismNotes,
      ...o.areasOfInvestigation.map((a) => a.statement),
    ].flatMap((s) => s.references),
    ...o.keyReferences,
  ]),
);
for (const id of citedIds) {
  if (!referenceIds.has(id)) fail("an overview cites a reference that is not in the registry", id);
}
assertions += citedIds.size;
for (const r of REFERENCES) {
  if (!citedIds.has(r.id)) fail("a registered reference is cited by no overview", r.id);
}
assertions += REFERENCES.length;
for (const r of REFERENCES) {
  const problems = validateReference(r);
  if (problems.length)
    fail("invalid reference in the registry", `${r.id}: ${problems.map((p) => p.code).join(", ")}`);
}
for (const slug of Object.keys(OVERVIEWS)) {
  if (!HIDDEN.has(slug) && !publishedProducts.some((p) => p.slug === slug))
    fail("an overview is keyed to a slug that is not a published product", slug);
  if (OVERVIEWS[slug].slug !== slug) fail("an overview's slug does not match its key", slug);
}
assertions += Object.keys(OVERVIEWS).length;
eq(auditOverviews().length, 0, "the declared overviews audit clean");

/* ---- plain-language summaries: a restatement, never a new claim -------- */

/*
 * A `StudiedFor` sentence may only say what its product's approved statements
 * say, in plainer words. The fixtures prove each rule refuses what it must;
 * the registry checks prove every real summary passes them and renders.
 */
{
  const trial = science({
    id: "t1",
    text: {
      es: "Ensayo de fase 3 en adultos con obesidad: el peso corporal bajó.",
      en: "Phase 3 trial in adults with obesity: body weight fell.",
    },
  });
  const base = overview({ researchContext: [trial] });
  const concepts = [
    {
      statement: "t1",
      says: { es: "ensayos clínicos", en: "clinical trials" },
      quote: { es: "Ensayo de fase 3", en: "Phase 3 trial" },
    },
    {
      statement: "t1",
      says: { es: "adultos con obesidad", en: "adults with obesity" },
      quote: { es: "adultos con obesidad", en: "adults with obesity" },
    },
  ];
  const entry = (overrides = {}) => ({
    id: "alpha-studied-for",
    text: {
      es: "Se ha estudiado en ensayos clínicos en adultos con obesidad.",
      en: "Studied in clinical trials in adults with obesity.",
    },
    scope: "specific",
    concepts,
    provenance: { class: "derived-copy", status: "approved", derivedFrom: ["scientific-source"] },
    ...overrides,
  });
  const shown = (e, o = base, locale = "es") =>
    publicOverview("alpha", locale, {
      overviews: { alpha: o },
      references: pool,
      studiedFor: { alpha: e },
    })?.studiedFor ?? null;
  const rules = (e, o = base) =>
    studiedForIssues(
      e,
      new Map([...o.researchContext, ...o.mechanismNotes].map((x) => [x.id, x])),
    ).map((i) => i.rule);
  const withText = (es, en) => entry({ text: { es, en } });

  eq(
    shown(entry())?.text,
    "Se ha estudiado en ensayos clínicos en adultos con obesidad.",
    "a summary whose every idea is traced renders",
  );
  eq(
    shown(entry(), base, "en")?.references.map((r) => r.id),
    ["r1"],
    "…citing its statements' sources, and no others",
  );
  eq(
    shown(entry({ provenance: { ...entry().provenance, status: "owner-review" } })),
    null,
    "a summary awaiting review does not render",
  );
  eq(
    shown(
      entry({
        provenance: { class: "derived-copy", status: "approved", derivedFrom: ["product-fact"] },
      }),
    ),
    null,
    "a summary must derive from sourced science and nothing else",
  );
  eq(
    shown(entry({ provenance: { class: "scientific-source", status: "approved" } })),
    null,
    "a summary may not pass itself off as a sourced statement",
  );
  const appetite = withText(
    "Se ha estudiado en ensayos clínicos en adultos con obesidad.",
    "Studied in clinical trials for appetite in adults with obesity.",
  );
  eq(shown(appetite, base, "en"), null, "an idea no statement holds cannot render");
  eq(shown(appetite, base, "es"), null, "…in EITHER language — nor the other one with it");
  ok(rules(appetite).includes("unaccounted_words"), "the audit names the untraced words");
  eq(
    shown(
      entry({
        concepts: [
          { ...concepts[0], quote: { es: "Ensayo de fase 4", en: "Phase 4 trial" } },
          concepts[1],
        ],
      }),
    ),
    null,
    "a concept whose quote is not in its statement cannot render",
  );
  eq(
    shown(entry({ concepts: [{ ...concepts[0], statement: "missing" }, concepts[1]] })),
    null,
    "a concept pointing at no statement cannot render",
  );
  eq(
    shown(
      entry(),
      overview({
        researchContext: [
          { ...trial, provenance: { class: "scientific-source", status: "source-needed" } },
        ],
      }),
    ),
    null,
    "a summary disappears with a statement it rests on",
  );
  eq(
    shown(entry(), overview({ researchContext: [{ ...trial, references: ["r2"] }] })),
    null,
    "…and with that statement's sources",
  );
  ok(
    rules(
      withText(
        "Te ayuda a bajar de peso en ensayos clínicos en adultos con obesidad.",
        "Helps you lose weight in clinical trials in adults with obesity.",
      ),
    ).includes("promotional_term"),
    "marketing language is refused",
  );
  for (const phrase of [
    "burns fat",
    "builds muscle",
    "anti-aging",
    "ideal for",
    "best for",
    "quema grasa",
    "antienvejecimiento",
  ]) {
    ok(promotionalTermIn(phrase) !== null, `"${phrase}" is promotional`);
  }
  ok(promotionalTermIn("wound healing") === null, "…but a research topic is not");
  ok(
    rules(
      withText(
        "Se ha estudiado en ensayos clínicos en adultos con obesidad, por dosis.",
        "Studied in clinical trials in adults with obesity, by dose.",
      ),
    ).includes("forbidden_term"),
    "dosing language is refused in a summary as everywhere else",
  );
  ok(
    rules(
      withText("Adultos con obesidad: ensayos clínicos.", "Adults with obesity: clinical trials."),
    ).length === 0,
    "(control) a terse summary that still names its trials passes",
  );
  ok(
    rules(
      entry({
        text: { es: "Adultos con obesidad.", en: "Adults with obesity." },
        concepts: [concepts[1]],
      }),
    ).includes("no_research_frame"),
    "a summary must say research happened, not only what a compound does",
  );
  ok(
    rules(
      entry({
        text: {
          es: "Se ha estudiado en 2 ensayos clínicos en adultos con obesidad.",
          en: "Studied in 3 clinical trials in adults with obesity.",
        },
      }),
    ).includes("numbers_differ"),
    "the two languages may not state different numbers",
  );
  ok(
    rules(
      withText(
        `Se ha estudiado en ensayos clínicos en adultos con obesidad${" y en adultos con obesidad".repeat(8)}.`,
        `Studied in clinical trials in adults with obesity${" and in adults with obesity".repeat(8)}.`,
      ),
    ).includes("too_long"),
    `a summary past ${STUDIED_FOR_MAX_WORDS} words is a paragraph, and refused`,
  );
  const sfAudit = auditOverviews({
    overviews: { alpha: base },
    references: pool,
    studiedFor: { alpha: appetite },
  }).map((i) => i.code);
  ok(sfAudit.includes("studied_for_rule"), "the overview audit reports a broken summary");

  /* Approving a summary shows it in Research; the shop has its own switch. */
  {
    const deps = { overviews: { alpha: base }, references: pool, studiedFor: { alpha: entry() } };
    ok(publicStudiedFor("alpha", "es", deps) !== null, "an approved summary renders in Research");
    ok(shopStudiedFor("alpha", "es", deps, false) === null, "and not in the shop while it is off");
    ok(shopStudiedFor("alpha", "es", deps, true) !== null, "and there too once it is on");
  }

  /* The real registry. */
  const published = new Set(publishedProducts.map((p) => p.slug));
  const counts = { specific: 0, general: 0 };
  for (const [slug, e] of Object.entries(STUDIED_FOR)) {
    ok(
      published.has(slug) || HIDDEN.has(slug),
      `summary \`${slug}\` belongs to a published product`,
    );
    ok(e.id === `${slug}-studied-for`, `summary \`${slug}\` has its canonical id`);
    ok(OVERVIEWS[slug] !== undefined, `summary \`${slug}\` has an overview to restate`);
    const es = publicStudiedFor(slug, "es");
    const en = publicStudiedFor(slug, "en");
    if (e.provenance.status === "approved") {
      ok(es !== null && en !== null, `approved summary \`${slug}\` renders in both languages`);
      ok((en?.references.length ?? 0) > 0, `summary \`${slug}\` carries sources`);
    }
    counts[e.scope] += 1;
    /* A summary restates; it never repeats a statement word for word. */
    const statements = [...OVERVIEWS[slug].researchContext, ...OVERVIEWS[slug].mechanismNotes];
    ok(
      statements.every((st) => st.text.en.trim() !== e.text.en.trim()),
      `summary \`${slug}\` is not a copy of a statement`,
    );
  }
  /* Nothing still under review, and nothing without approved literature,
     acquires a summary: no statement of theirs renders. */
  for (const product of publishedProducts) {
    const o = publicOverview(product.slug, "en");
    const statements = o ? o.researchContext.length + o.mechanismNotes.length : 0;
    if (statements === 0) {
      ok(
        STUDIED_FOR[product.slug] === undefined,
        `\`${product.slug}\` has no approved statement, so no summary`,
      );
    }
  }
  globalThis.__studiedForCounts = counts;
}

/* ---- research connection: one truth, both ends ------------------------- */

for (const product of publishedProducts) {
  const refs = referencesForProduct(product.slug);
  if (!refs.every(isPublicReference))
    fail("a product page would cite a non-public reference", product.slug);
}
assertions += publishedProducts.length;
for (const area of AREAS) {
  if (!referencesForArea(area.id).every(isPublicReference))
    fail("an area would cite a non-public reference", area.id);
}
assertions += AREAS.length;
const hubIndex = researchReferenceIndex();
ok(
  hubIndex.every((e) => e.products.length > 0),
  "every hub reference is cited by at least one product",
);
ok(
  hubIndex.every((e) =>
    e.products.every((slug) => referencesForProduct(slug).some((r) => r.id === e.reference.id)),
  ),
  "every hub citation resolves back to the product page that cites it",
);

/* ---- notifications ----------------------------------------------------- */

const order = {
  id: "NG-TEST-001",
  createdAt: "2026-09-10T12:00:00.000Z",
  state: "created",
  lines: [
    { name: "X", presentation: "5 mg", quantity: 2, lineTotal: { amount: 13000, currency: "MXN" } },
  ],
  totals: {
    subtotal: { amount: 13000, currency: "MXN" },
    shipping: { amount: 0, currency: "MXN" },
    total: { amount: 13000, currency: "MXN" },
  },
  delivery: { methodId: "local-priority", estimateDays: 1 },
  contact: { name: "Ana", email: "ana@example.mx", phone: "523320655447" },
  shipping: { notes: null },
};
const messages = orderPlacedMessages(order, "en", () => "Street 1, Guadalajara");
eq(
  messages.map((m) => m.kind),
  ["order.placed.customer", "order.placed.internal"],
  "an order produces a customer and an internal message",
);
eq(
  orderPlacedMessages(order, "en", () => "x").map((m) => m.id),
  messages.map((m) => m.id),
  "message ids are deterministic per order — the basis of idempotency",
);
eq(messages[0].recipient.email, "ana@example.mx", "the customer message goes to the order's email");
ok(!("fulfilment" in messages[0]), "the customer message does not repeat the address back");
ok(
  !("email" in messages[1].recipient),
  "the internal message carries no invented operations address",
);
eq(messages[1].locale, "es", "operations messages are in Spanish");
eq(messages[0].facts.paymentState, "created", "both messages state the real payment state");

__resetOutbox();
const outbox = memoryOutbox();
eq(
  (await dispatch(messages, outbox, noneChannel)).map((r) => r.status),
  ["queued", "queued"],
  "with no channel, messages are queued, not dropped",
);
eq((await outbox.pending()).length, 2, "queued messages are the emails that are owed");
eq((await outbox.enqueue(messages[0])).created, false, "enqueue is idempotent on message id");

let sends = 0;
const working = {
  id: "fake",
  isConfigured: () => true,
  send: async () => ({ ok: true, providerMessageId: `m-${++sends}` }),
};
__resetOutbox();
const outbox2 = memoryOutbox();
eq(
  (await dispatch(messages, outbox2, working)).map((r) => r.status),
  ["sent", "sent"],
  "a configured channel sends",
);
eq(
  (await dispatch(messages, outbox2, working)).map((r) => r.status),
  ["duplicate", "duplicate"],
  "re-dispatching a sent order sends nothing twice",
);
eq(sends, 2, "the provider was called exactly once per message");

const failing = {
  id: "down",
  isConfigured: () => true,
  send: async () => ({ ok: false, error: { code: "provider_error", retryable: true } }),
};
__resetOutbox();
eq(
  (await dispatch(messages, memoryOutbox(), failing)).map((r) => r.status),
  ["failed", "failed"],
  "a provider failure is recorded, not thrown",
);

const exploding = {
  enqueue: async () => {
    throw new Error("db down");
  },
};
eq(
  (await dispatch(messages, exploding, working)).map((r) => r.status),
  ["failed", "failed"],
  "an outbox failure never throws out of dispatch",
);

/* The order domain does not know notifications exist. */
const orderDomain = [
  "src/domain/order/index.ts",
  "src/domain/order/types.ts",
  "src/domain/order/events.ts",
]
  .map((f) => readFileSync(f, "utf8"))
  .join("\n");
ok(
  !/notifications|resend|sendgrid|nodemailer|@sendgrid/i.test(orderDomain),
  "the order domain has no dependency on notifications or an email provider",
);

/* Every token `content/faq` can resolve. Declared here so a new token has to
   be added in both places deliberately. */
const FAQ_TOKENS = [
  "priorityZone",
  "priorityDays",
  "nationalDays",
  "madeToOrderWeeks",
  "giftPrice",
  "phone",
  "catalogueCount",
];

/* ---- editorial: the notes ---------------------------------------------- */

/*
 * A NOTE IS HELD TO THE SAME RULES AS A PRODUCT PAGE.
 *
 * The editorial layer is where an honest catalogue is most tempted to drift:
 * SEO rewards pages about what compounds DO, and nobody audits a blog the way
 * they audit a product page. So the blog is audited here, on the same terms.
 */
const reservedSlugs = new Set(RESERVED_ARTICLE_SLUGS);
const publishedNotes = publicArticles();

ok(publishedNotes.length > 0, "the editorial section publishes at least one note");
eq(
  ARTICLES.filter((a) => a.status !== "approved").length,
  ARTICLES.length - publishedNotes.length,
  "every unpublished note is unpublished because it is not approved",
);

const noteText = [];
for (const article of ARTICLES) {
  ok(!reservedSlugs.has(article.slug), `\`${article.slug}\` does not collide with a reserved slug`);
  ok(/^[a-z0-9-]+$/.test(article.slug), `\`${article.slug}\` is a clean URL slug`);
  ok(
    !ARTICLES.some((other) => other !== article && other.slug === article.slug),
    `\`${article.slug}\` is declared once`,
  );
  ok(
    !Number.isNaN(Date.parse(article.publishedOn)),
    `\`${article.slug}\` carries a real publication date`,
  );

  /* Both locales, everywhere. A note that is approved in Spanish and missing
     in English would render an empty page under /en, not a fallback. */
  for (const locale of ["es", "en"]) {
    ok(article.title[locale]?.length > 0, `\`${article.slug}\` has a ${locale} title`);
    ok(article.summary[locale]?.length > 0, `\`${article.slug}\` has a ${locale} summary`);
    noteText.push(article.title[locale], article.summary[locale]);
  }

  for (const block of article.body) {
    for (const locale of ["es", "en"]) {
      if (block.kind === "list") {
        ok(
          block.items[locale]?.length > 0,
          `\`${article.slug}\`/${block.id} has ${locale} list items`,
        );
        noteText.push(...block.items[locale]);
      } else if (block.kind === "terms") {
        for (const term of block.terms) {
          ok(
            term.term[locale]?.length > 0 && term.definition[locale]?.length > 0,
            `\`${article.slug}\`/${block.id} has a complete ${locale} term`,
          );
          noteText.push(term.term[locale], term.definition[locale]);
        }
      } else {
        ok(block.text[locale]?.length > 0, `\`${article.slug}\`/${block.id} has ${locale} text`);
        noteText.push(block.text[locale]);
      }
    }
  }

  /* Internal links resolve against the real catalogue, so a note cannot point
     at a compound or an area that does not exist. */
  for (const slug of article.related.products) {
    ok(
      publishedProducts.some((p) => p.slug === slug),
      `\`${article.slug}\` links to a published compound (\`${slug}\`)`,
    );
  }
  for (const area of article.related.areas) {
    ok(
      AREAS.some((a) => a.id === area),
      `\`${article.slug}\` links to a declared area (\`${area}\`)`,
    );
  }
}

/* The vocabulary rule, applied to every editorial string in both locales. */
for (const text of noteText) {
  const term = forbiddenTermIn(text);
  if (term) fail("forbidden vocabulary in an editorial note", `"${term}" in "${text}"`);
}
assertions += 1;

/*
 * A `sourced` block needs approved public references. Nothing in the seeded
 * notes uses that class, so these are fixtures — and they are what stops the
 * class becoming a way to publish a claim by writing one.
 */
ok(
  !isPublishableBlock({
    id: "fixture",
    kind: "paragraph",
    editorialClass: "sourced",
    text: { es: "x", en: "x" },
  }),
  "a sourced block with no references does not render",
);
ok(
  !isPublishableBlock({
    id: "fixture",
    kind: "paragraph",
    editorialClass: "sourced",
    references: ["ref-does-not-exist"],
    text: { es: "x", en: "x" },
  }),
  "a sourced block citing an unknown reference does not render",
);
ok(
  isPublishableBlock({
    id: "fixture",
    kind: "paragraph",
    editorialClass: "definition",
    text: { es: "x", en: "x" },
  }),
  "a definition block needs no citation",
);
ok(
  publicArticle("que-es-un-peptido") !== undefined,
  "an approved note resolves for the route to generate",
);
ok(
  routes.peptides === routes.article(PEPTIDE_ARTICLE) && publicArticle(PEPTIDE_ARTICLE),
  "the header's Péptidos link goes to the peptide guide",
);
ok(publicArticle("calidad") === undefined, "a reserved slug never resolves to a note");

/* The peptide article's figures name a compound and a length only while its
   own published record says both, in the words written beside it. */
for (const chain of CHAINS) {
  ok(isStated(chain), `\`${chain.slug}\`: its record still says how long its chain is`);
  ok(
    !chain.sequence || chain.sequence.length === chain.length,
    `\`${chain.slug}\`: its pieces are as many as its length`,
  );
  for (const piece of chain.sequence ?? [])
    ok(PIECES.includes(piece), `\`${chain.slug}\`: the reader can pick "${piece}"`);
}
/* …and the article places every block of the approved guide it was built on. */
ok(
  ["definition", "sequence", "why-body"].every((id) =>
    publicArticle(PEPTIDE_ARTICLE)?.body.some((block) => block.id === id),
  ),
  "the blocks the peptide article's figures stand after are in the guide",
);

/* ---- FAQ ---------------------------------------------------------------- */

/*
 * THE QUESTIONS NOBODY CAN ANSWER MUST NOT RENDER, and they must say why.
 * `blockedOn` is the owner's list of decisions; a blocked entry without one is
 * a question that was quietly dropped instead of escalated.
 */
for (const entry of FAQ_ENTRIES) {
  if (isPublishableEntry(entry)) {
    for (const locale of ["es", "en"]) {
      ok(entry.question[locale]?.length > 0, `FAQ \`${entry.id}\` has a ${locale} question`);
      ok(entry.answer[locale]?.length > 0, `FAQ \`${entry.id}\` has a ${locale} answer`);
      const term = forbiddenTermIn(`${entry.question[locale]} ${entry.answer[locale]}`);
      if (term) fail("forbidden vocabulary in the FAQ", `"${term}" in \`${entry.id}\``);
      /* Every token an answer uses has to resolve, or a customer reads a
         literal `{giftPrice}`. */
      for (const token of tokensIn(entry.answer[locale])) {
        ok(
          FAQ_TOKENS.includes(token),
          `FAQ \`${entry.id}\` uses a known value token (\`${token}\`)`,
        );
      }
    }
  } else {
    ok(
      typeof entry.blockedOn === "string" && entry.blockedOn.length > 20,
      `unpublished FAQ \`${entry.id}\` names what it is waiting on`,
    );
  }
}
assertions += 1;

/* Resolution actually happens: no braces survive into a rendered answer. */
for (const locale of ["es", "en"]) {
  for (const entry of publicFaq(locale, "y")) {
    ok(
      !/[{}]/.test(entry.answer),
      `the resolved ${locale} answer to \`${entry.id}\` has no tokens left`,
    );
  }
}

/* ---- fulfilment: the claims that may not be made ------------------------ */

/*
 * THE 24-HOUR PROMISE.
 *
 * The brief asked for "envíos a México en 24 horas". The confirmed facts are
 * one business day to Guadalajara and Durango and up to seven elsewhere, so
 * the claim is false for most of the country — and same-day was explicitly
 * ruled out by the owner. Both are refused structurally here, and the strings
 * are checked so that a future edit cannot reintroduce the promise in copy
 * while the data still says otherwise.
 */
ok(supports("national"), "national shipping is a confirmed fact and may be stated");
ok(supports("next-day-priority"), "the one-business-day zone is confirmed and may be stated");
ok(!supports("same-day"), "same-day delivery is NOT supported and may never be stated");
ok(!supports("nationwide-24h"), "24 hours nationwide is NOT supported and may never be stated");
ok(!supports("dispatch-window"), "no dispatch window has been stated by anyone");
ok(!supports("courier"), "no courier is chosen, so none may be named");
ok(supports("shipping-included"), "shipping is included in every order");
ok(!supports("cold-chain"), "there is no cold chain, so none may be claimed");

/*
 * The copy sweep. A claim phrase is allowed ONLY inside a sentence that
 * negates it — "no ofrecemos entrega el mismo día" is the honest use, and it
 * is the one the FAQ makes.
 */
const CLAIM_PATTERNS = [
  /en 24 horas/i,
  /within 24 hours/i,
  /24[- ]hour delivery/i,
  /entrega el mismo d[ií]a/i,
  /same[- ]day delivery/i,
];
const NEGATIONS = /\bno\b|\bnunca\b|\bnot\b|\bdo not\b|\bdoes not\b/i;
const copySources = [
  ...noteText,
  ...FAQ_ENTRIES.flatMap((e) => ["es", "en"].map((l) => `${e.question[l]} ${e.answer[l]}`)),
  ...["es", "en"].flatMap((locale) =>
    [
      ...readFileSync(`src/i18n/dictionaries/${locale}.ts`, "utf8").matchAll(
        /"((?:[^"\\]|\\.)*)"/g,
      ),
    ].map((m) => m[1]),
  ),
];
for (const text of copySources) {
  for (const pattern of CLAIM_PATTERNS) {
    if (!pattern.test(text)) continue;
    /* Find the sentence that carries it, and require the negation there. */
    const sentence = text.split(/(?<=[.;])\s+/).find((part) => pattern.test(part)) ?? text;
    ok(
      NEGATIONS.test(sentence),
      `a delivery claim the data does not support appears unqualified: "${sentence.trim()}"`,
    );
  }
}
assertions += 1;

/* ---- certifications ----------------------------------------------------- */

/*
 * "CERTIFIED PEPTIDES IN MEXICO" was requested. Nothing in the repository
 * supports it: no certificate, no registration, no laboratory analysis, and
 * the classification review has not happened. The registry is therefore empty,
 * and these assertions are what keep the claim from arriving as copy instead.
 */
eq(publicCertifications().length, 0, "NO certification is publishable — none is on file");
ok(!hasCertifications(), "so no surface may render a certification block");
ok(
  !isVerified({
    id: "fixture",
    kind: "standard-certification",
    scope: "entity",
    issuer: "Body",
    standard: "Standard",
    identifier: "X-1",
    validFrom: "2026-01-01",
    validUntil: null,
    verifyUrl: null,
    covers: { es: "x", en: "x" },
    status: "verified",
  }),
  "a certification nobody can verify independently is not publishable",
);
ok(
  !isVerified({
    id: "fixture",
    kind: "standard-certification",
    scope: "entity",
    issuer: "Body",
    standard: "Standard",
    identifier: "X-1",
    validFrom: "2026-01-01",
    validUntil: null,
    verifyUrl: "https://example.org/registry/x-1",
    covers: null,
    status: "verified",
  }),
  "a certification that does not state what it covers is not publishable",
);

/* And no string may assert one. The patterns are narrow on purpose: the FAQ
   answer that EXPLAINS why nothing is certified has to keep working. */
const CERTIFICATION_CLAIMS = [
  /productos? certificad/i,
  /p[eé]ptidos? certificad/i,
  /estamos certificad/i,
  /somos? certificad/i,
  /certified (peptides|products)/i,
  /we are certified/i,
  /cofepris (aprob|autoriz|registr)/i,
  /registro sanitario/i,
];
for (const text of copySources) {
  for (const pattern of CERTIFICATION_CLAIMS) {
    ok(!pattern.test(text), `no copy asserts a certification: "${text.slice(0, 80)}"`);
  }
}
assertions += 1;

/* ---- the knowledge system: glossary, records, lines, identity ----------- */

/*
 * THE GLOSSARY defines words; it never says what a compound does. The gate is
 * the same as everywhere else — approved, and no forbidden vocabulary — plus
 * the structural promises the page relies on: unique anchors, both locales,
 * "see also" links that land on a real term, notes that exist.
 */
{
  const ids = GLOSSARY.map((t) => t.id);
  eq(new Set(ids).size, ids.length, "glossary ids are unique (they are page anchors)");
  for (const term of GLOSSARY) {
    ok(/^[a-z0-9-]+$/.test(term.id), `glossary id \`${term.id}\` is a clean anchor`);
    ok(GLOSSARY_CATEGORIES.includes(term.category), `\`${term.id}\` has a known category`);
    for (const locale of ["es", "en"]) {
      ok(term.term[locale]?.trim().length > 0, `\`${term.id}\` has a ${locale} term`);
      ok(term.definition[locale]?.trim().length > 20, `\`${term.id}\` has a ${locale} definition`);
      for (const needle of term.matches[locale]) {
        ok(
          needle ===
            needle
              .toLocaleLowerCase("es")
              .normalize("NFD")
              .replace(/\p{Diacritic}/gu, ""),
          `\`${term.id}\` match "${needle}" is folded (lowercase, no accents)`,
        );
      }
    }
    const text = [term.term.es, term.term.en, term.definition.es, term.definition.en].join(" ");
    const term_ = forbiddenTermIn(text);
    if (term.status === "approved" && term_) {
      fail("forbidden vocabulary in the glossary", `"${term_}" in \`${term.id}\``);
    }
    for (const other of term.seeAlso ?? []) {
      ok(ids.includes(other), `\`${term.id}\` sees also an existing term (\`${other}\`)`);
    }
    if (term.note) {
      ok(
        publicArticle(term.note) !== undefined,
        `\`${term.id}\` points at a published note (\`${term.note}\`)`,
      );
    }
  }
  /* Negative controls: the gate refuses what it must. */
  const sample = GLOSSARY[0];
  ok(!isPublicTerm({ ...sample, status: "owner-review" }), "an unapproved term is not public");
  ok(
    !isPublicTerm({
      ...sample,
      definition: { es: "Una dosis diaria.", en: "A daily dose." },
    }),
    "a term that uses dosing vocabulary is not public, whatever its status",
  );
  ok(publicGlossary().length > 0, "the glossary publishes");
  /* Whole-word matching: "receptores" is a receptor, "preceptor" is not. */
  ok(
    termsInText("Los receptores de GLP-1", "es").some((t) => t.id === "receptor"),
    "term matching finds a plural form",
  );
  ok(
    !termsInText("Un preceptor del curso", "es").some((t) => t.id === "receptor"),
    "term matching is whole-word, not substring",
  );
}

/*
 * RECORDS are the sourced profiles, numbered. A record exists exactly when
 * the profile publishes in both locales, every citation number points inside
 * the record's own reference list, and every reference in that list is one
 * the text or the key references actually cite — no padding.
 */
{
  const slugs = recordSlugs();
  ok(slugs.length > 0, "at least one compound has a scientific record");
  for (const product of publishedProducts) {
    const both =
      publicOverview(product.slug, "es") !== null && publicOverview(product.slug, "en") !== null;
    eq(hasRecord(product.slug), both, `record for \`${product.slug}\` follows its sourced profile`);
  }
  for (const slug of slugs) {
    for (const locale of ["es", "en"]) {
      const record = compoundRecord(slug, locale);
      if (!record) {
        fail("a record slug has no record", `${locale}/${slug}`);
        continue;
      }
      const statements = [
        ...record.mechanism,
        ...record.research,
        ...record.byArea.map((a) => a.statement),
      ];
      for (const s of statements) {
        ok(s.citations.length > 0, `record statement \`${s.id}\` carries a citation`);
        for (const n of s.citations) {
          ok(
            n >= 1 && n <= record.references.length,
            `citation [${n}] in \`${s.id}\` resolves inside the ${locale} record`,
          );
        }
      }
      ok(
        record.references.every(isPublicReference),
        `every reference in the ${locale}/${slug} record is public`,
      );
      eq(
        new Set(record.references.map((r) => r.id)).size,
        record.references.length,
        `the ${locale}/${slug} record lists each reference once`,
      );
    }
  }
  /* A slug without a sourced profile has no record. */
  const bare = publishedProducts.find((p) => !hasRecord(p.slug));
  if (bare) eq(compoundRecord(bare.slug, "es"), null, "a compound with no profile has no record");
}

/*
 * The Quick Record's "Safety & limits" view reads the `aspect` tag an author
 * put on an existing sourced statement. The tag adds no words, so the risks
 * are silent: a rewrite that drops it moves a safety finding back among the
 * findings, and a misspelt value renders nowhere. Every tag in the registry
 * must survive, with its value, into both locales' records.
 */
{
  const tagged = [];
  const walk = (node, slug) => {
    if (Array.isArray(node)) return node.forEach((n) => walk(n, slug));
    if (!node || typeof node !== "object") return;
    if (typeof node.id === "string" && "aspect" in node)
      tagged.push({ slug, id: node.id, aspect: node.aspect });
    for (const value of Object.values(node)) walk(value, slug);
  };
  for (const [slug, overview] of Object.entries(OVERVIEWS)) walk(overview, slug);
  ok(tagged.length > 0, "at least one sourced statement is tagged for Safety & limits");
  ok(
    tagged.some((t) => t.aspect === "safety") && tagged.some((t) => t.aspect === "limits"),
    "both aspects are in use",
  );
  for (const t of tagged) {
    ok(["safety", "limits"].includes(t.aspect), `\`${t.id}\` has a known aspect`, String(t.aspect));
    for (const locale of ["es", "en"]) {
      const record = compoundRecord(t.slug, locale);
      const statement =
        record &&
        [...record.mechanism, ...record.research, ...record.byArea.map((a) => a.statement)].find(
          (s) => s.id === t.id,
        );
      ok(statement !== undefined, `tagged \`${t.id}\` reaches the ${locale} record`);
      if (statement) eq(statement.aspect, t.aspect, `\`${t.id}\` keeps its aspect in ${locale}`);
    }
  }
}

/*
 * RESEARCH LINES are functions read from the other end. Every compound in a
 * line is there because one of its own sourced statements backs the tag, and
 * every one of them has a record — so the line page can link it without ever
 * linking a 404. "Related" compounds share a line; they are never ranked by
 * anything else.
 */
{
  const ids = lineIds();
  ok(ids.length > 0, "at least one research line publishes");
  for (const id of ids) {
    ok(
      RESEARCH_FUNCTIONS.some((f) => f.id === id),
      `line \`${id}\` is a function in the vocabulary`,
    );
    for (const locale of ["es", "en"]) {
      const line = researchLine(id, locale);
      ok(line !== null, `line \`${id}\` resolves in ${locale}`);
      for (const c of line?.compounds ?? []) {
        ok(c.statements.length > 0, `\`${c.product.slug}\` is in \`${id}\` on a sourced statement`);
        ok(hasRecord(c.product.slug), `\`${c.product.slug}\` in \`${id}\` has a record to link`);
      }
    }
  }
  for (const slug of recordSlugs().slice(0, 12)) {
    for (const row of relatedByLines(slug)) {
      ok(
        row.shared.length > 0,
        `\`${row.product.slug}\` is related to \`${slug}\` by a shared line`,
      );
    }
  }
}

/*
 * IDENTITY — formula, mass, sequence — is empty, and may only ever render with
 * a named source. Nothing in the registry today; fixtures prove the gate.
 */
{
  eq(IDENTITIES.length, 0, "no molecular identity is published — none has a source yet");
  for (const slug of recordSlugs()) {
    eq(publicIdentity(slug), null, `\`${slug}\` prints no formula, mass or sequence`);
  }
  const base = {
    slug: "fixture",
    formula: "C1H1",
    molecularMass: null,
    sequence: null,
    cas: null,
    status: "approved",
  };
  ok(
    publicIdentity("fixture", [
      {
        ...base,
        source: {
          kind: "database",
          name: "PubChem",
          url: "https://pubchem.ncbi.nlm.nih.gov/compound/1",
        },
      },
    ]) !== null,
    "an approved identity with a database source renders",
  );
  eq(
    publicIdentity("fixture", [
      { ...base, source: { kind: "reference", referenceId: "no-such-ref" } },
    ]),
    null,
    "an identity citing a reference that is not in the registry does not render",
  );
  eq(
    publicIdentity("fixture", [
      {
        ...base,
        status: "owner-review",
        source: {
          kind: "database",
          name: "PubChem",
          url: "https://pubchem.ncbi.nlm.nih.gov/compound/1",
        },
      },
    ]),
    null,
    "an unapproved identity does not render",
  );
}

/* ---- the evidence reading (`content/evidence`) -------------------------- */

{
  const { compoundRecord, recordSlugs } = await import("../src/content/compendium.ts");
  const { evidenceIssues, recordEvidence } = await import("../src/content/evidence/index.ts");
  const records = recordSlugs().map((slug) => ({
    es: compoundRecord(slug, "es"),
    en: compoundRecord(slug, "en"),
  }));
  eq(
    evidenceIssues(records)
      /* A hidden product keeps its marks, and has no public statement to mark. */
      .filter((i) => ![...HIDDEN].some((slug) => i.startsWith(`${slug}-`)))
      .join("\n"),
    "",
    "every public statement is marked, and every quote and figure is in its own text",
  );
  for (const pair of records)
    for (const locale of ["es", "en"]) {
      const { slug } = pair[locale].product;
      eq(
        recordEvidence(pair[locale], locale, "owner-review"),
        null,
        `${slug}: an unapproved evidence reading does not render`,
      );
      const e = recordEvidence(pair[locale], locale, "approved");
      const words = [
        e.reach,
        e.open,
        ...e.shelves.map((x) => x.empty),
        ...(e.lens ? [e.lens.intro, ...e.lens.receptors.flatMap((r) => r.text)] : []),
      ].join(" ");
      eq(
        forbiddenTermIn(words) ?? promotionalTermIn(words) ?? null,
        null,
        `${slug} (${locale}): the evidence reading uses no dosing or promotional term`,
      );
    }
}

/* ---- report ------------------------------------------------------------ */

if (failures.length) {
  console.error(`\ncontent check FAILED — ${failures.length} problem(s)\n`);
  for (const f of failures) console.error(`  ${f}`);
  console.error("");
  process.exit(1);
}
console.log(
  `content check passed — ${assertions} assertions, ${REFERENCES.length} references / ` +
    `${Object.keys(OVERVIEWS).length} overviews declared, ${FORBIDDEN_PUBLIC_TERMS.length} forbidden stems, both dictionaries clean`,
);
console.log(
  `plain-language summaries: ${Object.keys(STUDIED_FOR).length} ` +
    `(${globalThis.__studiedForCounts.specific} specific, ${globalThis.__studiedForCounts.general} general), ` +
    `each traced concept by concept to approved statements`,
);
