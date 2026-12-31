/**
 * MEDIA REGISTRY VALIDATION.
 *
 * The media layer's whole job is that declaring an asset is enough. That only
 * holds if a declaration cannot be subtly wrong — a slug that does not exist,
 * a path that does not resolve, or dimensions that disagree with the file and
 * so reserve the wrong box and shift the page as it loads.
 *
 * None of that is visible in a type. All of it is checkable against the disk.
 *
 *   npm run check:media
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { formatStrength, products } from "../src/data/catalog/index.ts";
import { DEMO_ARTWORK, MEDIA } from "../src/content/media/registry.ts";
import {
  CATALOGUE_STILLS,
  SHELF_GROUND,
  catalogueFiles,
} from "../src/content/media/catalogueStills.ts";
import {
  CLOSURE_FILE,
  angleFile,
  frontFile,
  frontGround,
  labelFile,
} from "../src/content/media/presentationStills.ts";
import { sceneFile, sceneFor } from "../src/content/media/scenes.ts";
import { standInFile } from "../src/content/media/standIns.ts";
import { LIVE_FRAME_MARGIN } from "../src/components/product/liveFrame.ts";
import { BENCH, benchFor } from "../src/components/spec-ribbon/benches.ts";

const PUBLIC = "public";
const IMAGE_TYPES = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);
const MODEL_TYPES = new Set([".glb"]);

/** Roles that hold a single image, and whether the role may be decorative. */
const IMAGE_ROLES = ["primary", "detail", "packaging", "poster", "studio"];

const failures = [];
const fail = (what, detail) => failures.push(`${what}: ${detail}`);

const slugs = new Set(products.map((p) => p.slug));

/* ------------------------------------------------------- intrinsic size ---
 *
 * Read straight out of the file header rather than via an image library: two
 * container formats cover everything we would realistically ship, and a
 * dependency for forty lines of parsing is a bad trade. Formats this cannot
 * read are skipped rather than guessed at.
 */
function pngSize(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function jpegSize(buf) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i < buf.length - 9) {
    if (buf[i] !== 0xff) {
      i++;
      continue;
    }
    const marker = buf[i + 1];
    // SOF0-SOF15, excluding the non-frame markers DHT (c4), JPG (c8), DAC (cc).
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}

function intrinsicSize(file) {
  const ext = path.extname(file).toLowerCase();
  let buf;
  try {
    buf = readFileSync(file);
  } catch {
    return null;
  }
  if (ext === ".png") return pngSize(buf);
  if (ext === ".jpg" || ext === ".jpeg") return jpegSize(buf);
  return null; // webp/avif — declared dimensions are taken on trust
}

/* ------------------------------------------------------------- checking --- */

function checkImage(slug, role, image) {
  const where = `${slug}.${role}`;

  if (typeof image.src !== "string" || !image.src.startsWith("/")) {
    fail("src is not a public path", `${where} → ${JSON.stringify(image.src)}`);
    return;
  }

  const ext = path.extname(image.src).toLowerCase();
  if (!IMAGE_TYPES.has(ext)) {
    fail("unsupported image type", `${where} → "${ext}" (${[...IMAGE_TYPES].join(", ")})`);
  }

  const file = path.join(PUBLIC, image.src);
  if (!existsSync(file) || !statSync(file).isFile()) {
    fail("referenced image is missing", `${where} → ${file}`);
    return;
  }

  // Alt is typed as required, which stops it being forgotten but not being
  // emptied. An empty alt is valid ONLY as a deliberate decorative marker, and
  // a product photograph is never decorative.
  // Both languages (B11): the English site must not read Spanish alt text.
  for (const locale of ["es", "en"]) {
    const alt = image.alt?.[locale];
    if (typeof alt !== "string" || alt.trim() === "") {
      fail(`product image has no ${locale} alt text`, where);
    }
  }

  if (!Number.isInteger(image.width) || !Number.isInteger(image.height)) {
    fail("width/height must be whole pixels", `${where} → ${image.width}x${image.height}`);
    return;
  }
  if (image.width <= 0 || image.height <= 0) {
    fail("width/height must be positive", `${where} → ${image.width}x${image.height}`);
    return;
  }

  const real = intrinsicSize(file);
  if (real && (real.width !== image.width || real.height !== image.height)) {
    fail(
      "declared size does not match the file",
      `${where} → declared ${image.width}x${image.height}, file is ${real.width}x${real.height}. ` +
        `next/image reserves the declared box, so this ships as a layout shift.`,
    );
  }
}

