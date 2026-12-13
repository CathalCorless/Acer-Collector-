"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, Button, Card, inputClass, PageHeader } from "@/components/ui";
import { CULTIVARS, GROUPS, SIZE_GUIDE, type Cultivar, type Group, type Habit, type Size } from "@/lib/cultivars";
import { cultivarPath } from "@/lib/cultivarGuide";
import { newId, put } from "@/lib/db";
import { useStore } from "@/lib/hooks";

const SIZES: Size[] = ["Dwarf", "Small", "Medium", "Large"];
const HABITS: Habit[] = ["Upright", "Weeping", "Mounding", "Spreading"];

export default function CultivarsPage() {
  const { items: trees } = useStore("trees");
  const { items: wishlist } = useStore("wishlist");
  const [q, setQ] = useState("");
  const [group, setGroup] = useState<Group | "">("");
  const [size, setSize] = useState<Size | "">("");
  const [habit, setHabit] = useState<Habit | "">("");

  const owned = new Set(trees.map((t) => t.cultivar.toLowerCase()));
  const wanted = new Set(wishlist.map((w) => w.cultivar.toLowerCase()));

  const shown = useMemo(() => {
    const n = q.trim().toLowerCase();
    return CULTIVARS.filter(
      (c) =>
        (!group || c.group === group) &&
        (!size || c.size === size) &&
        (!habit || c.habit === habit) &&
        (!n || [c.name, c.species, c.spring, c.summer, c.autumn, c.winter, c.notes].some((f) => f?.toLowerCase().includes(n))),
    ).sort((a, b) => a.name.localeCompare(b.name));
  }, [q, group, size, habit]);

  const addToWishlist = (c: Cultivar) =>
    put("wishlist", { id: newId(), cultivar: c.name, species: c.species, priority: 2, createdAt: new Date().toISOString() });

  return (
    <div>
      <PageHeader
        title="Cultivar library"
        subtitle={`${CULTIVARS.length} popular cultivars. Search by name or by colour, e.g. "coral", "variegated" or "scarlet".`}
        action={
          <Link href="/identify/" className="inline-flex items-center gap-1.5 rounded-lg bg-maple px-3.5 py-2 text-sm font-medium text-white hover:bg-maple-dark">
            🔍 Identify an acer
          </Link>
        }
      />
      <div className="mb-5 flex flex-wrap gap-2">
        <input className={`${inputClass} max-w-xs`} placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={`${inputClass} w-auto`} value={group} onChange={(e) => setGroup(e.target.value as Group | "")}>
          <option value="">All groups</option>
          {GROUPS.map((g) => <option key={g}>{g}</option>)}
        </select>
        <select className={`${inputClass} w-auto`} value={size} onChange={(e) => setSize(e.target.value as Size | "")}>
          <option value="">Any size</option>
          {SIZES.map((s) => <option key={s} value={s}>{s} ({SIZE_GUIDE[s]})</option>)}
        </select>
        <select className={`${inputClass} w-auto`} value={habit} onChange={(e) => setHabit(e.target.value as Habit | "")}>
          <option value="">Any habit</option>
          {HABITS.map((h) => <option key={h}>{h}</option>)}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((c) => {
          const has = owned.has(c.name.toLowerCase());
          const wants = wanted.has(c.name.toLowerCase());
          return (
            <Card key={c.name} className="flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-serif text-lg">
                    <Link href={cultivarPath(c)} className="hover:text-maple hover:underline">&lsquo;{c.name}&rsquo;</Link>
                  </h2>
                  <p className="text-xs italic text-muted">{c.species}</p>
                </div>
                {has ? <Badge tone="green">In collection</Badge> : wants ? <Badge tone="amber">On wishlist</Badge> : null}
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                <Badge>{c.group}</Badge>
                <Badge>{c.habit}</Badge>
                <Badge>{c.size}</Badge>
              </div>
              <div className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                <span className="text-muted">🌸 Spring</span><span>{c.spring}</span>
                <span className="text-muted">☀️ Summer</span><span>{c.summer}</span>
                <span className="text-muted">🍁 Autumn</span><span>{c.autumn}</span>
                {c.winter && (<><span className="text-muted">❄️ Winter</span><span>{c.winter}</span></>)}
              </div>
              <p className="mt-3 flex-1 text-sm text-muted">{c.notes}</p>
              <Link href={cultivarPath(c)} className="mt-2 text-sm text-maple hover:underline">Care guide →</Link>
              {!has && !wants && (
                <Button variant="secondary" className="mt-3 self-start text-xs" onClick={() => addToWishlist(c)}>
                  ♡ Add to wishlist
                </Button>
              )}
            </Card>
          );
        })}
      </div>
      {shown.length === 0 && <p className="text-sm text-muted">No cultivars match.</p>}
      <p className="mt-8 text-xs text-muted">
        Sizes are rough mature-size classes. Real growth varies with climate, container culture and pruning.
        Colours vary with sun exposure and season.
      </p>
    </div>
  );
}
