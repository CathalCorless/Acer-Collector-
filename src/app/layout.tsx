import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Geist, Fraunces } from "next/font/google";
import { Nav } from "@/components/Nav";
import { SiteAnalytics } from "@/components/SiteAnalytics";
import { CloudSync } from "@/components/CloudSync";
import { FEEDBACK_URL } from "@/lib/config";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-serif-display", subsets: ["latin"] });

// Absolute base for share-preview images. Vercel sets VERCEL_PROJECT_PRODUCTION_URL
// at build time (your .vercel.app or custom domain); NEXT_PUBLIC_SITE_URL overrides it.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://acer-collector.vercel.app");

const description =
  "Catalogue, care for and photograph your Japanese maple collection. Cultivar library, care reminders, weather advice for each tree and a seasonal photo gallery.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Acer Collector",
  description,
  applicationName: "Acer Collector",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Acer Collector", statusBarStyle: "default" },
  openGraph: {
    type: "website",
    siteName: "Acer Collector",
    title: "Acer Collector: for Japanese maple collectors",
    description,
    url: "/",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#f8f5ef",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <Nav />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
        <footer className="border-t border-line py-6 text-center text-xs text-muted">
          Your collection is stored only in this browser. Back it up from Settings. ·{" "}
          <Link href="/privacy/" className="hover:text-ink hover:underline">Privacy</Link>
          {FEEDBACK_URL && (
            <>
              {" · "}
              <a href={FEEDBACK_URL} className="hover:text-ink hover:underline" target="_blank" rel="noreferrer">
                Send feedback
              </a>
            </>
          )}
        </footer>
        <SiteAnalytics />
        <CloudSync />
      </body>
    </html>
  );
}