for (const [slug, entry] of Object.entries(MEDIA)) {
  if (!slugs.has(slug)) {
    fail("media declared for an unknown product", `"${slug}" is not a slug in the catalog`);
    continue;
  }

  const seen = new Map();

  for (const role of IMAGE_ROLES) {
    const image = entry[role];
    if (image === undefined || image === null) continue;
    checkImage(slug, role, image);
    seen.set(image.src, [...(seen.get(image.src) ?? []), role]);
  }

  const alternates = entry.alternates ?? [];
  if (!Array.isArray(alternates)) {
    fail("alternates must be an array", slug);
  } else {
    alternates.forEach((image, i) => {
      checkImage(slug, `alternates[${i}]`, image);
      seen.set(image.src, [...(seen.get(image.src) ?? []), `alternates[${i}]`]);
    });
  }

  /*
   * One file in two roles is always a mistake rather than a shortcut: the
   * surfaces treat the roles differently — `primary` becomes the social card,
   * `poster` becomes the 3D fallback — so the same bytes in both means one of
   * them is standing in for an asset that was never made.
   */
  for (const [src, roles] of seen) {
    if (roles.length > 1)
      fail("same file declared in two roles", `${slug} → ${src} (${roles.join(", ")})`);
  }

  if (entry.model !== undefined && entry.model !== null) {
    const ext = path.extname(entry.model).toLowerCase();
    if (!MODEL_TYPES.has(ext)) fail("unsupported model type", `${slug} → "${ext}" (.glb only)`);
    const file = path.join(PUBLIC, entry.model);
    if (!existsSync(file) || !statSync(file).isFile()) {
      fail("referenced model is missing", `${slug} → ${file}`);
    }
  }

  /* A poster is the still of a live scene. Without a model there is no scene,
     and the image is being used as photography under the wrong role. */
  /* A studio still is a render OF the model; without one it would depict
     something no asset contains. */
  /* A studio still renders either the product's own model or the canonical
     NEOGEN container — never a shape no asset contains. It must live in the
     product's own folder, so one product's render can never be declared as
     another's.

     A VERSION SUFFIX IS ALLOWED (`studio-v2.jpg`) and is how a re-render ships:
     images carry a one-year immutable cache and Next's optimizer keys on the
     URL, so re-rendering into the same name leaves visitors on the old picture
     (public/images/README.md). The name still has to be the ROLE plus a
     version — nothing else may sit in that slot. */
  const STUDIO_NAME = new RegExp(`^/images/products/${slug}/studio(-v[0-9]+)?\\.[a-z]+$`);
  if (entry.studio && !STUDIO_NAME.test(entry.studio.src)) {
    fail("studio still outside its product folder", `${slug} → ${entry.studio.src}`);
  }
  if (entry.poster && !entry.model) {
    fail("poster declared without a model", `${slug} — a poster is a still of the 3D scene`);
  }
}

/* --------------------------------------------------- the catalogue set --- */

/* Every product has a render: its own, or one on the shared container, with
   the name the catalogue gives it and both layers on disk. */
for (const product of products) {
  if (!MEDIA[product.slug]?.studio && !MEDIA[product.slug]?.primary) {
    fail("product without a picture", `${product.slug}; add it to catalogueStills.ts and shoot it`);
  }
  const printed = CATALOGUE_STILLS[product.slug];
  if (printed === undefined) continue;
  if (printed !== product.name) {
    fail(
      "label printed with another name",
      `${product.slug} → "${printed}", not "${product.name}"`,
    );
  }
  for (const src of Object.values(catalogueFiles(product.slug))) {
    if (!existsSync(path.join(PUBLIC, src))) {
      fail("catalogue render is missing", `${src}; run npm run capture:catalogue`);
    }
  }
}

