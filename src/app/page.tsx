"use client";

import Link from "next/link";
import { InstallGuide } from "@/components/InstallGuide";
import { PhotoImg } from "@/components/PhotoImg";
import { ReminderList, treeLabel } from "@/components/ReminderList";
import { SignupForm } from "@/components/SignupForm";
import { WeatherWidget } from "@/components/WeatherWidget";
import { Card, Empty, Loading, PageHeader } from "@/components/ui";
import { SEASONAL_TIPS } from "@/lib/care";
import { daysUntil, seasonFor, today } from "@/lib/dates";
import { useHemisphere, useStore } from "@/lib/hooks";
import { DEFAULT_ANALYTICS, LINK_KEY, isVercelLink, useIsOwner } from "@/lib/owner";
import { useLocalFlag } from "@/lib/localFlag";

export default function Dashboard() {
  const { items: trees, loading } = useStore("trees");
  const { items: photos } = useStore("photos");
  const { items: reminders } = useStore("reminders");
  const { items: wishlist } = useStore("wishlist");
  const hemisphere = useHemisphere();
  const owner = useIsOwner();
  const savedLink = useLocalFlag(LINK_KEY);
  const season = seasonFor(today(), hemisphere);

  if (loading) return <Loading />;

  const due = reminders.filter((r) => daysUntil(r.nextDue) <= 7);
  const cultivars = new Set(trees.map((t) => t.cultivar.toLowerCase())).size;
  const photoById = new Map(photos.map((p) => [p.id, p]));
  const recent = [...trees].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4);

  const stats = [
    { label: "Trees", value: trees.length, href: "/collection/" },
    { label: "Cultivars", value: cultivars, href: "/collection/" },
    { label: "Photos", value: photos.length, href: "/gallery/" },
    { label: "On wishlist", value: wishlist.length, href: "/wishlist/" },
  ];

  return (
    <div className="space-y-8">
      <PageHeader title="Your maples" subtitle={`It's ${season.toLowerCase()} in the ${hemisphere}ern hemisphere.`} />

      {owner && (
        <div className="flex flex-wrap gap-2">
          <a
            href={savedLink && isVercelLink(savedLink) ? savedLink : DEFAULT_ANALYTICS}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-maple px-4 py-2.5 text-sm font-medium text-white hover:bg-maple-dark"
          >
            📊 See visitors
          </a>
          <Link href="/owner/" className="inline-flex items-center rounded-lg border border-line bg-card px-4 py-2.5 text-sm font-medium hover:bg-paper">
            Owner dashboard
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href}>
            <Card className="transition hover:border-maple/40">
              <p className="text-3xl font-semibold text-ink">{s.value}</p>
              <p className="text-sm text-muted">{s.label}</p>
            </Card>
          </Link>
        ))}
      </div>

      <InstallGuide dismissible />

      <WeatherWidget />

      {trees.length === 0 && (
        <Empty title="Start your collection">
          <Link href="/collection/" className="font-medium text-maple hover:underline">Add your first tree</Link>, or browse the{" "}
          <Link href="/cultivars/" className="font-medium text-maple hover:underline">cultivar library</Link> for ideas.
        </Empty>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-serif text-xl">Care due this week</h2>
            <Link href="/care/" className="text-sm text-maple hover:underline">All care →</Link>
          </div>
          {due.length ? (
            <ReminderList reminders={due} trees={trees} />
          ) : (
            <p className="py-6 text-sm text-muted">
              Nothing due. Set up reminders on the <Link href="/care/" className="text-maple hover:underline">Care</Link> page.
            </p>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <h2 className="mb-3 font-serif text-xl">{season} checklist</h2>
          <ul className="space-y-2 text-sm text-ink">
            {SEASONAL_TIPS[season].map((tip) => (
              <li key={tip} className="flex gap-2">
                <span className="text-maple">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted">General guidance. Adjust it for your own climate.</p>
        </Card>
      </div>

      {recent.length > 0 && (
        <section>
          <h2 className="mb-3 font-serif text-xl">Recently added</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {recent.map((t) => (
              <Link key={t.id} href={`/tree/?id=${t.id}`} className="group overflow-hidden rounded-xl border border-line bg-card">
                <PhotoImg blob={(t.coverPhotoId ? photoById.get(t.coverPhotoId) : undefined)?.blob ?? photos.find((p) => p.treeId === t.id)?.blob} alt={t.cultivar} className="aspect-square w-full" />
                <div className="p-3">
                  <p className="truncate text-sm font-medium group-hover:text-maple">{treeLabel(t)}</p>
                  <p className="truncate text-xs italic text-muted">{t.species}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <SignupForm dismissible />
    </div>
  );
}
