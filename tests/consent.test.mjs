import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CONSENT_KEY,
  GA_ID,
  GA_ENABLED,
  consentInitScript,
  readConsent,
  updateConsent,
  writeConsent,
  pageview,
  event,
} from "../src/lib/gtag.mjs";

const script = consentInitScript();

/* --- The ordering guarantee ---------------------------------------------
   gtag.js replays window.dataLayer in order when it boots. If the consent
   default is queued after the config call, the first hit leaves before anyone
   has agreed to it — the tag would appear to work while being unlawful. This
   is the one property of this file that cannot be checked by looking at the
   page, so it is checked here. */
test("queues the consent default before the GA config call", () => {
  const consentAt = script.indexOf("'consent','default'");
  const configAt = script.indexOf("'config'");
  assert.ok(consentAt > -1, "no consent default in the init script");
  assert.ok(configAt > -1, "no config call in the init script");
  assert.ok(consentAt < configAt, "consent default must precede gtag('config')");
});

/* The regression this file exists for.
   The first cut of this shipped two sibling tags in _document — an inline
   consent script followed by <script async src="...gtag/js">. next/document's
   <Head> reorders its children by tag type, and hoisted the async library to
   just after the viewport meta while leaving the inline block ~6.6KB further
   down the document. The rendered page therefore loaded gtag.js BEFORE the
   consent default was queued, and a cached library would fire an unconsented
   hit. The loader is now injected from inside this script, so the order is a
   sequence of statements rather than a property of document position. */
test("injects the GA library itself, after the consent default", () => {
  const consentAt = script.indexOf("'consent','default'");
  const injectAt = script.indexOf("googletagmanager.com/gtag/js");
  assert.ok(injectAt > -1, "init script must inject gtag.js itself, not rely on a sibling tag");
  assert.ok(consentAt < injectAt, "the library must not be requested before consent is set");
  assert.match(script, /document\.head\.appendChild\(s\)/);
});

test("creates the dataLayer before anything pushes to it", () => {
  const layerAt = script.indexOf("window.dataLayer=window.dataLayer||[]");
  assert.equal(layerAt, 0, "dataLayer must be initialised first");
});

/* --- Denied by default --------------------------------------------------- */
test("denies analytics storage when there is no stored choice", () => {
  assert.match(script, /analytics_storage:c==='granted'\?'granted':'denied'/);
});

test("reads the same storage key the banner writes", () => {
  assert.equal(CONSENT_KEY, "rds-consent");
  assert.ok(
    script.includes(`localStorage.getItem(${JSON.stringify(CONSENT_KEY)})`),
    "init script must read the key ConsentBanner writes",
  );
});

test("survives a browser that blocks localStorage", () => {
  // Private mode and locked-down enterprise browsers throw on getItem rather
  // than returning null. An uncaught throw here would break the whole head
  // script and take gtag down with it.
  assert.match(script, /try\{c=localStorage\.getItem\([^)]*\)\}catch\(e\)\{\}/);
});

/* --- Advertising signals stay off ---------------------------------------
   The privacy notice states that no advertising, remarketing or cross-site
   tracking runs here, and that those signals stay off even after a reader
   accepts. That is a published commitment, so it gets a test. */
test("never grants advertising consent signals", () => {
  for (const signal of ["ad_storage", "ad_user_data", "ad_personalization"]) {
    assert.ok(script.includes(`${signal}:'denied'`), `${signal} must default to denied`);
  }
});

test("consent acceptance moves analytics_storage only", () => {
  const pushed = [];
  globalThis.window = { dataLayer: pushed };
  try {
    updateConsent("granted");
  } finally {
    delete globalThis.window;
  }

  assert.equal(pushed.length, 1);
  const [kind, action, payload] = pushed[0];
  assert.equal(kind, "consent");
  assert.equal(action, "update");
  assert.deepEqual(payload, { analytics_storage: "granted" });
  assert.ok(!("ad_storage" in payload), "accepting analytics must not grant ads");
});

test("any value other than granted is treated as a refusal", () => {
  for (const value of ["denied", "", null, undefined, "GRANTED", "yes"]) {
    const pushed = [];
    globalThis.window = { dataLayer: pushed };
    try {
      updateConsent(value);
    } finally {
      delete globalThis.window;
    }
    const expected = value === "granted" ? "granted" : "denied";
    assert.equal(pushed[0][2].analytics_storage, expected, `value ${String(value)}`);
  }
});

/* --- Storage helpers ------------------------------------------------------ */
test("reads undecided when storage is unavailable", () => {
  // No localStorage global in Node — the same condition as a blocked browser.
  assert.equal(readConsent(), null);
});

test("writing consent without storage does not throw", () => {
  assert.doesNotThrow(() => writeConsent("granted"));
});

/* --- The production gate -------------------------------------------------- */
test("stays disabled outside production", () => {
  // Guards against a dev server filling the property with localhost traffic,
  // which is the second most common reason a GA4 report cannot be trusted.
  assert.equal(GA_ENABLED, false, "GA must be off when NODE_ENV is not production");
});

test("emits nothing while disabled", () => {
  const pushed = [];
  globalThis.window = { dataLayer: pushed, location: { href: "https://x/" } };
  globalThis.document = { title: "x" };
  try {
    pageview("/government");
    event("rfp_submitted");
  } finally {
    delete globalThis.window;
    delete globalThis.document;
  }
  assert.equal(pushed.length, 0, "a disabled tag must not queue hits");
});

/* --- The property itself -------------------------------------------------- */
test("points at the Round Digital GA4 property", () => {
  assert.equal(GA_ID, "G-HP89F33N9C");
  assert.ok(script.includes(JSON.stringify(GA_ID)), "config must name the measurement ID");
});
