import { useEffect } from "react";
import { useRouter } from "next/router";
import "@/styles/globals.css";
import "@/styles/system.css";
import { fontVars } from "@/lib/fonts";
import { GA_ENABLED, pageview } from "@/lib/gtag.mjs";

export default function App({ Component, pageProps }) {
  const router = useRouter();

  // Client-side navigation does not reload the document, so gtag never sees
  // any page after the first one and every visit reports as a one-page
  // session. Only routeChangeComplete is wired: the landing page is already
  // sent by gtag('config') in _document.js, and sending it here as well would
  // double-count it.
  useEffect(() => {
    if (!GA_ENABLED) return undefined;
    router.events.on("routeChangeComplete", pageview);
    return () => router.events.off("routeChangeComplete", pageview);
  }, [router.events]);

  // The font CSS variables are attached at the app root so both the legacy
  // `.rd` tree and the new `.rds` system can resolve them during migration.
  return (
    <div className={fontVars} style={{ display: "contents" }}>
      <Component {...pageProps} />
    </div>
  );
}
