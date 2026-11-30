"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useConsent } from "@/contexts/ConsentContext";
import {
  EVENT_POLICY,
  GA4_MEASUREMENT_ID,
  GOOGLE_ADS_ID,
  GOOGLE_ADS_LABELS,
  META_PIXEL_ID,
  extractAttribution,
  genericTitle,
  isTreatmentPath,
  sanitizeEventParams,
  sanitizeLocation,
  sanitizeReferrer,
  type Attribution,
} from "@/lib/tracking";

/**
 * Consent-first measurement (Google Consent Mode v2, "basic" implementation):
 * - Before the visitor opts in, no Google or Meta script is loaded and nothing is sent (no cookieless pings).
 * - "Analytics" choice -> GA4. "Advertising" choice -> Google Ads conversion measurement (if configured) + Meta Pixel.
 *   ad_personalization is always denied; Google Signals and ad personalisation are off (no remarketing).
 * - Treatment pages: no tag loads when they are viewed. With consent, a WhatsApp click there is recorded once to
 *   Google only, under a neutral page name/path; GA4 is then disabled for that page. Meta is never used there.
 * - Google receives generic page titles, sanitised URLs (utm_* and, with advertising consent, Google click IDs only)
 *   and an origin-only referrer. Meta receives PageView/Contact/Lead without parameters; automatic configuration off.
 * - Form contents, treatment interest and contact details are never sent. Tags never load on *.vercel.app previews.
 */

type RwWindow = Window & {
  dataLayer?: unknown[];
  __rwTrackersLoaded?: boolean;
  __rwGoogle?: "page" | "oneshot";
  __rwMeta?: boolean;
  [key: string]: unknown;
};

const ATTR_KEY = "rw_landing";
const ATTR_USED_KEY = "rw_landing_used";

