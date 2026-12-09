"use client";

import { Analytics } from "@vercel/analytics/next";

/**
 * Vercel Web Analytics: anonymous, cookie-free page-view counts.
 * Turn it on in Vercel → project → Analytics. Query strings are dropped
 * so every tree page counts as "/tree/".
 */
export function SiteAnalytics() {
  return (
    <Analytics
      beforeSend={(event) => {
        const url = new URL(event.url);
        url.search = "";
        return { ...event, url: url.toString() };
      }}
    />
  );
}
