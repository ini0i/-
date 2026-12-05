import { readFile } from "node:fs/promises";
import path from "node:path";
import { build } from "esbuild";

const outfile = path.resolve("server/geminiHttp.js");

await build({
  entryPoints: [path.resolve("server/geminiHttp.ts")],
  outfile,
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node20",
  packages: "external",
  legalComments: "none",
});

const source = await readFile(outfile, "utf8");
for (const name of ["handleAnalyze", "handleLine", "handleTranscribe"]) {
  if (!source.includes(name)) throw new Error(`server/geminiHttp.js is missing ${name}.`);
}
if (/AIza[0-9A-Za-z_-]{20,}/.test(source)) {
  throw new Error("server/geminiHttp.js contains an API key.");
}
