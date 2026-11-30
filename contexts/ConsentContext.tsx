"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import privacyRelease from "@/privacy-release.json";
import { TRACKING_COOKIE_PATTERNS } from "@/lib/tracking";

// Visitor's tracking choices. Both default to OFF; nothing loads until the visitor opts in.
export interface ConsentChoice {
  analytics: boolean; // Google Analytics 4
  advertising: boolean; // Google Ads conversion measurement + Meta Pixel (no personalisation / remarketing)
}

interface ConsentState extends ConsentChoice {
  decided: boolean;
  settingsOpen: boolean;
  save: (choice: ConsentChoice) => void;
  acceptAll: () => void;
  rejectAll: () => void;
  openSettings: () => void;
  closeSettings: () => void;
}

const STORAGE_KEY = "rw_consent";
const STORAGE_VERSION = 2; // v1 (analytics/marketing, draft wording) is ignored: visitors are asked again
const ConsentContext = createContext<ConsentState | undefined>(undefined);

function readStored(): (ConsentChoice & { decided: true }) | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw);
    // A choice made under a different Privacy Policy version is not reused.
    if (v?.v !== STORAGE_VERSION || v?.policy !== privacyRelease.policyVersion) return null;
    return { analytics: v.analytics === true, advertising: v.advertising === true, decided: true };
  } catch {
    return null;
  }
}

function deleteTrackingCookies() {
  const host = window.location.hostname;
  const parts = host.split(".");
  const domains = new Set<string>(["", host, `.${host}`]);
  for (let i = 1; i < parts.length - 1; i++) domains.add(`.${parts.slice(i).join(".")}`);
  for (const c of document.cookie.split(";")) {
    const name = c.split("=")[0]?.trim();
    if (!name || !TRACKING_COOKIE_PATTERNS.some((re) => re.test(name))) continue;
    for (const d of domains) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d ? `; domain=${d}` : ""}`;
    }
  }
}

export function ConsentProvider({ children }: { children: ReactNode }) {
  const [choice, setChoice] = useState<ConsentChoice>({ analytics: false, advertising: false });
  const [decided, setDecided] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    const stored = readStored();
    if (stored) {
      setChoice({ analytics: stored.analytics, advertising: stored.advertising });
      setDecided(true);
    }
  }, []);

  const save = useCallback(
    (next: ConsentChoice) => {
      const revoked = (choice.analytics && !next.analytics) || (choice.advertising && !next.advertising);
      const changed = choice.analytics !== next.analytics || choice.advertising !== next.advertising;
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            v: STORAGE_VERSION,
            policy: privacyRelease.policyVersion,
            analytics: next.analytics,
            advertising: next.advertising,
            ts: new Date().toISOString(),
          })
        );
      } catch {
        // Storage unavailable: the choice applies to this page view only.
      }
      setChoice(next);
      setDecided(true);
      setSettingsOpen(false);
      const loaded = (window as unknown as { __rwTrackersLoaded?: boolean }).__rwTrackersLoaded === true;
      if (revoked) {
        // Tags cannot be unloaded from a running page: clear their cookies and start a clean page.
        deleteTrackingCookies();
        window.location.reload();
      } else if (changed && loaded) {
        // Tags already configured for the previous choice: start a clean page with the new configuration.
        window.location.reload();
      }
    },
    [choice]
  );

  const value: ConsentState = {
    ...choice,
    decided,
    settingsOpen,
    save,
    acceptAll: () => save({ analytics: true, advertising: true }),
    rejectAll: () => save({ analytics: false, advertising: false }),
    openSettings: () => setSettingsOpen(true),
    closeSettings: () => setSettingsOpen(false),
  };

  return <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>;
}

export function useConsent(): ConsentState {
  const ctx = useContext(ConsentContext);
  if (!ctx) throw new Error("useConsent must be used within a ConsentProvider");
  return ctx;
}
