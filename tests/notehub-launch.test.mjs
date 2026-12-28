// Run: node --test (from the repo root)
import { test } from "node:test";
import assert from "node:assert/strict";
import { validateNotehubUrl, issuePatternFor, notehubUrlFor } from "../notehub-launch.js";

const GHES = "https://bbgithub.example.com/pages/me/notehub.web/";
const PUBLIC = "https://stabledog.github.io/notehub.web/";

test("validateNotehubUrl: off when absent, errors name notehub_url", () => {
  assert.equal(validateNotehubUrl(undefined), null);
  assert.equal(validateNotehubUrl(""), null);
  assert.equal(validateNotehubUrl(GHES), null);
  assert.match(validateNotehubUrl(42), /^notehub_url must be a string/);
  assert.match(validateNotehubUrl("http://x.example.com/"), /^notehub_url must start with https/);
});

test("issuePatternFor: GHES Pages share the host; github.io means github.com", () => {
  assert.equal(issuePatternFor(GHES), "https://bbgithub.example.com/*/*/issues/*");
  assert.equal(issuePatternFor(PUBLIC), "https://github.com/*/*/issues/*");
});

test("notehubUrlFor: rewrites an issue page to notehub's edit route", () => {
  assert.equal(notehubUrlFor("https://github.com/o/r/issues/42", PUBLIC), `${PUBLIC}#/edit/o/r/42`);
  assert.equal(notehubUrlFor("https://bbgithub.example.com/o/r/issues/7/", GHES), `${GHES}#/edit/o/r/7`);
});

test("notehubUrlFor: drops query and anchor, replaces any hash on notehub_url", () => {
  assert.equal(notehubUrlFor("https://github.com/o/r/issues/42?x=1#issuecomment-9", `${PUBLIC}#/`),
    `${PUBLIC}#/edit/o/r/42`);
});

test("notehubUrlFor: null for other hosts and non-issue pages", () => {
  assert.equal(notehubUrlFor("https://github.com/o/r/issues/42", GHES), null);
  assert.equal(notehubUrlFor("https://github.com/o/r/issues/new", PUBLIC), null);
  assert.equal(notehubUrlFor("https://github.com/o/r/issues", PUBLIC), null);
  assert.equal(notehubUrlFor("https://github.com/o/r/issues/42/edit", PUBLIC), null);
  assert.equal(notehubUrlFor("https://github.com/o/r/pull/42", PUBLIC), null);
  assert.equal(notehubUrlFor("not a url", PUBLIC), null);
});
