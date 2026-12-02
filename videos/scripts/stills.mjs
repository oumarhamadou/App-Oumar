// Renders a contact sheet of stills for visual checks.
// Usage: node scripts/stills.mjs <CompositionId> <outDir> <frame,frame,...>
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";

const [id, outDir, framesArg] = process.argv.slice(2);
const browserExecutable = process.env.REMOTION_BROWSER || null;
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const inputProps = {};
const composition = await selectComposition({ serveUrl, id, inputProps, browserExecutable });
for (const f of framesArg.split(",").map(Number)) {
  await renderStill({
    composition: { ...composition, props: { ...composition.props, withAudio: false } },
    serveUrl,
    frame: f,
    output: path.join(outDir, `${id}_${String(f).padStart(3, "0")}.png`),
    scale: 0.5,
    browserExecutable,
  });
  process.stdout.write(`${f} `);
}
console.log("done");
