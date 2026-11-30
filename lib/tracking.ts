// Privacy rules for analytics/advertising tags. Pure functions (no Next.js / React imports) so they can be unit-tested.

export const GA4_MEASUREMENT_ID = "G-Y7E9BLZXRX";
export const META_PIXEL_ID = "1538401167354551";

/**
 * Optional Google Ads conversion tracking (direct). Leave empty to rely on GA4 key events imported into Google Ads.
 * Values are public tag identifiers (not secrets): NEXT_PUBLIC_GOOGLE_ADS_ID = "AW-XXXXXXXXX",
 * labels from Google Ads > Goals > Conversions > (conversion action) > Tag setup.
 */
export const GOOGLE_ADS_ID = /^AW-\d{6,15}$/.test(process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "")
  ? (process.env.NEXT_PUBLIC_GOOGLE_ADS_ID as string)
  : "";
const ADS_LABEL_RE = /^[A-Za-z0-9_-]{4,64}$/;
const label = (v: string | undefined) => (v && ADS_LABEL_RE.test(v) ? v : "");
export const GOOGLE_ADS_LABELS = {
  lead: label(process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL),
  whatsapp: label(process.env.NEXT_PUBLIC_GOOGLE_ADS_WHATSAPP_LABEL),
};

/** Medical treatment pages: no tag is loaded when they are viewed; Meta is never used on them. */
export const TREATMENT_PATHS = ["/hair-transplant", "/cosmetic-surgery", "/dental-aesthetics"] as const;

export function normalizePath(pathname: string): string {
  return pathname.replace(/\/+$/, "") || "/";
}

export function isTreatmentPath(pathname: string): boolean {
  const p = normalizePath(pathname);
  return (TREATMENT_PATHS as readonly string[]).some((t) => p === t || p.startsWith(t + "/"));
}

/** Neutral stand-in path/title for treatment pages (never names a treatment). */
export const MASKED_PATH = "/service-info";

/** Generic page titles sent to Google instead of document.title (which names treatments). */
const GENERIC_TITLES: Record<string, string> = {
  "/": "Home",
  "/why-turkey": "Why Turkiye",
  "/about": "About",
  "/consultation": "Consultation",
  "/privacy-policy": "Privacy Policy",
  "/terms": "Terms of Use",
};

export function genericTitle(pathname: string): string {
  if (isTreatmentPath(pathname)) return "Service information";
  return GENERIC_TITLES[normalizePath(pathname)] ?? "Other page";
}

export const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
/** Advertising click identifiers (Google Ads auto-tagging, Meta). Used only with advertising consent. */
export const CLICK_ID_KEYS = ["gclid", "gbraid", "wbraid", "fbclid"] as const;
const GOOGLE_CLICK_IDS = ["gclid", "gbraid", "wbraid"] as const;

export type Attribution = Partial<Record<(typeof UTM_KEYS)[number] | (typeof CLICK_ID_KEYS)[number], string>>;

const VALUE_RE = /^[A-Za-z0-9._~+\- ]{1,150}$/; // campaign/click-id values: no emails, no URLs, no '@' or '/'

/** Extract campaign parameters (utm_*) and ad click IDs from a landing URL. Anything else is dropped. */
export function extractAttribution(href: string): Attribution {
  const out: Attribution = {};
  try {
    const u = new URL(href);
    for (const k of [...UTM_KEYS, ...CLICK_ID_KEYS]) {
      const v = u.searchParams.get(k);
      if (v && VALUE_RE.test(v)) out[k] = v;
    }
  } catch {
    // ignore
  }
  return out;
}

/**
 * Page URL for Google: real path only for non-treatment pages (treatment pages become MASKED_PATH);
 * query reduced to utm_* (+ Google click IDs only when advertising consent is given); never a hash.
 */
export function sanitizeLocation(href: string, attribution: Attribution = {}, advertising = false): string {
  try {
    const u = new URL(href);
    const path = isTreatmentPath(u.pathname) ? MASKED_PATH : normalizePath(u.pathname);
    const q = new URLSearchParams();
    const merged: Attribution = { ...attribution, ...extractAttribution(href) };
    for (const k of UTM_KEYS) if (merged[k]) q.set(k, merged[k] as string);
    if (advertising) for (const k of GOOGLE_CLICK_IDS) if (merged[k]) q.set(k, merged[k] as string);
    const qs = q.toString();
    return `${u.origin}${path === "/" ? "/" : path}${qs ? `?${qs}` : ""}`;
  } catch {
    return "";
  }
}

/** Referrer for Google: origin only (never a path or query, so no internal treatment URLs or search terms). */
export function sanitizeReferrer(referrer: string): string {
  if (!referrer) return "";
  try {
    return new URL(referrer).origin + "/";
  } catch {
    return "";
  }
}

/** Only these GA4 event parameters may be sent; values are short fixed-vocabulary strings. */
export function sanitizeEventParams(params: Record<string, unknown> = {}): Record<string, string> {
  const out: Record<string, string> = {};
  for (const key of ["event_category", "event_label"]) {
    const v = params[key];
    if (typeof v === "string" && /^[A-Za-z0-9 _-]{1,40}$/.test(v)) out[key] = v;
  }
  return out;
}

/**
 * Site events allowed to reach third parties, and where they may go. Anything not listed is dropped.
 * Meta receives only standard events without parameters and never from treatment pages.
 */
export const EVENT_POLICY: Record<string, { ga4: boolean; ads?: keyof typeof GOOGLE_ADS_LABELS; meta?: "Contact" | "Lead"; onTreatmentPages: boolean }> = {
  whatsapp_click: { ga4: true, ads: "whatsapp", meta: "Contact", onTreatmentPages: true },
  generate_lead: { ga4: true, ads: "lead", meta: "Lead", onTreatmentPages: false },
  consultation_click: { ga4: true, onTreatmentPages: false },
};

export const TRACKING_COOKIE_PATTERNS = [/^_ga($|_)/, /^_gid$/, /^_gat/, /^_gcl_/, /^_fbp$/, /^_fbc$/];
