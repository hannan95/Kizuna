/**
 * Converts the original product photos in the project root into optimised WebP
 * files under public/images.
 *
 * Usage: npm run images
 *
 * The first four get descriptive names (used on the landing page); the rest are
 * numbered so Phase 2 can pick them up as catalog imagery.
 */
import { mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

import sharp from "sharp";

const ROOT = process.cwd();
const SOURCE_DIR = ROOT;
const OUTPUT_DIR = path.join(ROOT, "public", "images");

const NAMED = [
  ["WhatsApp Image 2026-11-30 at 03.55.41.jpeg", "charm-flower-pup"],
  ["WhatsApp Image 2026-11-30 at 03.55.18.jpeg", "charm-star-dangle"],
  ["WhatsApp Image 2026-11-30 at 03.55.41 (2).jpeg", "charm-heart-web"],
  ["WhatsApp Image 2026-11-30 at 03.55.18 (4).jpeg", "charm-ocean-gull"],
];

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });

  const files = (await readdir(SOURCE_DIR))
    .filter((file) => /^WhatsApp Image .*\.jpe?g$/i.test(file))
    .sort();

  const namedFiles = new Map(NAMED);
  const remaining = files.filter((file) => !namedFiles.has(file));

  const jobs = [];

  for (const [file, name] of NAMED) {
    if (files.includes(file)) jobs.push({ file, name });
  }

  remaining.forEach((file, index) => {
    jobs.push({ file, name: `charm-${String(index + 5).padStart(2, "0")}` });
  });

  const manifest = [];

  for (const { file, name } of jobs) {
    const destination = path.join(OUTPUT_DIR, `${name}.webp`);
    const info = await sharp(path.join(SOURCE_DIR, file))
      .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82, effort: 5 })
      .toFile(destination);

    manifest.push({ source: file, output: `${name}.webp`, width: info.width, height: info.height });
    console.log(`  ${file} → public/images/${name}.webp (${Math.round(info.size / 1024)} KB)`);
  }

  await writeFile(
    path.join(OUTPUT_DIR, "manifest.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8",
  );

  console.log(`\nDone: ${jobs.length} images written to public/images/.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
