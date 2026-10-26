import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { GA_ENABLED, readConsent, updateConsent, writeConsent } from "@/lib/gtag.mjs";

/* The analytics consent prompt.
   ---------------------------------------------------------------------------
   Appears only when there is no stored choice. The two buttons carry the same
   weight on purpose: under GDPR a refusal must be no harder than an
   acceptance, which rules out the common pattern of a solid "Accept" beside a
   greyed-out text link. Both are the same size, the same shape and one tab
   stop apart.

   Deliberately NOT a modal. The readers this site is built for (procurement
   evaluators working through a capability statement) should not have to
   dismiss an overlay to read a page, and a focus trap on arrival is hostile to
   screen-reader and keyboard users. Declining is fully functional, so nothing
   is withheld behind the choice. */
export default function ConsentBanner() {
  // `undefined` means "not yet read on the client"; `null` is readConsent()'s
  // "undecided", which is the only state that shows the banner. It renders nothing
  // during SSR and the first paint because the server cannot know what is in
  // this reader's localStorage; guessing would produce a hydration mismatch and
  // a visible flash of a banner that should never have shown.
  const [decided, setDecided] = useState(undefined);

  useEffect(() => {
    setDecided(readConsent());
  }, []);

  const choose = useCallback((value) => {
    writeConsent(value);
    updateConsent(value);
    setDecided(value);
  }, []);

  // Nothing to consent to when no tag is running: on a dev server, or if the
  // measurement ID is ever removed. Asking anyway would be a prompt that
  // collects an answer about software the reader is not being measured by.
  if (!GA_ENABLED) return null;
  if (decided !== null) return null;

  return (
    <section className="rds-consent rds-noprint" aria-labelledby="consent-title">
      <div className="rds-consent-inner">
        <div>
          <h2 id="consent-title" className="rds-consent-title">
            Analytics
          </h2>
          <p className="rds-consent-body">
            We would like to count visits with Google Analytics, to see which
            pages are read and which are not. It is off until you say otherwise,
            and the site works identically either way. No advertising or
            cross-site tracking runs here at all.{" "}
            <Link href="/privacy">What we collect</Link>.
          </p>
        </div>

        <div className="rds-consent-actions">
          <button type="button" className="rds-btn rds-btn-ghost rds-btn-sm" onClick={() => choose("denied")}>
            Decline
          </button>
          <button type="button" className="rds-btn rds-btn-primary rds-btn-sm" onClick={() => choose("granted")}>
            Allow
          </button>
        </div>
      </div>
    </section>
  );
}
