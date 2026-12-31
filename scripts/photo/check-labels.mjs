/**
 * EVERY PICTURE SAYS WHAT THE CATALOGUE SAYS. Each photograph is read back by
 * macOS's own text recognition and its name and strength are compared with the
 * registry's. It proves the right label is on the right picture; it does not
 * prove the label matches a printed one, which nobody has checked.
 *
 *   node scripts/photo/check-labels.mjs                 the pages' label pictures
 *   node scripts/photo/check-labels.mjs --masters       the main batch, as far as it is
 */
import { execFileSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";

import { generatedProducts } from "../../src/data/catalog/generated.ts";
import { presentations } from "./catalog.mjs";

const masters = process.argv.includes("--masters");
const DIR = "3d assets/photo/candidate-v2";
const flat = (s) => s.toUpperCase().replace(/[^A-Z0-9+]/g, "");
/* Shapes the reader confuses at this size, in both texts alike. */
const same = (s) =>
  flat(s)
    .replace(/[OQD]/g, "0")
    .replace(/[IL|]/g, "1")
    .replace(/S/g, "5")
    .replace(/B/g, "8")
    .replace(/Z/g, "2");

const strengthText = (s) =>
  s.kind === "solid"
    ? `${s.mg} MG`
    : s.kind === "blend"
      ? `${s.componentsMg.join(" + ")} MG`
      : s.kind === "iu"
        ? `${s.iu} IU`
        : null;
const variantOf = new Map(
  generatedProducts.flatMap((p) =>
    p.variants.map((v) => [`${p.slug}|${strengthText(v.strength)}`, v.id]),
  ),
);
const SHEET_NAMES = { reta: "RETATRUTIDE", glow: "GLOW", "ghk-cu": "GHK-Cu" };
const list = presentations()
  .map((p) => ({
    ...p,
    name: p.name ?? SHEET_NAMES[p.slug],
    file: masters
      ? `${DIR}/masters/${p.id}.png`
      : `public/images/products/${p.slug}/label-v3-${variantOf.get(`${p.slug}|${p.strength}`)}.webp`,
  }))
  .filter((p) => existsSync(p.file));

const bin = `${tmpdir()}/neogen-read-labels`;
execFileSync("swiftc", ["-O", "scripts/photo/read-labels.swift", "-o", bin], { stdio: "inherit" });
const read = new Map(
  execFileSync(
    bin,
    list.map((p) => p.file),
    { encoding: "utf8", maxBuffer: 1e8 },
  )
    .trim()
    .split("\n")
    .map((line) => line.split("\t")),
);
/** Whether what was read is this presentation's label: its name, and its strength on a line. */
function says(text, p) {
  const lines = text.split(" | ");
  return (
    same(lines.join("")).includes(same(p.name)) &&
    lines.some(
      (l) => same(l) === same(p.strength) || same(l).endsWith(same(p.name) + same(p.strength)),
    )
  );
}
const wrong = [];
let fooled = 0;
for (const [i, p] of list.entries()) {
  const text = read.get(p.file) ?? "";
  if (!says(text, p)) wrong.push({ id: p.id, want: `${p.name} / ${p.strength}`, read: text });
  /* The control: no picture may also pass for the presentation next to it. */
  const other = list[(i + 1) % list.length];
  if (says(text, other) && `${other.name}${other.strength}` !== `${p.name}${p.strength}`)
    fooled += 1;
}
if (fooled) throw new Error(`the reader cannot tell ${fooled} labels from their neighbours'`);
console.log(`${list.length - wrong.length} of ${list.length} read back as the catalogue has them`);
for (const w of wrong) console.log(`  ${w.id}\n    wants ${w.want}\n    reads ${w.read}`);
writeFileSync(
  `${DIR}/labels-read-${masters ? "masters" : "pages"}.json`,
  JSON.stringify({ at: new Date().toISOString(), checked: list.length, wrong }, null, 1),
);
