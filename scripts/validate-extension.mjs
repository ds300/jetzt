import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import process from "node:process";

const root = resolve(import.meta.dirname, "..");
const manifestPath = resolve(root, "manifest.json");
const backgroundPath = resolve(root, "background.js");

function check(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
const background = await readFile(backgroundPath, "utf8");

check(manifest.manifest_version === 3, "manifest_version must be 3.");
check(Boolean(manifest.background?.service_worker), "A Manifest V3 service worker is required.");
check(!manifest.background?.scripts, "Manifest V2 background.scripts must be removed.");
check(!Object.hasOwn(manifest, "browser_action"), "browser_action must be replaced with action.");
check(Boolean(manifest.action?.default_title), "A toolbar action title is required.");
check(Boolean(manifest.options_ui?.page), "options_ui must point to the options page.");
check(Array.isArray(manifest.permissions), "permissions must be an array.");
check(!manifest.permissions.includes("activeTab"), "activeTab is not needed for this static content-script design.");
check(!/chrome\.browserAction|chrome\.tabs\.executeScript\s*\(|executeScript\s*\(\s*\{[^}]*\bcode\s*:/.test(background), "The service worker must not use V2 APIs or string script injection.");
check(/chrome\.tabs\.sendMessage/.test(background), "The service worker must communicate with the content script.");

console.log(`Validated ${manifest.name} v${manifest.version} as a Manifest V3 extension.`);
process.exit(0);
