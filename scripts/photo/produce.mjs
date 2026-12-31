/**
 * THE CATALOGUE'S PRODUCTION-CANDIDATE LIBRARY: every presentation with an
 * agreed label, photographed one by one in the second calibration of set A.
 *
 *   node scripts/photo/produce.mjs                    render what is missing
 *   node scripts/photo/produce.mjs --only a,b         some presentations, by id
 *   node scripts/photo/produce.mjs --labels           print and check labels only
 *   node scripts/photo/produce.mjs --status           what is done, what is left
 *   node scripts/photo/produce.mjs --lanes 2          two at a time (never more:
 *                                                     the graphics memory is shared)
 *
 * Writes to `3d assets/photo/candidate-v2/` (git-ignored), never over the first
 * library in `3d assets/photo/catalogue/` and never to `public/`. A candidate is
 * not an approved picture: no label here has been compared with a printed one.
 *
 * Stop it whenever you like. `manifest.json` is rewritten after every picture,
 * and a picture counts as done only when its file, its label and its recipe all
 * match, so running it again carries on. It waits, and does not fail, while the
 * battery is low or the disk is nearly full.
 */
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, statfsSync, writeFileSync } from "node:fs";

import sharp from "sharp";

import { generatedProducts } from "../../src/data/catalog/generated.ts";
import { presentations } from "./catalog.mjs";
import { printLabels } from "./label.mjs";

const BLENDER = "/Applications/Blender.app/Contents/MacOS/Blender";
const DIR = "3d assets/photo/candidate-v2";
const RECIPE = { set: "catalogue", width: 2000, height: 2500, samples: 160, calibration: 2 };
const MIN_FREE_GB = 26;
const MIN_BATTERY = 25;

const args = process.argv.slice(2);
const flag = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
for (const d of ["labels", "masters", "web"]) mkdirSync(`${DIR}/${d}`, { recursive: true });

const MANIFEST = `${DIR}/manifest.json`;
const manifest = existsSync(MANIFEST)
  ? JSON.parse(readFileSync(MANIFEST, "utf8"))
  : { library: "candidate-v2", physicalLabelsApproved: false, pictures: {} };
manifest.recipe = RECIPE;
const save = () => {
  writeFileSync(`${MANIFEST}.part`, `${JSON.stringify(manifest, null, 1)}\n`);
  renameSync(`${MANIFEST}.part`, MANIFEST);
};
const hash = (file) => createHash("sha256").update(readFileSync(file)).digest("hex").slice(0, 16);
/** The same presentation is always the same vial, and no two are one vial. */
const seedOf = (id) => parseInt(createHash("sha256").update(id).digest("hex").slice(0, 4), 16) + 1;

// One of each product first, then the rest: a run cut short still covers the range.
const all = presentations();
const first = new Set();
const lead = all.filter((p) => !first.has(p.slug) && first.add(p.slug));
const queue = [...lead, ...all.filter((p) => !lead.includes(p))].map((p) => ({
  ...p,
  seed: seedOf(p.id),
  label: `${DIR}/labels/${p.id}.png`,
  master: `${DIR}/masters/${p.id}.png`,
  web: `${DIR}/web/${p.id}.webp`,
}));

// What this library does not cover, and why: never silently left out.
manifest.unsupported = generatedProducts.flatMap((p) =>
  p.variants
    .filter((v) => v.strength.kind !== "solid" && v.strength.kind !== "blend" && v.strength.kind !== "iu")
    .map((v) => ({
      id: v.id,
      slug: p.slug,
      strength: v.strength,
      reason:
        (v.strength.ml ?? 0) > 3
          ? "Its container is not the 3 ml vial and has not been photographed or measured."
          : "The wording of its label is not agreed.",
    })),
);

const recipe = JSON.stringify(RECIPE);
const done = (job) => {
  const m = manifest.pictures[job.id];
  return (
    m?.status === "done" &&
    m.recipe === recipe &&
    existsSync(job.master) &&
    existsSync(job.web) &&
    m.labelHash === (existsSync(job.label) ? hash(job.label) : "")
  );
};

if (args.includes("--status")) {
  const rows = queue.map((j) => [j.id, done(j) ? "done" : (manifest.pictures[j.id]?.status ?? "waiting")]);
  const count = (s) => rows.filter(([, v]) => v === s).length;
  console.log(`${count("done")} done, ${count("failed")} failed, ${rows.length - count("done") - count("failed")} waiting, of ${rows.length}`);
  console.log(`${manifest.unsupported.length} presentations are not supported`);
  for (const [id, v] of rows) if (v === "failed") console.log(`  failed  ${id}: ${manifest.pictures[id].error}`);
  process.exit();
}

const wanted = flag("--only")?.split(",");
const jobs = wanted ? queue.filter((j) => wanted.includes(j.id)) : queue;
if (!jobs.length) throw new Error("no such presentation");

