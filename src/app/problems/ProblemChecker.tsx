"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { Badge, Button, Card, Field, PageHeader, inputClass } from "@/components/ui";
import { isScorchProne } from "@/lib/advice";
import { SEASONS, seasonFor, today } from "@/lib/dates";
import { newId, put } from "@/lib/db";
import { useHemisphere, useStore } from "@/lib/hooks";
import { AREAS, PROBLEMS, SYMPTOMS, diagnose, symptomLabel, type Match, type Problem } from "@/lib/problems";
import type { Planting, Season } from "@/lib/types";

const KIND_TONE: Record<Problem["kind"], "neutral" | "red" | "green" | "amber"> = {
  Weather: "amber",
  Watering: "amber",
  Pest: "red",
  Disease: "red",
  Growing: "neutral",
  Normal: "green",
};

export function ProblemChecker() {
  const params = useSearchParams();
  const hemisphere = useHemisphere();
  const { items: trees } = useStore("trees");
  const [treeId, setTreeId] = useState(params.get("tree") ?? "");
  const [season, setSeason] = useState<Season>(() => seasonFor(today(), hemisphere));
  const [ownPlanting, setOwnPlanting] = useState<Planting>("Container");
  const [picked, setPicked] = useState<string[]>([]);
  const resultsRef = useRef<HTMLDivElement>(null);

  const tree = trees.find((t) => t.id === treeId);
  const planting = tree?.planting ?? ownPlanting;
  const results = picked.length ? diagnose(picked, { season, planting, tender: tree ? isScorchProne(tree) : false }) : [];

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Problem checker" subtitle="Tick what you can see and we'll suggest the likely cause and what to do." />

      <Card>
        <div className="grid gap-3 sm:grid-cols-3">
          {trees.length > 0 && (
            <Field label="Which tree?">
              <select className={inputClass} value={treeId} onChange={(e) => setTreeId(e.target.value)}>
                <option value="">Not in my collection</option>
                {trees.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.cultivar}{t.nickname ? ` · ${t.nickname}` : ""}
                  </option>
                ))}
              </select>
            </Field>
          )}
          {!tree && (
            <Field label="Grown as">
              <select className={inputClass} value={ownPlanting} onChange={(e) => setOwnPlanting(e.target.value as Planting)}>
                <option>Container</option>
                <option>In ground</option>
                <option>Bonsai</option>
              </select>
            </Field>
          )}
          <Field label="Season">
            <select className={inputClass} value={season} onChange={(e) => setSeason(e.target.value as Season)}>
              {SEASONS.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
        </div>
      </Card>

      {AREAS.map((area) => (
        <Card key={area}>
          <h2 className="mb-3 font-serif text-xl">{area === "Leaves" ? "🍁 " : area === "Pot & soil" ? "🪴 " : "🌳 "}{area}</h2>
          <div className="flex flex-wrap gap-2">
            {SYMPTOMS.filter((s) => s.area === area && !(s.containerOnly && planting === "In ground")).map((s) => {
              const on = picked.includes(s.id);
              return (
                <button
                  key={s.id}
                  aria-pressed={on}
                  onClick={() => toggle(s.id)}
                  className={`rounded-full border px-3 py-1.5 text-left text-sm transition ${
                    on ? "border-maple bg-maple text-white" : "border-line bg-card text-ink hover:border-maple/50"
                  }`}
                >
                  {on ? "✓ " : ""}{s.label}
                </button>
              );
            })}
          </div>
        </Card>
      ))}

      {picked.length > 0 && (
        <div className="sticky bottom-4 z-10 flex justify-center">
          <Button className="shadow-lg" onClick={() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}>
            See what&rsquo;s wrong ({picked.length} {picked.length === 1 ? "sign" : "signs"}) ↓
          </Button>
        </div>
      )}

      <div ref={resultsRef} className="scroll-mt-24 space-y-4">
        {picked.length > 0 && (
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl">Likely causes</h2>
            <button className="text-sm text-muted hover:text-ink" onClick={() => setPicked([])}>Start again</button>
          </div>
        )}
        {picked.length > 0 && results.length === 0 && (
          <Card><p className="text-sm">No clear match for that combination. Try ticking fewer, more obvious signs.</p></Card>
        )}
        {results.map((r, i) => (
          <Result key={`${r.problem.id}-${i === 0 ? "top" : "rest"}`} match={r} open={i === 0} treeId={tree?.id} treeName={tree?.cultivar} />
        ))}
        {results.length > 0 && (
          <p className="text-xs text-muted">
            This is general guidance, not a diagnosis. If a valuable tree keeps getting worse, show a photo to a local nursery or tree specialist.
          </p>
        )}
      </div>

      <Card className="bg-paper">
        <h2 className="mb-2 font-serif text-xl">All problems A–Z</h2>
        <div className="divide-y divide-line">
          {[...PROBLEMS].sort((a, b) => a.name.localeCompare(b.name)).map((p) => (
            <details key={p.id} className="py-2">
              <summary className="cursor-pointer text-sm font-medium">{p.icon} {p.name}</summary>
              <ProblemBody problem={p} />
            </details>
          ))}
        </div>
      </Card>
    </div>
  );
}