/* ------------------------------------------------- the travelling vial --- */

/*
 * THE VIAL TRANSITION'S LAYERS MUST BE CUT FROM THE STILL THE CARD SHOWS.
 *
 * The catalogue card draws a product's studio still as two pictures — the set
 * and the object cut out of it (`components/vial-transition`) — so the object
 * can leave the card on its own. They are named after the still they split
 * (`studio-v10-ground.jpg`, `studio-v10-specimen.png`). A still re-rendered
 * into a new version without re-cutting would leave the card showing the old
 * render recombined, silently; this is where that fails instead.
 */
const SPECIMENS = JSON.parse(readFileSync("src/components/vial-transition/specimens.json", "utf8"));
for (const [slug, specimen] of Object.entries(SPECIMENS)) {
  const studio = MEDIA[slug]?.studio;
  if (!studio) {
    fail("vial-transition layers for a product with no studio still", slug);
    continue;
  }
  const ext = path.posix.extname(studio.src);
  const stem = studio.src.slice(0, -ext.length);
  const expected = { ground: `${stem}-ground.jpg`, specimen: `${stem}-specimen.png` };
  for (const layer of ["ground", "specimen"]) {
    if (specimen[layer] !== expected[layer]) {
      fail(
        "vial-transition layers cut from another still",
        `${slug} → ${specimen[layer]}, but the declared still is ${studio.src}; ` +
          `re-run npm run capture:specimen -- ${slug}`,
      );
    } else if (!existsSync(path.join(PUBLIC, specimen[layer]))) {
      fail("vial-transition layer is missing", `${slug} → ${specimen[layer]}`);
    }
  }
  /* A flagship's stand-in is the live vial's photograph: it must be of the
     model the product page loads, in the live box the page draws. */
  const stage = specimen.stage;
  if (stage) {
    if (stage.model !== MEDIA[slug].model) {
      fail(
        "stand-in photographed from another model",
        `${slug} → ${stage.model}, but the page loads ${MEDIA[slug].model}; ` +
          `re-run npm run capture:specimen -- ${slug} --stage`,
      );
    }
    if (stage.margin !== LIVE_FRAME_MARGIN) {
      fail(
        "stand-in photographed in another live box",
        `${slug} → margin ${stage.margin}, LIVE_FRAME_MARGIN is ${LIVE_FRAME_MARGIN}; ` +
          `re-run npm run capture:specimen -- ${slug} --stage`,
      );
    }
    if (!existsSync(path.join(PUBLIC, stage.src))) {
      fail("stand-in is missing", `${slug} → ${stage.src}`);
    }
  } else if (MEDIA[slug].model && products.find((p) => p.slug === slug)?.world) {
    fail("flagship without a stand-in", `${slug}; run npm run capture:specimen -- ${slug} --stage`);
  }
  if (specimen.frame.width !== studio.width || specimen.frame.height !== studio.height) {
    fail(
      "vial-transition frame disagrees with the still",
      `${slug} → ${specimen.frame.width}×${specimen.frame.height}, still ${studio.width}×${studio.height}`,
    );
  }
}

/* --------------------------------------------- the specifications ribbon --- */

/*
 * THE BENCH'S VIAL IS THE CONTAINER, BARE. The ribbon (`spec-ribbon`) stands a
 * render of the vial without its label at the edge of every product's section
 * 02 and winds its band round it. Every product ships in one container: a
 * product with a model of its own differs from RETA's only in the label's
 * picture, and one without is shot on RETA's (the studio reads
 * `MEDIA.reta.model`). A model re-exported in another shape, glass or cap — or
 * a product moved onto another container — would stand the wrong vial on every
 * bench, silently.
 */
