import { Html, Head, Main, NextScript } from "next/document";
import { GA_ENABLED, consentInitScript } from "@/lib/gtag.mjs";

// Applies the theme before first paint so a dark-mode reader never sees a
// white flash. Light is the default (this site is read and printed like a
// document); an explicit stored choice wins, otherwise we follow the OS.
//
// Fonts are self-hosted by next/font (see src/lib/fonts.js) — there is
// deliberately no <link> to fonts.googleapis.com here, because that costs a
// render-blocking connection and hurts LCP.
const themeInitScript = `try{var s=localStorage.getItem("rds-theme");var d=s?s==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;if(d)document.documentElement.setAttribute("data-rds-theme","dark")}catch(e){}`;

export default function Document() {
  return (
    <Html lang="en" data-scroll-behavior="smooth">
      <Head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />

        {/* Consent Mode v2. One script, which queues the denied-by-default
            consent state and then injects gtag.js itself.

            It is deliberately not two tags. gtag.js replays window.dataLayer
            when it boots, so the default must already be queued or the first
            hit leaves before anyone has agreed to it — and <Head> reorders its
            children by tag type, which put a sibling <script async src> above
            this block and lost that race. Sequential statements in one script
            cannot be reordered.

            Plain <script> rather than next/script for the same reason: the
            afterInteractive strategy runs this after hydration, long after the
            first hit would have gone out. */}
        {GA_ENABLED && <script dangerouslySetInnerHTML={{ __html: consentInitScript() }} />}
      </Head>
      <body className="antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
