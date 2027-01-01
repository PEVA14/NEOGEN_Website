/** Catalogue, prices, areas and reference counts from src/, read only.
 *  node --experimental-strip-types --import ./scripts/lib/register-ts.mjs <this> */
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), repo = path.resolve(root, "../../../..");
const { referencesForProduct } = await import(path.join(repo, "src/content/research.ts"));
const { parseEffectsFile, publicEffects } = await import(path.join(repo, "src/content/effects/rules.ts"));
const effects = parseEffectsFile(JSON.parse(fs.readFileSync(path.join(repo, "src/content/effects/simple-effects.json")))).file, publicSimpleEffects = (slug, l) => publicEffects(effects, slug, l);
const { getProduct, derivedType } = await import(path.join(repo, "src/data/catalog/index.ts")).then(async (m) => ({ ...m, ...(await import(path.join(repo, "src/data/catalog/productType.ts"))) }));
const b2 = JSON.parse(fs.readFileSync(path.join(root, "../b2/data.json")));
const labels = new Set(fs.readdirSync(path.join(repo, "3d assets/photo/catalogue/labels")).map((f) => f.slice(0, -4)));
const say = (s) => s.kind === "solid" ? `${s.mg} mg` : s.kind === "blend" ? `${s.componentsMg.join(" + ")} mg` : s.kind === "iu" ? `${s.iu} IU` : s.kind === "volume" ? `${s.ml} ml` : `${s.mg} mg / ${s.ml} ml`;
const products = b2.products.map((p) => ({ slug: p.slug, name: p.name, areas: p.areas, refs: referencesForProduct(p.slug).length, fx: publicSimpleEffects(p.slug, "es"), cat: getProduct(p.slug)?.category, type: getProduct(p.slug) ? derivedType(getProduct(p.slug)) : null, fmt: [...new Set(p.variants.map((v) => v.s.kind))],
  v: p.variants.map((v) => { const s = say(v.s), id = `${p.slug}--${s.toLowerCase().replaceAll(/[^a-z0-9.]+/g, "-")}`; return { s, p: v.price ?? null, mg: v.s.mg ?? null, img: labels.has(id) ? id : null }; }) }));
fs.writeFileSync(path.join(root, "shared/data.json"), JSON.stringify(products));
console.log(products.length, products.reduce((n, p) => n + p.v.length, 0), "with picture:", products.flatMap((p) => p.v).filter((v) => v.img).length, "with refs:", products.filter((p) => p.refs).length, products.filter((p) => !p.v[0].img).map((p) => p.slug).join());
