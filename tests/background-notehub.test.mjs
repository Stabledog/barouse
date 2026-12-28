// Run: node --test (from the repo root)
// The "Edit in notehub" menu in background.js, against a fake chrome.*.
import { test } from "node:test";
import assert from "node:assert/strict";
import { makeChrome, settle } from "./chrome-stub.mjs";

const NOTEHUB = "https://bbgithub.example.com/pages/me/notehub.web/";
const ISSUE = "https://bbgithub.example.com/o/r/issues/12";

// notehub_url alone: the notehub menu must not depend on metabrowse_url.
const fake = makeChrome({ local: { barouse_config: { sites: [], notehub_url: NOTEHUB } } });
globalThis.chrome = fake.chrome;
await import("../background.js");
const click = (info, tab) => fake.listeners["contextMenus.onClicked"][0](info, tab);

test("menu: Edit in notehub on issue pages only, without metabrowse_url", async () => {
  fake.fire("runtime.onInstalled");
  await settle();
  const menus = fake.calls.filter(([n]) => n === "contextMenus.create").map(([, p]) => p);
  assert.deepEqual(menus.map((m) => [m.id, m.parentId, m.title]), [["notehub-edit", undefined, "Edit in notehub"]]);
  assert.deepEqual(menus[0].documentUrlPatterns, ["https://bbgithub.example.com/*/*/issues/*"]);
});

test("click: opens a popup on notehub's edit route", async () => {
  fake.calls.length = 0;
  click({ menuItemId: "notehub-edit", pageUrl: ISSUE }, { id: 10, windowId: 5 });
  await settle();
  const create = fake.calls.find(([n]) => n === "windows.create");
  assert.equal(create[1].url, `${NOTEHUB}#/edit/o/r/12`);
  assert.equal(create[1].type, "popup");
});

test("click: /issues/new matches the pattern but opens nothing", async () => {
  fake.calls.length = 0;
  click({ menuItemId: "notehub-edit", pageUrl: "https://bbgithub.example.com/o/r/issues/new" }, { id: 10, windowId: 5 });
  await settle();
  assert.equal(fake.calls.some(([n]) => n === "windows.create"), false);
});
