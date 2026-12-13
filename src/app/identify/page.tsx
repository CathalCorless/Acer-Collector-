"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { LeafIcon } from "@/components/LeafIcon";
import { TreeForm } from "@/components/TreeForm";
import { Badge, Button, Card, PageHeader } from "@/components/ui";
import { SIZE_GUIDE } from "@/lib/cultivars";
import { SEASONS, seasonFor, today } from "@/lib/dates";
import { newId, put } from "@/lib/db";
import { useHemisphere, useStore } from "@/lib/hooks";
import {
  rank,
  type Answers,
  type Bark,
  type Colour,
  type LeafShape,
  type Match,
  type TreeShape,
} from "@/lib/identify";
import type { Season } from "@/lib/types";

// ---------- small pictures for the answer buttons ----------

function TreePic({ shape }: { shape: TreeShape }) {
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden>
      {shape === "upright" && (
        <>
          <rect x="30" y="34" width="4" height="24" rx="1" fill="#6b4a33" />
          <ellipse cx="32" cy="26" rx="18" ry="20" fill="#c2412d" />
        </>
      )}
      {shape === "weeping" && (
        <>
          <rect x="30" y="28" width="4" height="30" rx="1" fill="#6b4a33" />
          <path d="M8 50 C8 22 56 22 56 50 C50 40 46 40 44 52 C40 40 36 40 32 52 C28 40 24 40 20 52 C18 40 14 40 8 50Z" fill="#c2412d" />
        </>
      )}
      {shape === "dwarf" && (
        <>
          <rect x="30" y="48" width="4" height="10" rx="1" fill="#6b4a33" />
          <ellipse cx="32" cy="44" rx="20" ry="11" fill="#c2412d" />
        </>
      )}
      <line x1="4" y1="58" x2="60" y2="58" stroke="#cbbfae" strokeWidth="2" />
    </svg>
  );
}

const SWATCH: Record<Colour, string> = {
  red: "radial-gradient(circle at 35% 35%, #e0533a, #7d1d2c)",
  green: "radial-gradient(circle at 35% 35%, #8bc46a, #2f6b2a)",
  gold: "radial-gradient(circle at 35% 35%, #ffd65a, #e07b1a)",
  variegated: "conic-gradient(#f5f0e1 0 25%, #8bc46a 0 45%, #f2a7b8 0 60%, #f5f0e1 0 75%, #5e9a48 0)",
};

const BARK_SWATCH: Record<Bark, string> = {
  red: "linear-gradient(90deg, #f06a4f, #c8321f)",
  yellow: "linear-gradient(90deg, #f7c74a, #e38a1c)",
  green: "linear-gradient(90deg, #9ccc6b, #4f8a35)",
  rough: "repeating-linear-gradient(170deg, #8a7462 0 3px, #5c4a3c 3px 6px, #a28c78 6px 8px)",
  plain: "linear-gradient(90deg, #9b8f86, #6f6560)",
};

// ---------- the questions ----------

interface Option<T> {
  value: T;
  label: string;
  hint: string;
  pic: ReactNode;
}

const LEAF_OPTIONS: Option<LeafShape>[] = [
  { value: "palmate", label: "Hand-shaped", hint: "5–9 pointed lobes, like an open hand", pic: <LeafIcon shape="palmate" /> },
  { value: "lace", label: "Lace-like", hint: "Lobes cut right down into fine, feathery strips", pic: <LeafIcon shape="lace" /> },
  { value: "strap", label: "Thin straps", hint: "Lobes narrow like ribbons or fingers", pic: <LeafIcon shape="strap" /> },
  { value: "fullmoon", label: "Round 'full moon'", hint: "Broad, rounded leaf with many shallow lobes", pic: <LeafIcon shape="fullmoon" /> },
];

const SHAPE_OPTIONS: Option<TreeShape>[] = [
  { value: "upright", label: "Upright", hint: "Grows up like a small tree", pic: <TreePic shape="upright" /> },
  { value: "weeping", label: "Weeping", hint: "Branches cascade downwards", pic: <TreePic shape="weeping" /> },
  { value: "dwarf", label: "Dwarf / mound", hint: "Small, dense and slow-growing", pic: <TreePic shape="dwarf" /> },
];