// `printLabels` refuses a strength the catalogue does not sell.
const unprinted = args.includes("--labels") ? jobs : jobs.filter((j) => !existsSync(j.label));
if (unprinted.length) await printLabels(unprinted.map((j) => ({ ...j, out: j.label })));
console.log(`${unprinted.length} labels printed, ${jobs.length} asked for`);
save();
if (args.includes("--labels")) process.exit();

const rest = (ms) => new Promise((go) => setTimeout(go, ms));
async function room() {
  for (let said = false; ; said = true) {
    const { bavail, bsize } = statfsSync(".");
    const free = (bavail * bsize) / 1024 ** 3;
    const power = execFileSync("pmset", ["-g", "batt"], { encoding: "utf8" });
    const level = Number(power.match(/(\d+)%/)?.[1] ?? 100);
    const low = power.includes("Battery Power") && level < MIN_BATTERY;
    if (free > MIN_FREE_GB && !low) return;
    if (!said) console.log(`WAITING  ${low ? `battery ${level}%` : `${free.toFixed(1)} GB free`}`);
    await rest(60_000);
  }
}

const blender = (job, out) =>
  new Promise((ok, fail) => {
    const child = spawn(BLENDER, [
      ..."-b --factory-startup --python-exit-code 1 -P scripts/photo/shoot.py -- --set".split(" "),
      RECIPE.set,
      ...["--label", job.label, "--contents", job.contents, "--seed", String(job.seed)],
      ...["--width", String(RECIPE.width), "--samples", String(RECIPE.samples), "--out", out],
    ]);
    let log = "";
    for (const s of [child.stdout, child.stderr]) s.on("data", (d) => (log = (log + d).slice(-3000)));
    const timer = setTimeout(() => child.kill(), 10 * 60_000);
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) ok();
      else fail(new Error(log.split("\n").filter((l) => /error/i.test(l)).at(-1) ?? `Blender exited ${code}`));
    });
  });

/** A frame is kept only if it is whole: right size, a lit label, ink on it, a white ground. */
async function inspect(file) {
  const image = sharp(file).removeAlpha();
  const { width, height } = await image.metadata();
  if (width !== RECIPE.width || height !== RECIPE.height) throw new Error(`frame is ${width}x${height}`);
  const look = async (left, top, w, h) => {
    const buffer = await sharp(file).removeAlpha().toColourspace("srgb").extract({ left, top, width: w, height: h }).png().toBuffer();
    return sharp(buffer).stats();
  };
  const paper = await look(720, 1700, 560, 120);
  const name = await look(640, 1120, 720, 500);
  const ground = await look(60, 60, 300, 300);
  const mean = (s) => s.channels.reduce((n, c) => n + c.mean, 0) / s.channels.length;
  const check = { paper: mean(paper), nameDarkest: name.channels[0].min, ground: mean(ground) };
  if (check.paper < 190 || check.nameDarkest > 90 || check.ground < 215)
    throw new Error(`frame looks wrong: ${JSON.stringify(check)}`);
  return Object.fromEntries(Object.entries(check).map(([k, v]) => [k, Math.round(v)]));
}

const missing = jobs.filter((j) => !done(j));
console.log(`${missing.length} to photograph`);
let failed = 0;
let next = 0;
async function lane() {
  while (next < missing.length) {
    next += 1;
    await photograph(missing[next - 1], next);
  }
}
async function photograph(job, turn) {
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    await room();
    const started = Date.now();
    const part = `${DIR}/masters/.${job.id}.part.png`;
    const entry = {
      slug: job.slug,
      strength: job.strength,
      nameOnLabel: job.name ?? "owner's artwork",
      contents: job.contents,
      seed: job.seed,
      labelHash: hash(job.label),
      recipe,
      attempt,
    };
    try {
      await blender(job, part);
      entry.check = await inspect(part);
      renameSync(part, job.master);
      await sharp(job.master).toColourspace("srgb").resize(1600).webp({ quality: 88, effort: 5 }).toFile(job.web);
      Object.assign(entry, { status: "done", seconds: Math.round((Date.now() - started) / 1000), at: new Date().toISOString() });
    } catch (error) {
      Object.assign(entry, { status: "failed", error: String(error.message).slice(0, 300), at: new Date().toISOString() });
    }
    manifest.pictures[job.id] = entry;
    save();
    console.log(`${turn}/${missing.length}  ${entry.status}  ${job.id}  ${entry.seconds ?? entry.error}`);
    if (entry.status === "done") break;
    if (attempt === 2) failed += 1;
  }
}
await Promise.all(Array.from({ length: Math.min(2, Number(flag("--lanes") ?? 1)) }, lane));
console.log(`FINISHED  ${missing.length - failed} photographed, ${failed} failed`);