function Result({ match, open, treeId, treeName }: { match: Match; open: boolean; treeId?: string; treeName?: string }) {
  const [expanded, setExpanded] = useState(open);
  const [logged, setLogged] = useState(false);
  const p = match.problem;
  const tone = match.confidence === "Most likely" ? "red" : match.confidence === "Possible" ? "amber" : "neutral";

  async function log() {
    await put("care", {
      id: newId(),
      treeId,
      type: p.kind === "Pest" || p.kind === "Disease" ? "Pest / disease" : "Observation",
      date: today(),
      notes: `Problem checker: ${p.name}. Signs: ${match.matched.map(symptomLabel).join(", ").toLowerCase()}.`,
      createdAt: new Date().toISOString(),
    });
    setLogged(true);
  }

  return (
    <Card className={p.kind === "Normal" ? "border-moss/30 bg-moss/5" : ""}>
      <button className="flex w-full items-start justify-between gap-3 text-left" onClick={() => setExpanded((v) => !v)} aria-expanded={expanded}>
        <span>
          <span className="block font-serif text-xl">{p.icon} {p.name}</span>
          <span className="mt-1 flex flex-wrap gap-1.5">
            <Badge tone={p.kind === "Normal" ? "green" : tone}>{p.kind === "Normal" ? "Nothing to worry about" : match.confidence}</Badge>
            <Badge tone={KIND_TONE[p.kind]}>{p.kind}</Badge>
          </span>
        </span>
        <span className="text-muted">{expanded ? "−" : "+"}</span>
      </button>
      {expanded && (
        <>
          <p className="mt-3 text-xs text-muted">Matches: {match.matched.map(symptomLabel).join(" · ")}</p>
          <ProblemBody problem={p} />
          <div className="mt-4 flex flex-wrap gap-2">
            {logged ? (
              <span className="text-sm text-moss">✓ Saved to {treeName ? `${treeName}'s` : "your"} care log</span>
            ) : (
              <Button variant="secondary" onClick={log}>📝 Save to {treeName ? `${treeName}'s` : "my"} care log</Button>
            )}
            {logged && <Link href="/care/" className="text-sm text-maple hover:underline">View care log</Link>}
          </div>
        </>
      )}
    </Card>
  );
}

function ProblemBody({ problem: p }: { problem: Problem }) {
  return (
    <div className="mt-2 space-y-3 text-sm">
      <p>{p.summary}</p>
      <div>
        <h3 className="font-medium">What to do now</h3>
        <ul className="mt-1 list-disc space-y-1 pl-5">{p.doNow.map((x) => <li key={x}>{x}</li>)}</ul>
      </div>
      {p.prevent.length > 0 && (
        <div>
          <h3 className="font-medium">Stop it happening again</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-muted">{p.prevent.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      )}
      {p.serious && <p className="rounded-lg border border-amber-200 bg-amber-50 p-2 text-amber-900">⚠️ {p.serious}</p>}
    </div>
  );
}