const COLOUR_OPTIONS: Option<Colour>[] = (
  [
    ["red", "Red or purple", "Includes burgundy, crimson, bronze"],
    ["green", "Green", "Light, bright or dark green"],
    ["gold", "Yellow, gold or orange", "Including lime and chartreuse"],
    ["variegated", "Variegated", "Mixed colours: speckles, cream or pink edges"],
  ] as const
).map(([value, label, hint]) => ({
  value,
  label,
  hint,
  pic: <span className="block h-12 w-12 rounded-full shadow-inner" style={{ background: SWATCH[value] }} />,
}));

const BARK_OPTIONS: Option<Bark>[] = (
  [
    ["red", "Coral or red", "Young stems glow red, best in winter"],
    ["yellow", "Yellow-orange", "Golden young stems"],
    ["green", "Bright green", "Pea-green young stems"],
    ["rough", "Rough & corky", "Bark cracks and roughens"],
    ["plain", "Ordinary", "Brown, grey or reddish-brown"],
  ] as const
).map(([value, label, hint]) => ({
  value,
  label,
  hint,
  pic: <span className="block h-12 w-6 rounded-full shadow-inner" style={{ background: BARK_SWATCH[value] }} />,
}));

function Choices<T extends string>({
  options,
  value,
  onPick,
}: {
  options: Option<T>[];
  value?: T;
  onPick: (v: T | undefined) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onPick(o.value)}
          className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-center transition ${
            value === o.value ? "border-maple bg-maple/10 ring-2 ring-maple" : "border-line bg-white hover:border-maple/50"
          }`}
        >
          <span className="flex h-16 items-center justify-center">{o.pic}</span>
          <span className="text-sm font-medium">{o.label}</span>
          <span className="text-xs leading-snug text-muted">{o.hint}</span>
        </button>
      ))}
      <button
        onClick={() => onPick(undefined)}
        className="flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-line p-3 text-center text-sm text-muted hover:border-maple/50"
      >
        <span className="text-2xl">🤷</span>
        Not sure / skip
      </button>
    </div>
  );
}

// ---------- page ----------

export default function IdentifyPage() {
  const hemisphere = useHemisphere();
  const autoSeason = seasonFor(today(), hemisphere);
  const [seasonOverride, setSeasonOverride] = useState<Season | null>(null);
  // Leaf colour can't be judged in winter, so then default to autumn colour.
  const season = seasonOverride ?? (autoSeason === "Winter" ? "Autumn" : autoSeason);
  const leafless = autoSeason === "Winter";
  const [answers, setAnswers] = useState<Omit<Answers, "season">>({});
  const [step, setStep] = useState(0);

  function pick(patch: Partial<Answers>) {
    setAnswers((a) => ({ ...a, ...patch }));
    setStep((s) => s + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const steps = [
      {
        key: "leaf",
        title: "What shape are the leaves?",
        help: "Look at a single, fully opened leaf.",
        body: <Choices options={LEAF_OPTIONS} value={answers.leaf} onPick={(v) => pick({ leaf: v })} />,
      },
      {
        key: "shape",
        title: "What shape is the tree?",
        help: "Its natural habit, ignoring any pruning.",
        body: <Choices options={SHAPE_OPTIONS} value={answers.shape} onPick={(v) => pick({ shape: v })} />,
      },
      {
        key: "colour",
        title: leafless ? "What colour were the leaves?" : "What colour are the leaves right now?",
        help: (
          <>
            {leafless ? "Most maples have no leaves in winter. Describe the colour you remember, or skip. " : null}
            Matching against <strong>{season.toLowerCase()}</strong> colour:{" "}
            <SeasonSwitch season={season} onChange={setSeasonOverride} />
          </>
        ),
        body: <Choices options={COLOUR_OPTIONS} value={answers.colour} onPick={(v) => pick({ colour: v })} />,
        skip: false,
      },
      {
        key: "bark",
        title: "What do the young stems look like?",
        help: "Check this year's and last year's shoots. Coloured bark shows best in winter.",
        body: <Choices options={BARK_OPTIONS} value={answers.bark} onPick={(v) => pick({ bark: v })} />,
      },
  ].filter((s) => !s.skip);

  const done = step >= steps.length;
  const current = steps[Math.min(step, steps.length - 1)];

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Identify an acer"
        subtitle="Answer a few quick questions to find the most likely cultivars from the library."
      />

      {!done ? (
        <Card>
          <div className="mb-3 flex items-center gap-2">
            {steps.map((s, n) => (
              <span key={s.key} className={`h-1.5 flex-1 rounded-full ${n <= step ? "bg-maple" : "bg-line"}`} />
            ))}
          </div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Question {step + 1} of {steps.length}
          </p>
          <h2 className="mt-1 font-serif text-2xl">{current.title}</h2>
          <p className="mb-4 mt-1 text-sm text-muted">{current.help}</p>
          {current.body}
          {step > 0 && (
            <Button variant="ghost" className="mt-3 px-0" onClick={() => setStep(step - 1)}>
              ← Back
            </Button>
          )}
        </Card>
      ) : (
        <Results
          answers={{ ...answers, season }}
          onRestart={() => {
            setAnswers({});
            setStep(0);
          }}
          onBack={() => setStep(steps.length - 1)}
        />
      )}
    </div>
  );
}

function SeasonSwitch({ season, onChange }: { season: Season; onChange: (s: Season) => void }) {
  return (
    <select
      aria-label="Season"
      className="ml-1 rounded-md border border-line bg-white px-1.5 py-0.5 text-xs"
      value={season}
      onChange={(e) => onChange(e.target.value as Season)}
    >
      {SEASONS.filter((s) => s !== "Winter").map((s) => (
        <option key={s}>{s}</option>
      ))}
    </select>
  );
}

function Results({ answers, onRestart, onBack }: { answers: Answers; onRestart: () => void; onBack: () => void }) {
  const { items: trees } = useStore("trees");
  const { items: wishlist } = useStore("wishlist");
  const [adding, setAdding] = useState<string | null>(null);
  const [added, setAdded] = useState<Record<string, "tree" | "wish">>({});
  const [showAll, setShowAll] = useState(false);

  const answered = [answers.leaf, answers.shape, answers.colour, answers.bark].filter(Boolean).length;
  const matches = rank(answers);
  const best = matches[0]?.score ?? 0;
  const good = matches.filter((m) => m.score >= Math.max(50, best - 25));
  const shown = showAll ? good.slice(0, 24) : good.slice(0, 6);
  const owned = new Set(trees.map((t) => t.cultivar.toLowerCase()));
  const wanted = new Set(wishlist.map((w) => w.cultivar.toLowerCase()));

  if (answered === 0) {
    return (
      <Card>
        <p className="font-medium">You skipped every question, so there&rsquo;s nothing to match yet.</p>
        <Button className="mt-3" onClick={onRestart}>Start again</Button>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card className="bg-moss/5">
        <h2 className="font-serif text-xl">{best >= 75 ? "Most likely matches" : "Possible matches"}</h2>
        <p className="mt-1 text-sm text-muted">
          Based on {answered} answer{answered === 1 ? "" : "s"}. Many cultivars look alike, so treat these as
          suggestions, not a certain ID.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="secondary" onClick={onBack}>← Change answers</Button>
          <Button variant="secondary" onClick={onRestart}>Start again</Button>
        </div>
      </Card>

      {shown.length === 0 && (
        <Card>
          <p className="text-sm">No cultivar in the library fits all of that. Try changing an answer, or see the tips below.</p>
        </Card>
      )}

      {shown.map((m) => (
        <ResultCard
          key={m.cultivar.name}
          m={m}
          owned={owned.has(m.cultivar.name.toLowerCase())}
          wanted={wanted.has(m.cultivar.name.toLowerCase()) || added[m.cultivar.name] === "wish"}
          addedTree={added[m.cultivar.name] === "tree"}
          adding={adding === m.cultivar.name}
          onAdd={() => setAdding(adding === m.cultivar.name ? null : m.cultivar.name)}
          onAdded={() => {
            setAdding(null);
            setAdded((a) => ({ ...a, [m.cultivar.name]: "tree" }));
          }}
          onWish={async () => {
            await put("wishlist", {
              id: newId(),
              cultivar: m.cultivar.name,
              species: m.cultivar.species,
              priority: 2,
              createdAt: new Date().toISOString(),
            });
            setAdded((a) => ({ ...a, [m.cultivar.name]: "wish" }));
          }}
        />
      ))}

      {!showAll && good.length > shown.length && (
        <Button variant="secondary" className="w-full" onClick={() => setShowAll(true)}>
          Show {Math.min(good.length, 24) - shown.length} more matches
        </Button>
      )}

      <Card>
        <h2 className="font-serif text-lg">Still not sure?</h2>
        <ul className="mt-2 space-y-1.5 text-sm">
          <li>• Check the label or receipt, or ask the nursery you bought it from. That&rsquo;s the most reliable ID.</li>
          <li>
            • Ask experienced collectors in a Japanese maple group. Share clear photos of a <strong>whole leaf</strong>,
            the <strong>whole tree</strong>, the <strong>young stems</strong>, and if possible the{" "}
            <strong>spring and autumn colour</strong>.
          </li>
          <li>• Colour changes with sun, season and age, so try the Finder again in another season.</li>
          <li>
            • Browse the full <Link href="/cultivars/" className="text-maple hover:underline">cultivar library</Link>.
          </li>
        </ul>
      </Card>
    </div>
  );
}

function ResultCard({
  m,
  owned,
  wanted,
  addedTree,
  adding,
  onAdd,
  onAdded,
  onWish,
}: {
  m: Match;
  owned: boolean;
  wanted: boolean;
  addedTree: boolean;
  adding: boolean;
  onAdd: () => void;
  onAdded: () => void;
  onWish: () => void;
}) {
  const c = m.cultivar;
  const tone = m.score >= 75 ? "bg-moss" : m.score >= 50 ? "bg-amber-500" : "bg-line";
  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-serif text-xl">&lsquo;{c.name}&rsquo;</h3>
          <p className="text-xs italic text-muted">{c.species}</p>
        </div>
        <div className="w-24 shrink-0 text-right">
          <p className="text-lg font-semibold">{m.score}%</p>
          <div className="mt-1 h-1.5 rounded-full bg-line">
            <div className={`h-1.5 rounded-full ${tone}`} style={{ width: `${m.score}%` }} />
          </div>
          <p className="mt-0.5 text-[11px] text-muted">match</p>
        </div>
      </div>

      <div className="mt-2 flex flex-wrap gap-1">
        <Badge>{c.group}</Badge>
        <Badge>{c.habit}</Badge>
        <Badge>{c.size} ({SIZE_GUIDE[c.size]})</Badge>
        {owned && <Badge tone="green">In your collection</Badge>}
      </div>

      <ul className="mt-3 space-y-0.5 text-sm">
        {m.why.map((w) => (
          <li key={`y-${w}`} className="text-moss">✓ {w}</li>
        ))}
        {m.against.map((w) => (
          <li key={`n-${w}`} className="text-muted">✗ usually {w}</li>
        ))}
      </ul>

      <p className="mt-2 text-sm text-muted">{c.notes}</p>
      <p className="mt-1 text-xs text-muted">
        🌸 {c.spring} · ☀️ {c.summer} · 🍁 {c.autumn}
        {c.winter ? ` · ❄️ ${c.winter}` : ""}
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {addedTree ? (
          <Badge tone="green">✓ Added to your collection</Badge>
        ) : (
          <Button className="text-xs" onClick={onAdd}>{adding ? "Cancel" : "This is mine: add to collection"}</Button>
        )}
        {wanted ? (
          <Badge tone="amber">♡ On your wishlist</Badge>
        ) : (
          !owned && <Button variant="secondary" className="text-xs" onClick={onWish}>♡ Add to wishlist</Button>
        )}
      </div>

      {adding && (
        <div className="mt-3 rounded-lg bg-paper p-3">
          <TreeForm
            initial={{ cultivar: c.name, species: c.species, notes: "Identified with the Acer Finder: worth confirming." }}
            submitLabel="Add to collection"
            onSaved={onAdded}
            onCancel={onAdd}
          />
        </div>
      )}
    </Card>
  );
}
