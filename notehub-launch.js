// "Edit in notehub": open a GitHub issue page in notehub's editor.
// Pure functions only, so they can be tested outside the extension.
//
// https://<host>/<owner>/<repo>/issues/<number>
//   → <notehub_url>#/edit/<owner>/<repo>/<number>
//
// An issue body is notehub's own object, so issues go to notehub the way files
// go to metabrowse (veditor-launch.js). Same host rule: the menu only appears
// on issue pages of the host notehub talks to.

import { githubHostFor, validateAppUrl } from "./veditor-launch.js";

export function validateNotehubUrl(value) {
  return validateAppUrl("notehub_url", value);
}

// For chrome.contextMenus documentUrlPatterns. Broader than an issue page
// (it also matches /issues/new); notehubUrlFor does the exact check.
export function issuePatternFor(notehubUrl) {
  return `https://${githubHostFor(notehubUrl)}/*/*/issues/*`;
}

// The notehub URL for an issue page, or null if pageUrl isn't one on the right host.
export function notehubUrlFor(pageUrl, notehubUrl) {
  let page;
  try { page = new URL(pageUrl); } catch { return null; }
  if (page.protocol !== "https:" || page.host !== githubHostFor(notehubUrl)) return null;
  // The query and the anchor (#issuecomment-123) are dropped; a trailing slash is fine.
  const m = page.pathname.match(/^\/([^/]+)\/([^/]+)\/issues\/(\d+)\/?$/);
  if (!m) return null;
  const base = notehubUrl.split("#")[0];
  return `${base}#/edit/${m[1]}/${m[2]}/${m[3]}`;
}
