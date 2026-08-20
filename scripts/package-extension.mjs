import { mkdir, rm, stat } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const outputDirectory = resolve(root, "dist");
const outputPath = resolve(outputDirectory, "jetzt-chrome-revival-mv3-1.3.0.zip");
const extensionEntries = [
  "manifest.json",
  "background.js",
  "bookmarklet.js",
  "chrome-config.js",
  "localstorage-config.js",
  "jetzt.css",
  "jetzt.js",
  "jetzt-solid.min.js",
  "img",
  "modules",
  "options"
];

await mkdir(outputDirectory, {recursive: true});
await rm(outputPath, {force: true});

execFileSync("zip", ["-qr", outputPath, ...extensionEntries], {
  cwd: root,
  stdio: "inherit"
});

const archive = await stat(outputPath);
if (archive.size === 0) {
  throw new Error("Package archive was created but is empty.");
}

console.log(`Created ${outputPath} (${archive.size} bytes).`);
