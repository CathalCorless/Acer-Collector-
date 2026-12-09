"use client";

import Link from "next/link";
import { useState } from "react";
import { adviceForCollection, adviceForTree, outlook, type Level } from "@/lib/advice";
import { useStore } from "@/lib/hooks";
import type { Tree } from "@/lib/types";
import { dayName, describe, fmtRain, fmtTemp, fmtWind, useForecast, usePlace, useUnits, type Forecast, type Units } from "@/lib/weather";
import { LocationPicker } from "./LocationPicker";
import { treeLabel } from "./ReminderList";
import { Card } from "./ui";

const LEVEL_STYLE: Record<Level, { box: string; icon: string }> = {
  alert: { box: "border-red-200 bg-red-50", icon: "⚠️" },
  warn: { box: "border-amber-200 bg-amber-50", icon: "🔶" },
  info: { box: "border-line bg-paper", icon: "💡" },
  ok: { box: "border-moss/30 bg-moss/5", icon: "✅" },
};

/** Dashboard card: forecast plus advice for every tree. */
export function WeatherWidget() {
  const place = usePlace();
  const units = useUnits();
  const { items: trees } = useStore("trees");
  const { data, error, loading } = useForecast(place);
  const [changing, setChanging] = useState(false);

  if (place === "loading") return null;

  if (!place || changing) {
    return (
      <Card>
        <h2 className="font-serif text-xl">🌦️ Weather for your maples</h2>
        <p className="mt-1 mb-3 text-sm text-muted">
          Set your location to get a 7-day forecast and advice for each tree: frost, heat, sun, rain and wind.
        </p>
        <LocationPicker onDone={() => setChanging(false)} />
        {changing && (
          <button className="mt-2 text-sm text-muted hover:text-ink" onClick={() => setChanging(false)}>Cancel</button>
        )}
      </Card>
    );
  }

  return (
    <Card>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-serif text-xl">🌦️ Weather · {place.name}</h2>
        <button className="text-sm text-maple hover:underline" onClick={() => setChanging(true)}>Change location</button>
      </div>

      {loading && <p className="py-6 text-sm text-muted">Loading forecast…</p>}
      {error && <p className="py-6 text-sm text-red-700">{error}</p>}

      {data && (
        <>
          <div className="mt-3 flex items-center gap-4">
            <span className="text-5xl" aria-hidden>{describe(data.current.code).icon}</span>
            <div>
              <p className="text-3xl font-semibold">{fmtTemp(data.current.temp, units)}</p>
              <p className="text-sm text-muted">
                {describe(data.current.code).label} · wind {fmtWind(data.current.wind, units)} · humidity {Math.round(data.current.humidity)}%
              </p>
            </div>
          </div>

          <div className="-mx-1 mt-4 flex gap-1 overflow-x-auto pb-1">
            {data.daily.date.map((d, i) => (
              <div key={d} className="min-w-[4.5rem] flex-1 rounded-lg bg-paper px-2 py-2 text-center text-xs">
                <p className="font-medium">{dayName(d, i)}</p>
                <p className="my-1 text-xl" title={describe(data.daily.code[i]).label}>{describe(data.daily.code[i]).icon}</p>
                <p><span className="font-medium">{fmtTemp(data.daily.tmax[i], units)}</span> <span className="text-muted">{fmtTemp(data.daily.tmin[i], units)}</span></p>
                {data.daily.rain[i] >= 1 && <p className="text-sky-700">{fmtRain(data.daily.rain[i], units)}</p>}
              </div>
            ))}
          </div>

          <CollectionAdvice trees={trees} data={data} latitude={place.latitude} units={units} />
        </>
      )}
      <p className="mt-3 text-[11px] text-muted">
        Forecast by <a href="https://open-meteo.com" className="underline" target="_blank" rel="noreferrer">Open-Meteo</a>. Advice is general guidance. Use your own judgement for your conditions.
      </p>
    </Card>
  );
}

function CollectionAdvice({ trees, data, latitude, units }: { trees: Tree[]; data: Forecast; latitude: number; units: Units }) {
  const o = outlook(data, latitude);
  if (!trees.length) {
    return (
      <p className="mt-4 text-sm text-muted">
        <Link href="/collection/" className="text-maple hover:underline">Add trees</Link> to get advice for each one.
      </p>
    );
  }
  const groups = adviceForCollection(trees, o, units);
  return (
    <div className="mt-4">
      <h3 className="mb-2 text-sm font-medium uppercase tracking-wide text-muted">Next 3 days: what to do</h3>
      {groups.length === 0 ? (
        <AdviceBox level="ok" title="No weather concerns" detail="Nothing in the next three days needs action for any of your trees." />
      ) : (
        <div className="space-y-2">
          {groups.map(({ advice, trees: ts }) => (
            <AdviceBox key={advice.id} level={advice.level} title={advice.title} audience={advice.audience} detail={advice.detail}>
              <p className="mt-1.5 text-xs">
                <span className="text-muted">For: </span>
                {ts.map((t, i) => (
                  <span key={t.id}>
                    {i > 0 && ", "}
                    <Link href={`/tree/?id=${t.id}`} className="text-maple hover:underline">{treeLabel(t)}</Link>
                  </span>
                ))}
              </p>
            </AdviceBox>
          ))}
        </div>
      )}
    </div>
  );
}

function AdviceBox({ level, title, detail, audience, children }: { level: Level; title: string; detail: string; audience?: string; children?: React.ReactNode }) {
  const s = LEVEL_STYLE[level];
  return (
    <div className={`rounded-lg border p-3 ${s.box}`}>
      <p className="text-sm font-medium"><span aria-hidden>{s.icon}</span> {title}</p>
      {audience && <p className="text-xs font-medium uppercase tracking-wide text-muted">{audience}</p>}
      <p className="mt-0.5 text-sm text-ink/80">{detail}</p>
      {children}
    </div>
  );
}

/** Compact advice for a single tree (used on the tree page). */
export function TreeWeatherAdvice({ tree }: { tree: Tree }) {
  const place = usePlace();
  const units = useUnits();
  const { data } = useForecast(place);
  if (place === "loading") return null;
  if (!place) {
    return (
      <Card>
        <h2 className="font-serif text-lg">🌦️ Weather advice</h2>
        <p className="mt-1 text-sm text-muted">
          Set your location on the <Link href="/" className="text-maple hover:underline">Dashboard</Link> to get weather advice for this tree.
        </p>
      </Card>
    );
  }
  if (!data) return null;
  const advice = adviceForTree(tree, outlook(data, place.latitude), units);
  return (
    <Card>
      <h2 className="mb-2 font-serif text-lg">🌦️ Next 3 days in {place.name}</h2>
      <div className="space-y-2">
        {advice.map((a) => <AdviceBox key={a.id} level={a.level} title={a.title} detail={a.detail} />)}
      </div>
    </Card>
  );
}
