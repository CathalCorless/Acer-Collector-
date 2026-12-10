"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { InstallGuide } from "@/components/InstallGuide";
import { LocationPicker } from "@/components/LocationPicker";
import { SignupForm } from "@/components/SignupForm";
import { Button, Card, PageHeader } from "@/components/ui";
import { exportBackup, importBackup } from "@/lib/backup";
import { FEEDBACK_URL } from "@/lib/config";
import { accountsEnabled } from "@/lib/supabase";
import { today } from "@/lib/dates";
import { setHemisphere, useHemisphere, useStore } from "@/lib/hooks";
import { savePlace, setUnits, usePlace, useUnits } from "@/lib/weather";

export default function SettingsPage() {
  const hemisphere = useHemisphere();
  const place = usePlace();
  const units = useUnits();
  const { items: trees } = useStore("trees");
  const { items: photos } = useStore("photos");
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string>("");

  async function doExport() {
    setStatus("Preparing backup…");
    const blob = await exportBackup();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `acer-collection-${today()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setStatus(`Backup downloaded (${(blob.size / 1024 / 1024).toFixed(1)} MB).`);
  }

  async function doImport(file: File) {
    if (!confirm("Importing replaces everything currently in this browser with the backup. Continue?")) return;
    try {
      setStatus("Importing…");
      const counts = await importBackup(file);
      setStatus(`Imported ${counts.trees} trees, ${counts.photos} photos, ${counts.care} care entries, ${counts.reminders} reminders and ${counts.wishlist} wishlist items.`);
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Import failed.");
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader title="Settings" />

      <InstallGuide />

      {accountsEnabled && (
        <Card>
          <h2 className="font-serif text-xl">Account &amp; friends</h2>
          <p className="mt-1 mb-3 text-sm text-muted">Sign in to add friends and compare collections.</p>
          <Link href="/account/" className="inline-flex rounded-lg border border-line bg-card px-3.5 py-2 text-sm font-medium hover:bg-paper">
            Open account
          </Link>
        </Card>
      )}

      <Card>
        <h2 className="font-serif text-xl">Weather location</h2>
        {place && place !== "loading" ? (
          <p className="mt-1 mb-3 text-sm">
            Currently <span className="font-medium">{place.name}</span>.{" "}
            <button className="text-maple hover:underline" onClick={() => savePlace(null)}>Remove</button>
          </p>
        ) : (
          <p className="mt-1 mb-3 text-sm text-muted">Not set. Set it to get a forecast and advice for each tree.</p>
        )}
        <LocationPicker />
      </Card>

      <Card>
        <h2 className="font-serif text-xl">Units</h2>
        <div className="mt-3 flex gap-2">
          <Button variant={units === "metric" ? "primary" : "secondary"} onClick={() => setUnits("metric")}>°C, mm, km/h</Button>
          <Button variant={units === "imperial" ? "primary" : "secondary"} onClick={() => setUnits("imperial")}>°F, in, mph</Button>
        </div>
      </Card>

      <Card>
        <h2 className="font-serif text-xl">Hemisphere</h2>
        <p className="mt-1 text-sm text-muted">Used to work out the current season and to auto-tag photos. It&rsquo;s set automatically when you choose a weather location.</p>
        <div className="mt-3 flex gap-2">
          {(["north", "south"] as const).map((h) => (
            <Button key={h} variant={hemisphere === h ? "primary" : "secondary"} onClick={() => setHemisphere(h)}>
              {h === "north" ? "Northern" : "Southern"}
            </Button>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="font-serif text-xl">Backup &amp; restore</h2>
        <p className="mt-1 text-sm text-muted">
          Your collection ({trees.length} trees, {photos.length} photos) lives only in this browser. Clearing browser data
          deletes it. Download a backup regularly, and use one to move your collection to another device.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button onClick={doExport}>Download backup</Button>
          <Button variant="secondary" onClick={() => fileRef.current?.click()}>Restore from backup…</Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) doImport(f);
              e.target.value = "";
            }}
          />
        </div>
        {status && <p className="mt-3 text-sm text-ink">{status}</p>}
      </Card>

      {FEEDBACK_URL && (
        <Card>
          <h2 className="font-serif text-xl">Feedback</h2>
          <p className="mt-1 text-sm text-muted">
            Found a bug, missing a cultivar, or have an idea? I&rsquo;d love to hear it.
          </p>
          <a href={FEEDBACK_URL} target="_blank" rel="noreferrer" className="mt-3 inline-flex rounded-lg bg-maple px-3.5 py-2 text-sm font-medium text-white hover:bg-maple-dark">
            💬 Send feedback
          </a>
        </Card>
      )}

      <SignupForm />
      <p className="pt-4 text-center text-xs text-muted">
        <Link href="/owner/" className="hover:underline">App owner?</Link>
      </p>
    </div>
  );
}
