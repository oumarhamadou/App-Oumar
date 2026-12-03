// Renders a few frames of the Montage composition as JPEG stills for review.
// Usage: node scripts/stills.mjs <outDir> <frame> [frame...]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";

const [outDir, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: "Montage" });
for (const f of frames) {
  const frame = Number(f);
  await renderStill({
    serveUrl,
    composition,
    frame,
    imageFormat: "jpeg",
    jpegQuality: 85,
    output: path.join(outDir, `f${String(frame).padStart(3, "0")}.jpg`),
  });
  process.stdout.write(`${frame} `);
}
console.log("\ndone");
