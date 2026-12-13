import type { MetadataRoute } from "next";
import { CULTIVARS } from "@/lib/cultivars";
import { cultivarPath } from "@/lib/cultivarGuide";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/cultivars/", "/identify/", "/problems/", "/value/", "/privacy/"];
  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "monthly" as const, priority: p === "/" ? 1 : 0.8 })),
    ...CULTIVARS.map((c) => ({ url: `${SITE_URL}${cultivarPath(c)}`, changeFrequency: "yearly" as const, priority: 0.7 })),
  ];
}
