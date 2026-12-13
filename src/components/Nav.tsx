"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useIsOwner } from "@/lib/owner";
import { accountsEnabled } from "@/lib/supabase";

const LINKS = [
  { href: "/", label: "Dashboard" },
  { href: "/collection/", label: "Collection" },
  { href: "/cultivars/", label: "Cultivars" },
  { href: "/identify/", label: "Identify" },
  { href: "/problems/", label: "Problems" },
  { href: "/value/", label: "Value" },
  { href: "/care/", label: "Care" },
  { href: "/wishlist/", label: "Wishlist" },
  { href: "/gallery/", label: "Gallery" },
  { href: "/settings/", label: "Settings" },
];

export function Nav() {
  const pathname = usePathname();
  const owner = useIsOwner();
  const links = [
    ...(owner ? [{ href: "/owner/", label: "📊 Owner" }] : []),
    ...LINKS.slice(0, -1),
    ...(accountsEnabled ? [{ href: "/friends/", label: "Friends" }] : []),
    ...LINKS.slice(-1),
  ];
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href) || (href === "/collection/" && pathname.startsWith("/tree"));

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:gap-6">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-serif text-lg text-ink">
          <span aria-hidden>🍁</span> Acer Collector
        </Link>
        <nav className="-mx-1 flex gap-1 overflow-x-auto text-sm">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`whitespace-nowrap rounded-md px-2.5 py-1.5 ${
                isActive(l.href) ? "bg-maple/10 font-medium text-maple" : "text-muted hover:text-ink"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
