/** The closed vial's materials, very close: the gallery's closure and the letters of "Materia".
 *  Nothing pale fills a letter: it stands on pale paper. */
import sharp from "sharp";

const M = "3d assets/photo/candidate-v2/macros/macros-";
const X = "3d assets/photo/explora-2026-12/poly-";
await sharp(`${M}seal.png`)
  .extract({ left: 0, top: 0, width: 1600, height: 2000 })
  .webp({ quality: 88 })
  .toFile("public/images/containers/closure-v3.webp");

/* letter → its photograph and the square of it that the letter shows */
const LETTERS = {
  cap: [`${M}cap.png`, 330, 380, 1150],
  metal: [`${X}night.png`, 150, 470, 660],
  glass: [`${X}night.png`, 500, 420, 520],
  label: [`${X}ghk.png`, 2010, 760, 540],
  foot: [`${X}night.png`, 1960, 560, 600],
  "cap-side": [`${X}glow.png`, 110, 430, 760],
};
for (const [name, [file, left, top, size]] of Object.entries(LETTERS)) {
  await sharp(file)
    .extract({ left, top, width: size, height: size })
    .resize(1100)
    .webp({ quality: 86 })
    .toFile(`public/images/brand/materia-${name}-v1.webp`);
}
