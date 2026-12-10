"use client";

import { Analytics } from "@vercel/analytics/next";
import { skipOwnAnalytics } from "@/lib/owner";

/**
 * Vercel Web Analytics: anonymous, cookie-free page-view counts.
 * Turn it on in Vercel → project → Analytics. Query strings are dropped
 * so every tree page counts as "/tree/". The owner's own visits can be skipped (see /owner/).
 */
export function SiteAnalytics() {
  return (
    <Analytics
      beforeSend={(event) => {
        if (skipOwnAnalytics()) return null;
        const url = new URL(event.url);
        url.search = "";
        return { ...event, url: url.toString() };
      }}
    />
  );
}
