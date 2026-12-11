/**
 * Prepares the KIZUNA wordmark supplied by the client as a transparent PNG
 * (the original has a flat cream background that would show as a block on the
 * pink site background).
 *
 * Usage: node scripts/prepare-logo.mjs
 */
import path from "node:path";

import sharp from "sharp";

const SOURCE = process.env.LOGO_SOURCE ?? "WhatsApp Image 2026-12-06 at 02.28.53.jpeg";
const OUTPUT = path.join("public", "images", "kizuna-wordmark.png");

async function main() {
  const { data, info } = await sharp(SOURCE)
    .trim({ threshold: 12 })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Fade the flat cream background to transparent, keep the burgundy letterforms.
  for (let index = 0; index < data.length; index += 4) {
    const r = data[index];
    const g = data[index + 1];
    const b = data[index + 2];
    const luminance = Math.min(r, g, b);

    let alpha = 255;
    if (luminance >= 244) alpha = 0;
    else if (luminance > 215) alpha = Math.round(((244 - luminance) / 29) * 255);

    data[index + 3] = alpha;
  }

  const result = await sharp(data, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .trim({ threshold: 2 })
    .png({ compressionLevel: 9 })
    .toFile(OUTPUT);

  console.log(
    `logo → ${OUTPUT} (${result.width}×${result.height}, ${Math.round(result.size / 1024)} KB)`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
