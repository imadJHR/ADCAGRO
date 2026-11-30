import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
let sharp;
try {
  sharp = require("sharp");
} catch {
  console.error("Sharp unavailable. Run npm ci with optional dependencies enabled.");
  process.exit(1);
}

const apply = process.argv.includes("--apply");
const sections = [
  ["hero", "Hero"],
  ["about", "About"],
  ["farm", "Farm"],
  ["drones", "Drones"],
  ["agritech", "Agritech"],
];
const prepared = [];

for (const [folder, component] of sections) {
  const relative = "/images/" + folder + "/first-frame.png";
  const original = path.join("public", relative.slice(1));
  const target = original.replace(/\.png$/, ".webp");
  const sourceFile = path.join("components", "sections", folder, component + ".tsx");
  const originalBytes = await fs.readFile(original);
  const source = await fs.readFile(sourceFile, "utf8");
  const candidate = await sharp(originalBytes).webp({ lossless: true, effort: 6 }).toBuffer();
  const before = await sharp(originalBytes).toColourspace("srgb").ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const after = await sharp(candidate).toColourspace("srgb").ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const identical = before.info.width === after.info.width && before.info.height === after.info.height &&
    before.data.equals(after.data);
  const smaller = candidate.length < originalBytes.length;
  const currentWebp = relative.replace(/\.png$/, ".webp");
  if (!source.includes(relative) && !source.includes(currentWebp)) {
    throw new Error("Unexpected poster reference in " + sourceFile);
  }
  const accepted = identical && smaller;
  console.log(JSON.stringify({ folder, originalBytes: originalBytes.length, candidateBytes: candidate.length,
    identicalPixels: identical, accepted, savedBytes: accepted ? originalBytes.length - candidate.length : 0 }));
  if (accepted) prepared.push({ target, candidate, sourceFile, source, relative, currentWebp });
}
if (apply) {
  for (const item of prepared) {
    await fs.writeFile(item.target, item.candidate);
    if (item.source.includes(item.relative)) {
      await fs.writeFile(item.sourceFile, item.source.replace(item.relative, item.currentWebp));
    }
  }
}
console.log(apply ? "Accepted lossless posters applied; originals preserved." : "Dry run. Use --apply to write accepted candidates and update references.");
