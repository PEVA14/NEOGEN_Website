/**
 * EVERY LABEL ON THE PAGES' PICTURES. The passes of `scenes/gallery.py` (one
 * set-up each) become one picture per presentation:
 *
 *   front   the vial cut out to `catalogueStills.BOX`, and the ground it stands on
 *   angle   three quarters, from above
 *   detail  its label, face on, whole
 *
 *   node scripts/photo/gallery.mjs            everything whose passes exist
 *   node scripts/photo/gallery.mjs --only id  one or more presentations
 *
 * Arithmetic, not rendering: seconds, not hours. Writes the site's files and
 * `photoStills.json`, which records which presentations have them.
 * PROVISIONAL. No label has been compared with a printed one.
 */
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";

import { BOX, FRAME } from "../../src/content/media/catalogueStills.ts";
import { generatedProducts } from "../../src/data/catalog/generated.ts";
import { presentations } from "./catalog.mjs";

const BLENDER = "/Applications/Blender.app/Contents/MacOS/Blender";
const RAW = "3d assets/photo/candidate-v2/passes";
const LABELS = "3d assets/photo/candidate-v2/labels";
const RELABEL = "scripts/photo/scenes/relabel-layers.py";
const args = process.argv.slice(2);
const only = args.includes("--only") ? args[args.indexOf("--only") + 1].split(",") : null;

/* `presentations` keeps the registry's order and skips what has no agreed
   label, so each strength finds its variant by its own printed text. */
const PRINT = (s) =>
  ({
    solid: () => `${s.mg} MG`,
    blend: () => `${s.componentsMg.join(" + ")} MG`,
    iu: () => `${s.iu} IU`,
  })[s.kind]?.() ?? null;
const variantOf = new Map(
  generatedProducts.flatMap((p) => p.variants.map((v) => [`${p.slug}|${PRINT(v.strength)}`, v.id])),
);

const list = presentations()
  .filter((p) => !only || only.includes(p.id))
  .map((p) => ({ ...p, variant: variantOf.get(`${p.slug}|${p.strength}`) }))
  .filter((p) => {
    if (!p.variant) throw new Error(`no variant prints ${p.id}`);
    return existsSync(`${LABELS}/${p.id}.png`);
  });

execFileSync(BLENDER, ["-b", "-P", RELABEL, "--", "exr", RAW], { stdio: "ignore" });

const [W, H] = [1600, 2000];
const SETS = {
  front: {
    out: (p) => `public/images/products/${p.slug}/front-v3-${p.variant}.webp`,
    box: [BOX.left, BOX.top, BOX.width, BOX.height],
    mask: `${RAW}/front-mask.png`,
  },
  angle: {
    out: (p) => `public/images/products/${p.slug}/angle-v1-${p.variant}.webp`,
    box: [0, 0, W, H],
    size: [1200, 1500],
  },
  detail: {
    out: (p) => `public/images/products/${p.slug}/label-v3-${p.variant}.webp`,
    box: [0, 0, W, H],
  },
};
if (FRAME.width !== W || FRAME.height !== H) throw new Error("the frame is no longer 1600 x 2000");

const work = `${tmpdir()}/neogen-gallery-${process.pid}`;
mkdirSync(work, { recursive: true });
const run = (cmd, a) =>
  new Promise((ok, no) =>
    spawn(cmd, a, { stdio: "inherit" }).on("exit", (code) =>
      code ? no(new Error(`${a[1]} ${a[3]} failed`)) : ok(),
    ),
  );

const jobs = [];
for (const [set, { out, box, mask, size }] of Object.entries(SETS)) {
  if (!existsSync(`${RAW}/${set}-uv.exr`)) {
    console.log(`${set}: its passes are not there yet`);
    continue;
  }
  const pictures = list.map((p) => ({
    label: `${LABELS}/${p.id}.png`,
    out: out(p),
    box,
    mask,
    size,
    ...(p.contents === "blue" && existsSync(`${RAW}/${set}-blue-white.exr`)
      ? { white: "blue-white", black: "blue-black" }
      : {}),
  }));
  const part = Math.ceil(pictures.length / 3);
  for (let i = 0; i < pictures.length; i += part) {
    const file = `${work}/${set}-${i}.json`;
    writeFileSync(file, JSON.stringify(pictures.slice(i, i + part)));
    jobs.push(["python3", [RELABEL, "make", RAW, set, "0", file]]);
  }
}
/* Two or three at a time: each holds three float pictures, and Blender is busy. */
const lanes = Math.min(3, Math.max(1, Math.floor(availableParallelism() / 4)));
await Promise.all(
  Array.from({ length: lanes }, async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) await run(...job);
  }),
);
execFileSync("python3", [
  RELABEL,
  "ground",
  `${RAW}/front-ground.png`,
  `${RAW}/front.json`,
  "public/images/products/shelf-ground-v3.webp",
]);

if (!only) {
  const record = {};
  for (const p of list) (record[p.slug] ??= []).push(p.variant);
  writeFileSync("src/content/media/photoStills.json", `${JSON.stringify(record, null, 2)}\n`);
}
console.log(`${list.length} presentations`);
