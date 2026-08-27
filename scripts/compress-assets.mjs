#!/usr/bin/env node
// Precompress text assets in dist/ with brotli at max quality so the server
// can serve the bytes directly instead of re-compressing on every request.
import { brotliCompressSync, constants } from "node:zlib";
import { readFileSync, writeFileSync, statSync } from "node:fs";
import { readdirSync } from "node:fs";
import { join, extname } from "node:path";

const DIST = new URL("../dist", import.meta.url).pathname;
const COMPRESSIBLE = new Set([".js", ".css", ".html", ".json", ".svg", ".webmanifest", ".txt", ".map"]);

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(p);
    else yield p;
  }
}

let count = 0;
let before = 0;
let after = 0;
for (const file of walk(DIST)) {
  if (!COMPRESSIBLE.has(extname(file)) || file.endsWith(".br")) continue;
  const raw = readFileSync(file);
  const compressed = brotliCompressSync(raw, {
    params: {
      [constants.BROTLI_PARAM_QUALITY]: constants.BROTLI_MAX_QUALITY,
      [constants.BROTLI_PARAM_SIZE_HINT]: raw.length,
    },
  });
  // Only keep the sibling when compression actually helps.
  if (compressed.length < raw.length) {
    writeFileSync(`${file}.br`, compressed);
    count++;
    before += raw.length;
    after += compressed.length;
  }
}
console.log(`brotli precompressed ${count} assets: ${(before / 1024).toFixed(0)}KB -> ${(after / 1024).toFixed(0)}KB`);