if (!existsSync(path.join(PUBLIC, BENCH.vial.src))) {
  // Decorative (alt=""): the panel beside it says everything.
  fail("ribbon bench still is missing", BENCH.vial.src);
}
for (const [slug, entry] of Object.entries(MEDIA)) {
  if (!entry.model || !existsSync(path.join(PUBLIC, entry.model))) continue;
  const { vial } = benchFor(slug);
  if (!existsSync(path.join(PUBLIC, vial.src))) fail("ribbon bench still is missing", vial.src);
  if (containerOf(entry.model) !== containerOf(vial.model)) {
    fail(
      "ribbon bench still is of another container",
      `${slug} loads ${entry.model}, which differs from ${vial.model} (the still's) ` +
        "beyond its label; re-render the still (components/spec-ribbon/README.md)",
    );
  }
}
if (MEDIA.reta?.model !== BENCH.vial.model) {
  fail(
    "ribbon bench still is not of the canonical container",
    `the still was rendered from ${BENCH.vial.model}; products without a model ship in ` +
      `${MEDIA.reta?.model} — re-render the still, or name its model (spec-ribbon/benches.ts)`,
  );
}

/**
 * What a model is apart from its label's picture: every byte of its geometry
 * and every setting of its meshes, nodes and materials — names aside.
 */
function containerOf(src) {
  const buf = readFileSync(path.join(PUBLIC, src));
  let json = null;
  let bin = null;
  for (let offset = 12; offset < buf.length;) {
    const length = buf.readUInt32LE(offset);
    const type = buf.readUInt32LE(offset + 4);
    const data = buf.subarray(offset + 8, offset + 8 + length);
    if (type === 0x4e4f534a) json = JSON.parse(data.toString("utf8"));
    else if (type === 0x004e4942) bin = data;
    offset += 8 + length;
  }
  const pictures = new Set((json.images ?? []).map((image) => image.bufferView));
  const hash = createHash("sha256");
  json.bufferViews.forEach((view, i) => {
    const start = view.byteOffset ?? 0;
    if (!pictures.has(i)) hash.update(bin.subarray(start, start + view.byteLength));
  });
  const unnamed = (value) =>
    JSON.stringify(value ?? [], (key, v) => (key === "name" ? undefined : v));
  for (const part of ["accessors", "meshes", "nodes", "materials", "textures", "samplers"]) {
    hash.update(unnamed(json[part]));
  }
  return hash.digest("hex");
}

/* ------------------------------------------------ the homepage's stand-ins --- */

/*
 * A HOMEPAGE STAGE'S STAND-IN IS ITS LIVE VIAL'S FIRST FRAME
 * (`components/experience/StageStandIn`). Photographed from the model the
 * stage loads (`npm run capture:home`); a model re-exported or re-labelled
 * without a re-take would show the old vial until the live one replaced it.
 */
const HOME_STAND_INS = JSON.parse(
  readFileSync("src/components/experience/homeStandIns.json", "utf8"),
);
const HOME_PRODUCT = { hero: "reta", reta: "reta", glow: "glow", "ghk-cu": "ghk-cu" };
for (const [stage, tiers] of Object.entries(HOME_STAND_INS)) {
  const product = HOME_PRODUCT[stage];
  if (!product) {
    fail("stand-in for an unknown homepage stage", stage);
    continue;
  }
  for (const shot of Object.values(tiers)) {
    if (!shot) continue;
    if (!existsSync(path.join(PUBLIC, shot.src))) {
      fail("homepage stand-in is missing", `${stage} → ${shot.src}`);
    }
    if (shot.model !== MEDIA[product]?.model) {
      fail(
        "homepage stand-in photographed from another model",
        `${stage} → ${shot.model}, but the stage loads ${MEDIA[product]?.model ?? "no model"}; ` +
          "re-run npm run capture:home",
      );
    }
  }
}

/* ------------------------------------------------------------ draft art --- */

/*
 * DRAFT ARTWORK IS ANNOUNCED, NOT REMEMBERED.
 *
 * A model may carry a label that is still being designed — useful to look at,
 * not publishable as it stands. The entry has to point at a model the registry
 * actually declares, so the list cannot rot into a note about a file nobody
 * serves any more; and the gate prints it every run, so it is in front of
 * whoever is about to take the site public.
 */
