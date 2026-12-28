// "Edit in veditor": open a GitHub file page in metabrowse's file editor.
// Pure functions only, so they can be tested outside the extension.
//
// https://<host>/<owner>/<repo>/blob/<ref...>/<path...>
//   → <metabrowse_url>#/blob/<owner>/<repo>/<ref...>/<path...>
//
// The editor talks to the GitHub host metabrowse is signed in to, not the one
// in the page URL, so the menu only appears on that host's file pages:
// metabrowse_url's own host (GHES serves Pages from it), or github.com for a
// *.github.io site.

// Returns an error string, or null if the value is usable. Absent, null and ""
// all mean "off" (no menu); anything else must be an https URL.
// Shared with notehub_url (notehub-launch.js), so `key` names the config key.
export function validateAppUrl(key, value) {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string") return `${key} must be a string`;
  let url;
  try { url = new URL(value); } catch { return `${key} must be a URL`; }
  if (url.protocol !== "https:") return `${key} must start with https://`;
  return null;
}

export function validateMetabrowseUrl(value) {
  return validateAppUrl("metabrowse_url", value);
}

// The GitHub host a Pages-hosted app talks to: the app URL's own host on GHES,
// github.com for a *.github.io site.
export function githubHostFor(appUrl) {
  const host = new URL(appUrl).host;
  return host.endsWith(".github.io") ? "github.com" : host;
}

export function blobHostFor(metabrowseUrl) {
  return githubHostFor(metabrowseUrl);
}

// For chrome.contextMenus documentUrlPatterns.
export function blobPatternFor(metabrowseUrl) {
  return `https://${blobHostFor(metabrowseUrl)}/*/*/blob/*`;
}

// The editor URL for a file page, or null if pageUrl isn't one on the right host.
export function editorUrlFor(pageUrl, metabrowseUrl) {
  let page;
  try { page = new URL(pageUrl); } catch { return null; }
  if (page.protocol !== "https:" || page.host !== blobHostFor(metabrowseUrl)) return null;
  // The path is already percent-encoded; metabrowse decodes each segment.
  // The query (?plain=1) and the anchor (#L10) are dropped. A ref needs a
  // path after it: /o/r/blob/main alone isn't a file.
  const m = page.pathname.match(/^\/([^/]+)\/([^/]+)\/blob\/([^/]+(?:\/[^/]+)+)$/);
  if (!m) return null;
  const base = metabrowseUrl.split("#")[0];
  return `${base}#/blob/${m[1]}/${m[2]}/${m[3]}`;
}
