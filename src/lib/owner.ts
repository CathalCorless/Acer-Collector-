"use client";

import { setLocalFlag, useLocalFlag } from "@/lib/localFlag";

/** Owner mode lives only in this browser: it adds the 📊 menu link and hides your own visits from analytics. */
export const OWNER_KEY = "acer-owner";
export const SKIP_KEY = "acer-owner-skip-analytics";
export const LINK_KEY = "acer-owner-analytics-link";

export const DEFAULT_ANALYTICS = "https://vercel.com/cathal-corless/acer-collector/analytics";
export const KIT_SUBSCRIBERS = "https://app.kit.com/subscribers";

export function useIsOwner() {
  return useLocalFlag(OWNER_KEY) === "1";
}

export function setOwner(on: boolean) {
  setLocalFlag(OWNER_KEY, on ? "1" : "0");
  setLocalFlag(SKIP_KEY, on ? "1" : "0");
}

/** Read directly (not a hook) so the analytics script can check it per page view. */
export function skipOwnAnalytics() {
  try {
    return localStorage.getItem(SKIP_KEY) === "1";
  } catch {
    return false;
  }
}

export function isVercelLink(url: string) {
  try {
    const u = new URL(url.trim());
    return u.protocol === "https:" && u.hostname === "vercel.com";
  } catch {
    return false;
  }
}
