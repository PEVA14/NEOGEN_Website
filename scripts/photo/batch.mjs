/**
 * THE WHOLE CATALOGUE, set A: one picture per presentation.
 *
 *   node scripts/photo/batch.mjs --labels        print every label, render nothing
 *   node scripts/photo/batch.mjs                 render what is missing
 *   node scripts/photo/batch.mjs --slug semax    one product
 *
 * It writes to `3d assets/photo/catalogue/`, which git ignores, and never to
 * `public/`. About 50 seconds a picture. Stop it whenever you like: a picture
 * that exists is skipped, so running it again carries on. To shoot one again,
 * delete it.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync } from "node:fs";

import { presentations } from "./catalog.mjs";
import { printLabels } from "./label.mjs";

const BLENDER = "/Applications/Blender.app/Contents/MacOS/Blender";
const DIR = "3d assets/photo/catalogue";
mkdirSync(`${DIR}/labels`, { recursive: true });

const only = process.argv.indexOf("--slug");
const jobs = presentations()
  .filter((p) => only === -1 || p.slug === process.argv[only + 1])
  .map((p) => ({ ...p, out: `${DIR}/labels/${p.id}.png`, picture: `${DIR}/${p.id}.jpg` }));
if (!jobs.length) throw new Error("no presentation with that slug");

// Labels are quick, and always printed afresh so none is out of date.
await printLabels(jobs);
console.log(`${jobs.length} labels`);
if (process.argv.includes("--labels")) process.exit();

const missing = jobs.filter((job) => !existsSync(job.picture));
for (const [i, job] of missing.entries()) {
  const raw = `${DIR}/${job.id}.png`;
  const run = (command, args) => {
    const { status, stdout, stderr } = spawnSync(command, args, { encoding: "utf8" });
    if (status) throw new Error(`${job.id}: ${stderr || stdout}`);
  };
  // Without --python-exit-code Blender reports success when the script fails.
  const scene = [
    "-b",
    "--factory-startup",
    "--python-exit-code",
    "1",
    "-P",
    "scripts/photo/shoot.py",
  ];
  const options = [
    "--set",
    "clinical",
    "--label",
    job.out,
    "--contents",
    job.contents,
    "--out",
    raw,
  ];
  run(BLENDER, [...scene, "--", ...options]);
  run("node", ["scripts/photo/finish.mjs", raw, job.picture]);
  rmSync(raw);
  console.log(`${i + 1}/${missing.length}  ${job.id}`);
}
