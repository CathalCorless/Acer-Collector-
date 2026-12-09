"use client";

import { useState, type FormEvent } from "react";
import { setHemisphere } from "@/lib/hooks";
import { savePlace, searchPlaces, type Place } from "@/lib/weather";
import { Button, inputClass } from "./ui";

/** Search for a town, or use the device's location. Sets hemisphere to match. */
export function LocationPicker({ onDone }: { onDone?: () => void }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<(Place & { detail: string })[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function choose(p: Place) {
    savePlace({ name: p.name, latitude: p.latitude, longitude: p.longitude });
    setHemisphere(p.latitude < 0 ? "south" : "north");
    onDone?.();
  }

  async function search(e: FormEvent) {
    e.preventDefault();
    if (!q.trim()) return;
    setBusy(true);
    setError("");
    try {
      const r = await searchPlaces(q.trim());
      setResults(r);
      if (!r.length) setError("No places found. Try a nearby town.");
    } catch {
      setError("Couldn't search right now. Check your connection.");
    }
    setBusy(false);
  }

  function useDevice() {
    if (!navigator.geolocation) return setError("Location isn't available on this device.");
    setBusy(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setBusy(false);
        choose({ name: "My location", latitude: pos.coords.latitude, longitude: pos.coords.longitude });
      },
      () => {
        setBusy(false);
        setError("Couldn't get your location. Search for your town instead.");
      },
      { maximumAge: 3_600_000, timeout: 15_000 },
    );
  }

  return (
    <div className="space-y-3">
      <form onSubmit={search} className="flex flex-col gap-2 sm:flex-row">
        <input className={`${inputClass} sm:max-w-xs`} placeholder="Your town or city" value={q} onChange={(e) => setQ(e.target.value)} />
        <Button type="submit" disabled={busy}>Search</Button>
        <Button type="button" variant="secondary" disabled={busy} onClick={useDevice}>📍 Use my location</Button>
      </form>
      {error && <p className="text-sm text-red-700">{error}</p>}
      {results && results.length > 0 && (
        <ul className="divide-y divide-line rounded-lg border border-line bg-white">
          {results.map((r) => (
            <li key={`${r.latitude},${r.longitude}`}>
              <button className="w-full px-3 py-2 text-left text-sm hover:bg-paper" onClick={() => choose(r)}>
                <span className="font-medium">{r.name}</span>
                {r.detail && <span className="text-muted"> · {r.detail}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-muted">
        Your location stays on this device. It is sent only to the Open-Meteo weather service to fetch your forecast.
      </p>
    </div>
  );
}
