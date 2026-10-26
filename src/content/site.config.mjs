// Site-wide config: NAP, display flags and every unconfirmed value.
//
// A value that has not been confirmed in writing is `null` with a
// `TODO CONFIRM:` note. Components must read these through `confirmed()` and
// render nothing while the value is null. See truth rules in the brief.
//
// Prices are never published: every pricing slot is a "Request a quote" CTA.

export const FLAGS = Object.freeze({
  SHOW_LEADERSHIP_NAMES: false, // TODO CONFIRM: cap table and minute book match
  SHOW_CLIENT_LOGOS: false, // TODO CONFIRM: client logos with written permission
  SHOW_TESTIMONIALS: false, // TODO CONFIRM: real, attributable testimonials
});

export const NAP = Object.freeze({
  legalName: "Round Digital Inc.",
  brand: "Round Digital",
  dba: "Perfectum AI",
  url: "https://www.round.digital",
  address: Object.freeze({
    streetAddress: "160B - 110 Matheson Blvd W",
    addressLocality: "Mississauga",
    addressRegion: "ON",
    postalCode: "L5M 6B8", // already published in organization.mjs; owner to re-confirm
    addressCountry: "CA",
  }),
  registeredOffice: "Cheyenne, WY (registered address only)",
  email: Object.freeze({
    sales: "hello@round.digital",
    careers: "careers@round.digital",
    contracts: "contracts@round.digital",
  }),
});

export const CONFIRM = Object.freeze({
  phone: null, // TODO CONFIRM: +1-647-629-5429 or +1-905-407-5009
  geo: null, // TODO CONFIRM: { latitude, longitude } for the Mississauga office
  openingHours: null, // TODO CONFIRM: e.g. "Mo-Fr 09:00-17:00"
  bookingUrl: null, // TODO CONFIRM: 20-minute call booking link
  replyWithin: null, // TODO CONFIRM: e.g. "1 business day" (request-talent auto-reply)
  shortlistDays: null, // TODO CONFIRM: e.g. "5–10" business days to shortlist
  thaLicence: null, // TODO CONFIRM: Ontario THA/recruiter licence number(s)
  weconnectTarget: null, // TODO CONFIRM: Q4 2026 or Q1 2027
  samUei: null, // TODO CONFIRM: SAM.gov UEI / CAGE
  usEmploymentVehicle: null, // TODO CONFIRM: W-2 via US entity/EOR, or C2C
  vmsPlatforms: null, // TODO CONFIRM: MSP/VMS programmes we are onboarded to
  crm: null, // TODO CONFIRM: CRM for lead routing (HubSpot?)
  ats: null, // TODO CONFIRM: ATS to replace src/data/jobs.js
});

// Returns the confirmed value, or null. Throws on unknown keys so a typo
// can't silently hide a section forever.
export function confirmed(key) {
  if (!(key in CONFIRM)) throw new Error(`Unknown CONFIRM key: ${key}`);
  return CONFIRM[key];
}
