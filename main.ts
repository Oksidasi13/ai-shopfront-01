// SPDX-License-Identifier: MIT
// Number 7, The Umbrella Hospital: validate the drawing, then emit it.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const bytes = readFileSync(source);

const signature = [137, 80, 78, 71, 13, 10, 26, 10];
for (let i = 0; i < signature.length; i++) {
  if (bytes[i] !== signature[i]) throw new Error("entry.png is not a PNG");
}
if (bytes.length > 1048576) throw new Error("entry.png is over 1 MiB");
// The first chunk is IHDR: type at byte 12, width at 16, height at 20.
if (bytes.subarray(12, 16).toString("latin1") !== "IHDR") {
  throw new Error("entry.png has no IHDR chunk");
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`entry.png is ${width}x${height}, not 1024x1024`);
}
const tail = bytes.subarray(bytes.length - 12).toString("latin1");
if (!tail.includes("IEND")) throw new Error("entry.png has no IEND chunk");

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, "entry.png"));
