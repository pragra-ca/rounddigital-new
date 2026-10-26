import { FACTS } from "./facts.mjs";
import { NAP, confirmed } from "./site.config.mjs";

// Stable node id so page-level schema (Article, JobPosting, Service) can point
// at one Organization instead of restating a thinner copy of it.
export const ORG_ID = `${NAP.url}/#organization`;

const POSTAL = {
  Mississauga: {
    streetAddress: "160B - 110 Matheson Blvd W",
    addressLocality: "Mississauga",
    addressRegion: "ON",
    postalCode: "L5M 6B8",
    addressCountry: "CA",
  },
  Noida: {
    addressLocality: "Noida",
    addressRegion: "UP",
    addressCountry: "IN",
  },
};

// Only delivery locations become published postal addresses. A registered
// agent address is not a place of business and must not read as one.
export function buildOrganizationSchema({ baseUrl, description }) {
  const address = FACTS.locations
    .filter((l) => l.status === "delivery")
    .map((l) => ({ "@type": "PostalAddress", ...POSTAL[l.city] }))
    .filter((a) => a.addressLocality);

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: FACTS.legalName,
    url: baseUrl,
    logo: `${baseUrl}/favicon.svg`,
    description,
    address,
    // Phone stays out until the owner confirms which number is canonical.
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      email: NAP.email.sales,
      ...(confirmed("phone") ? { telephone: confirmed("phone") } : {}),
      areaServed: ["CA", "US", "IN"],
      availableLanguage: "English",
    },
    sameAs: ["https://www.linkedin.com/company/rounddigital/"],
    foundingDate: "2017",
    numberOfEmployees: { "@type": "QuantitativeValue", value: FACTS.employeeCount },
    knowsAbout: [
      "Artificial Intelligence Enablement",
      "AI Governance",
      "Custom Software Engineering",
      "Cloud Engineering",
      "Cybersecurity",
      "Data Engineering",
      "Survey Research and Public Opinion Polling",
      "Program Evaluation",
      "IT Staff Augmentation",
      "Technical Training and Workforce Development",
    ],
  };
}
