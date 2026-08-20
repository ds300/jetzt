import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import test from "node:test";

const root = resolve(import.meta.dirname, "..");
const manifest = JSON.parse(await readFile(resolve(root, "manifest.json"), "utf8"));
const background = await readFile(resolve(root, "background.js"), "utf8");

test("declares the required Manifest V3 entry points", function () {
  assert.equal(manifest.manifest_version, 3);
  assert.equal(manifest.background.service_worker, "background.js");
  assert.equal(manifest.action.default_title, "Speed-read with Jetzt");
  assert.equal(manifest.options_ui.page, "options/index.html");
});

test("uses a message-based activation path", function () {
  assert.match(background, /chrome\.action\.onClicked/);
  assert.match(background, /chrome\.contextMenus\.onClicked/);
  assert.match(background, /chrome\.tabs\.sendMessage/);
  assert.doesNotMatch(background, /chrome\.browserAction/);
  assert.doesNotMatch(background, /chrome\.tabs\.executeScript/);
});

test("retains only the permissions needed by the current design", function () {
  assert.deepEqual(manifest.permissions.sort(), ["contextMenus", "fontSettings", "storage"]);
  assert.deepEqual(manifest.content_scripts[0].matches, ["http://*/*", "https://*/*", "file:///*"]);
});

