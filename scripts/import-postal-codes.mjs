/**
 * POSTAL CODES → MUNICIPALITY AND COLONIAS, for the checkout's address form.
 *
 *   node --experimental-strip-types --import ./scripts/lib/register-ts.mjs \
 *     scripts/import-postal-codes.mjs <path to MX.txt>
 *
 * The source is GeoNames' postal code file for Mexico: `MX.txt`, inside
 * https://download.geonames.org/export/zip/MX.zip. Its licence is CC BY 4.0,
 * which asks for credit: the form gives it (`shipping.source` in the
 * dictionaries), and says the data was adapted. Keep both if this is run again.
 *
 * WHAT IS KEPT, in this order: the municipality, the city where it has another
 * name (or ""), and the colonias. Coordinates and everything else are left out,
 * and no name is corrected or completed.
 *
 * It writes one file per first two digits in `public/postal`, so the browser asks
 * NEOGEN for a region and not for a customer's postal code. Anything that does
 * not look like the file described above stops it before a file is touched.
 */
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

import { sameName, stateForPostalCode } from "../src/domain/checkout/postal.ts";

const OUT = path.resolve(import.meta.dirname, "../public/postal");
/** GeoNames numbers the states as the national statistics office does. */
const STATES =
  "AGU BCN BCS CAM COA COL CHP CHH CMX DUR GUA GRO HID JAL MEX MIC MOR NAY NLE OAX PUE QUE ROO SLP SIN SON TAB TAM TLA VER YUC ZAC".split(
    " ",
  );

const source = process.argv[2];
if (!source) {
  console.error("Say where MX.txt is: scripts/import-postal-codes.mjs <path to MX.txt>");
  process.exit(1);
}

const stop = (line, why) => {
  console.error(`MX.txt, line ${line}: ${why}. Nothing was written.`);
  process.exit(1);
};

const places = new Map();
readFileSync(source, "utf8")
  .split("\n")
  .forEach((row, i) => {
    if (!row) return;
    const cells = row.split("\t").map((cell) => cell.replace(/\s+/g, " ").trim());
    const [country, cp, colonia, , stateCode, city, , town] = cells;
    if (cells.length !== 12 || country !== "MX") stop(i + 1, "not a row for Mexico");
    if (!/^\d{5}$/.test(cp)) stop(i + 1, `"${cp}" is not a postal code`);
    if (!colonia || !city) stop(i + 1, `${cp} has no colonia or no municipality`);
    if (/[<>\p{Cc}]/u.test(colonia + city + town) || Math.max(colonia.length, city.length) > 120)
      stop(i + 1, `${cp} has a name that is not a name`);
    if (stateForPostalCode(cp) !== STATES[Number(stateCode) - 1])
      stop(i + 1, `${cp} is not in the state its first digits say`);
    const place = places.get(cp) ?? { city, town, colonias: new Set() };
    if (place.city !== city) stop(i + 1, `${cp} is in two municipalities`);
    place.colonias.add(colonia);
    places.set(cp, place);
  });
if (places.size < 30_000) stop(0, `only ${places.size} postal codes, and there are over 32,000`);

const order = new Intl.Collator("es", { numeric: true });
const regions = new Map();
for (const [cp, { city, town, colonias }] of [...places].sort(([a], [b]) => (a < b ? -1 : 1))) {
  const line = `${JSON.stringify(cp)}:${JSON.stringify([city, sameName(city, town) ? "" : town, ...[...colonias].sort(order.compare)])}`;
  const region = cp.slice(0, 2);
  regions.set(region, [...(regions.get(region) ?? []), line]);
}

mkdirSync(OUT, { recursive: true });
for (const old of readdirSync(OUT)) if (/^\d\d\.json$/.test(old)) rmSync(path.join(OUT, old));
for (const [region, lines] of regions)
  writeFileSync(path.join(OUT, `${region}.json`), `{\n${lines.join(",\n")}\n}\n`);
console.log(`${places.size} postal codes in ${regions.size} files, in public/postal`);