for (const draft of DEMO_ARTWORK) {
  /* An entry names either a served model or a published image of one, and what
     it names has to be something a product actually declares — otherwise the
     list rots into notes about files nobody serves. */
  const subject = draft.model ?? draft.image;
  const used = Object.values(MEDIA).some(
    (m) =>
      m.model === draft.model ||
      (draft.image !== undefined &&
        IMAGE_ROLES.some((role) => m[role] && m[role].src === draft.image)),
  );
  if (!subject) {
    fail("DEMO_ARTWORK entry names nothing", "give it a `model` or an `image`");
  } else if (!used) {
    fail(
      "DEMO_ARTWORK names something no product declares",
      `${subject} — remove the entry, or point a product at it`,
    );
  }
}

/* ---------------------------------------------- the product page's gallery --- */

/*
 * Every presentation has its own label picture, a front that carries its
 * strength, and a record of what was printed on them — equal to the
 * catalogue's. A price list that changes a strength fails here until the
 * picture is shot again (`npm run capture:presentations`).
 */
const printed = JSON.parse(readFileSync("src/content/media/presentationStills.json", "utf8"));
const onDisk = (src) => existsSync(path.join("public", src));
if (!onDisk(SHELF_GROUND)) fail("the shelf every vial stands on is missing", SHELF_GROUND);
if (!onDisk(CLOSURE_FILE)) fail("the gallery's closure picture is missing", CLOSURE_FILE);
for (const product of products) {
  const flagship = Boolean(product.world);
  for (const shape of flagship ? ["wide", "tall"] : []) {
    const scene = sceneFor(product.slug, shape);
    if (!scene || !onDisk(scene.ground)) fail("a flagship has no photographed set", product.slug);
  }
  if (flagship && !onDisk(frontGround(product.slug))) {
    fail("a flagship's gallery has no set", frontGround(product.slug));
  }
  for (const { id, strength } of product.variants) {
    const files = [labelFile(product.slug, id)];
    if (flagship || product.variants.length > 1) files.push(frontFile(product.slug, id));
    /* The photographed set: its three quarters, and a flagship's scene and stand-in. */
    const angle = angleFile(product.slug, id);
    if (angle) files.push(angle);
    if (flagship) {
      files.push(sceneFile(product.slug, id));
      if (id !== product.variants[0].id) {
        const standIn = standInFile(product.slug, id);
        const model = path.posix.basename(MEDIA[product.slug]?.model ?? "", ".glb");
        if (!standIn?.includes(`stand-in-${model}-`)) {
          fail("a presentation has no stand-in of the current model", id);
        } else files.push(standIn);
      }
    }
    for (const file of files) if (!onDisk(file)) fail("a presentation has no picture", file);
    if (printed[id] !== formatStrength(strength)) {
      fail(
        "a presentation's picture prints another strength",
        `${id}: the label says ${printed[id] ?? "nothing"}, the catalogue ${formatStrength(strength)}`,
      );
    }
  }
}
for (const id of Object.keys(printed)) {
  if (!products.some((product) => product.variants.some((v) => v.id === id))) {
    fail("a picture shows a presentation the catalogue does not list", id);
  }
}

/* ---------------------------------------------------------------- report --- */

const declared = Object.keys(MEDIA).length;
const withPhoto = Object.values(MEDIA).filter((m) => m.primary).length;
const withModel = Object.values(MEDIA).filter((m) => m.model).length;
const summary = `${declared} product(s) with declared media / ${withPhoto} with photography / ${withModel} with a model / ${products.length} products in the catalog`;

if (failures.length) {
  console.error(`\nmedia check FAILED — ${failures.length} problem(s)\n`);
  for (const f of failures) console.error(`  ${f}`);
  console.error(`\n${summary}\n`);
  process.exit(1);
}
console.log(`media check passed — ${summary}`);
for (const draft of DEMO_ARTWORK) {
  console.log(`  ! DRAFT ARTWORK — ${draft.model ?? draft.image} prints: ${draft.says}`);
  console.log(`    ${draft.why}`);
}
