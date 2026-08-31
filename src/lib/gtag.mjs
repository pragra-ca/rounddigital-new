/* Google Analytics 4 — measurement, under Consent Mode v2.
   ---------------------------------------------------------------------------
   The property (G-HP89F33N9C) existed for some time before this file did, and
   reported nothing, because creating a property in the GA console and shipping
   a tag are two separate acts. The ID is hard-coded rather than read from an
   unset environment variable precisely so that failure cannot recur silently:
   if analytics stops working, it is because of something visible in this file,
   not because of a missing key in a dashboard nobody thought to check.

   A measurement ID is public by design — it is readable in the page source of
   every site that uses one — so there is nothing to protect by hiding it.
   NEXT_PUBLIC_GA_ID overrides it for a staging property. */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-HP89F33N9C";

/* Analytics runs in production only. A dev server would otherwise pollute the
   property with localhost traffic, which is the second most common reason a
   GA4 report cannot be trusted. Set NEXT_PUBLIC_GA_DEBUG=1 in .env.local to
   verify the tag end-to-end without deploying. */
export const GA_ENABLED =
  Boolean(GA_ID) &&
  (process.env.NODE_ENV === "production" || process.env.NEXT_PUBLIC_GA_DEBUG === "1");

/* Mirrors the theme preference key in src/components/system/theme.jsx. Two
   stored values only: "granted" and "denied". Absent means undecided, which is
   what makes the banner appear. */
export const CONSENT_KEY = "rds-consent";

export function readConsent() {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    /* Storage blocked (private mode, locked-down browser). Undecided is the
       correct reading: we have no record of consent, so we have none. */
    return null;
  }
}

export function writeConsent(value) {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* Storage blocked. The choice still applies to this page view via the
       gtag consent update below; it just will not survive a reload. */
  }
}

function gtag(...args) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(args);
}

/* Called when the reader accepts or declines. `analytics_storage` is the only
   signal that moves: this site runs no advertising tags, so the ad_* signals
   stay denied permanently rather than being granted along with analytics. */
export function updateConsent(value) {
  gtag("consent", "update", {
    analytics_storage: value === "granted" ? "granted" : "denied",
  });
}

/* Next.js client-side navigation does not reload the document, so gtag never
   sees the second page and every visit reports as a single-page session. This
   is the fix, wired to routeChangeComplete in _app.js. The initial load is NOT
   sent here — gtag('config') already sends it — so pageviews are not doubled. */
export function pageview(url) {
  if (!GA_ENABLED) return;
  gtag("event", "page_view", {
    page_path: url,
    page_location: window.location.href,
    page_title: document.title,
  });
}

/* Available for later use — an RFP submission or capability-statement download
   is worth more than a pageview. Nothing calls this yet. */
export function event(name, params = {}) {
  if (!GA_ENABLED) return;
  gtag("event", name, params);
}

/* The synchronous <head> script.
   ---------------------------------------------------------------------------
   Ordering is the whole point. gtag.js replays window.dataLayer in order when
   it boots, so the consent default has to be queued BEFORE the library loads
   or the first hit goes out unconsented. That rules out setting consent from a
   React effect — hydration happens long after gtag.js has run.

   It also reads the stored choice here rather than waiting for the banner to
   mount, so a returning reader who already accepted is measured on their
   landing page instead of from their second page onward.

   No anonymize_ip here: that is a Universal Analytics parameter and GA4
   ignores it. GA4 discards the full IP after deriving coarse location and
   never writes it to the property, so passing the flag would only imply a
   protection it is not the source of.

   The script injects gtag.js itself rather than sitting beside a
   <script async src> in _document. next/document's <Head> reorders its
   children by tag type: it hoisted the async library to just after the
   viewport meta while leaving this inline block ~6.6KB further down, so the
   rendered document loaded the library first and the consent default lost the
   race whenever gtag.js came from cache. Injecting from here makes the order
   a sequence of statements in one script instead of a property of where two
   sibling elements happen to land in the head. */
export function consentInitScript() {
  return `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}
var c=null;try{c=localStorage.getItem(${JSON.stringify(CONSENT_KEY)})}catch(e){}
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:c==='granted'?'granted':'denied',functionality_storage:'granted',security_storage:'granted',wait_for_update:500});
gtag('js',new Date());
gtag('config',${JSON.stringify(GA_ID)});
var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(${JSON.stringify(GA_ID)});document.head.appendChild(s);`;
}