function session(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

/** Keep the campaign parameters / ad click IDs of the landing URL for this visit only (first-party, not sent anywhere). */
function rememberLanding() {
  const a = extractAttribution(window.location.href);
  if (Object.keys(a).length === 0) return;
  const s = session();
  try {
    s?.setItem(ATTR_KEY, JSON.stringify(a));
    s?.removeItem(ATTR_USED_KEY);
  } catch {
    // ignore
  }
}

/** Landing attribution, used once (on the first page view that is measured in this visit). */
function takeLanding(): Attribution {
  const s = session();
  try {
    if (!s || s.getItem(ATTR_USED_KEY)) return {};
    const raw = s.getItem(ATTR_KEY);
    s.setItem(ATTR_USED_KEY, "1");
    return raw ? (JSON.parse(raw) as Attribution) : {};
  } catch {
    return {};
  }
}

function peekLanding(): Attribution {
  try {
    const raw = session()?.getItem(ATTR_KEY);
    return raw ? (JSON.parse(raw) as Attribution) : {};
  } catch {
    return {};
  }
}

function addScript(src: string) {
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

function gtag(...args: unknown[]) {
  const w = window as unknown as RwWindow;
  w.dataLayer = w.dataLayer || [];
  // gtag.js expects the Arguments object, not an array
  // eslint-disable-next-line prefer-rest-params
  (w.dataLayer as unknown[]).push(arguments);
}

function initGoogle(opts: { analytics: boolean; advertising: boolean; pageView: boolean }) {
  const w = window as unknown as RwWindow;
  const ads = opts.advertising && GOOGLE_ADS_ID !== "";
  if (w.__rwGoogle || !(opts.analytics || ads)) return false;
  w.gtag = gtag as Window["gtag"];
  gtag("consent", "default", {
    analytics_storage: opts.analytics ? "granted" : "denied",
    ad_storage: opts.advertising ? "granted" : "denied",
    ad_user_data: opts.advertising ? "granted" : "denied",
    ad_personalization: "denied",
  });
  gtag("set", "ads_data_redaction", !opts.advertising);
  gtag("set", "url_passthrough", false);
  const page = {
    page_title: genericTitle(window.location.pathname),
    page_location: sanitizeLocation(window.location.href, opts.pageView ? takeLanding() : peekLanding(), opts.advertising),
    page_referrer: sanitizeReferrer(document.referrer),
  };
  gtag("set", page);
  gtag("js", new Date());
  const common = { ...page, send_page_view: opts.pageView, allow_google_signals: false, allow_ad_personalization_signals: false };
  if (opts.analytics) gtag("config", GA4_MEASUREMENT_ID, common);
  if (ads) gtag("config", GOOGLE_ADS_ID, common);
  addScript(`https://www.googletagmanager.com/gtag/js?id=${opts.analytics ? GA4_MEASUREMENT_ID : GOOGLE_ADS_ID}`);
  w.__rwGoogle = opts.pageView ? "page" : "oneshot";
  w.__rwTrackersLoaded = true;
  return true;
}

function initMeta() {
  const w = window as unknown as RwWindow;
  if (w.__rwMeta) return;
  // Meta's click ID from the landing URL of this visit (Meta's documented _fbc format), only with advertising consent.
  const fbclid = peekLanding().fbclid;
  if (fbclid && !/(^|;\s*)_fbc=/.test(document.cookie)) {
    document.cookie = `_fbc=fb.1.${Date.now()}.${fbclid}; path=/; max-age=${90 * 24 * 3600}; SameSite=Lax`;
  }
  /* eslint-disable */
  (function (f: any, b: Document, e: string, v: string) {
    if (f.fbq) return;
    const n: any = (f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    });
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    const t = b.createElement(e) as HTMLScriptElement;
    t.async = true;
    t.src = v;
    b.head.appendChild(t);
  })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
  /* eslint-enable */
  window.fbq("set", "autoConfig", false, META_PIXEL_ID);
  window.fbq("init", META_PIXEL_ID);
  window.fbq("track", "PageView");
  w.__rwMeta = true;
  w.__rwTrackersLoaded = true;
}

export default function Analytics() {
  const pathname = usePathname() || "/";
  const { analytics, advertising } = useConsent();
  const treatment = isTreatmentPath(pathname);

  useEffect(() => {
    rememberLanding();
  }, []);

  // Page-view measurement (never on treatment pages, never on preview hosts).
  useEffect(() => {
    if (window.location.hostname.endsWith(".vercel.app") || treatment) return;
    initGoogle({ analytics, advertising, pageView: true });
    if (advertising) initMeta();
  }, [analytics, advertising, treatment]);

  // Single entry point for site events (existing call sites use window.trackGA4Event).
  useEffect(() => {
    const w = window as unknown as RwWindow;
    const send = (name: string, params: Record<string, unknown> = {}) => {
      const rule = EVENT_POLICY[name];
      if (!rule || (!analytics && !advertising) || window.location.hostname.endsWith(".vercel.app")) return;
      const onTreatment = isTreatmentPath(window.location.pathname);
      if (onTreatment && !rule.onTreatmentPages) return;
      if (onTreatment && !w.__rwGoogle) initGoogle({ analytics, advertising, pageView: false });
      const label = rule.ads ? GOOGLE_ADS_LABELS[rule.ads] : "";
      if (w.__rwGoogle && typeof window.gtag === "function") {
        const disableAfter = () => {
          if (w.__rwGoogle === "oneshot") w[`ga-disable-${GA4_MEASUREMENT_ID}`] = true;
        };
        if (analytics && rule.ga4) {
          window.gtag("event", name, { ...sanitizeEventParams(params), event_callback: disableAfter, event_timeout: 2000 });
        }
        if (advertising && GOOGLE_ADS_ID && label) window.gtag("event", "conversion", { send_to: `${GOOGLE_ADS_ID}/${label}` });
        if (!analytics) disableAfter();
      }
      if (advertising && rule.meta && !onTreatment && w.__rwMeta && typeof window.fbq === "function") {
        window.fbq("track", rule.meta);
      }
    };
    window.trackGA4Event = send;
    // Legacy helpers: all routing is decided centrally above; these no longer send anything themselves.
    window.trackMetaEvent = () => {};
    window.trackWhatsAppContact = () => {};
    window.trackLeadSubmission = () => {};
  }, [analytics, advertising]);

  // Safety net for client-side navigation: if tags were loaded for page views and a treatment page is reached
  // without a full page load, stop them and start a clean document.
  useEffect(() => {
    const w = window as unknown as RwWindow;
    if (treatment && (w.__rwGoogle === "page" || w.__rwMeta)) {
      w[`ga-disable-${GA4_MEASUREMENT_ID}`] = true;
      window.location.reload();
    }
  }, [treatment]);

  return null;
}
