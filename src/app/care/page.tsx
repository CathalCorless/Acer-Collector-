"use client";

import { useState } from "react";
import { CareEventForm, ReminderForm } from "@/components/CareForms";
import { CareHistory } from "@/components/CareHistory";
import { ReminderList } from "@/components/ReminderList";
import { Card, inputClass, Loading, PageHeader } from "@/components/ui";
import { CARE_TYPES, SEASONAL_TIPS } from "@/lib/care";
import { SEASONS, seasonFor, today } from "@/lib/dates";
import { useHemisphere, useStore } from "@/lib/hooks";
import type { CareType } from "@/lib/types";

export default function CarePage() {
  const { items: trees } = useStore("trees");
  const { items: reminders, loading } = useStore("reminders");
  const { items: care } = useStore("care");
  const hemisphere = useHemisphere();
  const current = seasonFor(today(), hemisphere);
  const [filter, setFilter] = useState<CareType | "">("");

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <PageHeader title="Care" subtitle="Repeating reminders, a log of what you've done, and seasonal guidance." />

      <Card>
        <h2 className="mb-3 font-serif text-xl">Reminders</h2>
        <div className="mb-4 rounded-lg bg-paper p-3">
          <ReminderForm trees={trees} />
        </div>
        {reminders.length ? (
          <ReminderList reminders={reminders} trees={trees} allowDelete />
        ) : (
          <p className="text-sm text-muted">No reminders yet. Try &ldquo;Fertilizing, every 21 days&rdquo; for the whole collection.</p>
        )}
      </Card>

      <Card>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl">Care log</h2>
          <select className={`${inputClass} w-auto`} value={filter} onChange={(e) => setFilter(e.target.value as CareType | "")}>
            <option value="">All tasks</option>
            {CARE_TYPES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="mb-4 rounded-lg bg-paper p-3">
          <CareEventForm trees={trees} />
        </div>
        <CareHistory events={filter ? care.filter((c) => c.type === filter) : care} trees={trees} />
      </Card>

      <Card>
        <h2 className="mb-3 font-serif text-xl">Seasonal guide</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {SEASONS.map((s) => (
            <div key={s} className={`rounded-lg p-3 ${s === current ? "bg-maple/10 ring-1 ring-maple/30" : "bg-paper"}`}>
              <p className="mb-2 font-medium">{s}{s === current && <span className="ml-2 text-xs text-maple">now</span>}</p>
              <ul className="space-y-1.5 text-sm">
                {SEASONAL_TIPS[s].map((t) => <li key={t}>• {t}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
