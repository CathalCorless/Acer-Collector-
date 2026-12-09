"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { CultivarFields } from "@/components/CultivarInput";
import { TreeForm } from "@/components/TreeForm";
import { Badge, Button, Card, Empty, Field, inputClass, Loading, PageHeader } from "@/components/ui";
import { findCultivar } from "@/lib/cultivars";
import { newId, put, remove } from "@/lib/db";
import { useStore } from "@/lib/hooks";
import type { WishItem } from "@/lib/types";

const PRIORITY: Record<WishItem["priority"], { label: string; tone: "red" | "amber" | "neutral" }> = {
  1: { label: "Must have", tone: "red" },
  2: { label: "Would like", tone: "amber" },
  3: { label: "Someday", tone: "neutral" },
};

export default function WishlistPage() {
  const router = useRouter();
  const { items, loading } = useStore("wishlist");
  const [acquiring, setAcquiring] = useState<WishItem | null>(null);
  const [draft, setDraft] = useState({ cultivar: "", species: "Acer palmatum", priority: 2 as WishItem["priority"], targetPrice: "", source: "", notes: "" });

  async function add(e: FormEvent) {
    e.preventDefault();
    if (!draft.cultivar.trim()) return;
    await put("wishlist", {
      id: newId(),
      cultivar: draft.cultivar.trim(),
      species: draft.species.trim() || "Acer palmatum",
      priority: draft.priority,
      targetPrice: draft.targetPrice ? Number(draft.targetPrice) : undefined,
      source: draft.source.trim() || undefined,
      notes: draft.notes.trim() || undefined,
      createdAt: new Date().toISOString(),
    });
    setDraft({ ...draft, cultivar: "", targetPrice: "", source: "", notes: "" });
  }

  if (loading) return <Loading />;
  const sorted = [...items].sort((a, b) => a.priority - b.priority || a.cultivar.localeCompare(b.cultivar));

  return (
    <div className="space-y-6">
      <PageHeader title="Wishlist" subtitle="Cultivars you're hunting for. Mark one acquired to move it into your collection." />

      <Card>
        <form onSubmit={add} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <CultivarFields cultivar={draft.cultivar} species={draft.species} onChange={(v) => setDraft({ ...draft, ...v })} />
          <Field label="Priority">
            <select className={inputClass} value={draft.priority} onChange={(e) => setDraft({ ...draft, priority: Number(e.target.value) as WishItem["priority"] })}>
              <option value={1}>Must have</option>
              <option value={2}>Would like</option>
              <option value={3}>Someday</option>
            </select>
          </Field>
          <Field label="Target price">
            <input type="number" min="0" step="0.01" className={inputClass} value={draft.targetPrice} onChange={(e) => setDraft({ ...draft, targetPrice: e.target.value })} />
          </Field>
          <Field label="Where to find it">
            <input className={inputClass} value={draft.source} placeholder="Nursery, website, society sale…" onChange={(e) => setDraft({ ...draft, source: e.target.value })} />
          </Field>
          <Field label="Notes">
            <input className={inputClass} value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />
          </Field>
          <div className="flex items-end"><Button type="submit">Add to wishlist</Button></div>
        </form>
      </Card>

      {acquiring && (
        <Card className="ring-2 ring-maple/30">
          <h2 className="mb-4 font-serif text-xl">Add &lsquo;{acquiring.cultivar}&rsquo; to your collection</h2>
          <TreeForm
            initial={{ cultivar: acquiring.cultivar, species: acquiring.species, source: acquiring.source, notes: acquiring.notes }}
            submitLabel="Add to collection"
            onCancel={() => setAcquiring(null)}
            onSaved={async (tree) => {
              await remove("wishlist", acquiring.id);
              setAcquiring(null);
              router.push(`/tree/?id=${tree.id}`);
            }}
          />
        </Card>
      )}

      {sorted.length === 0 ? (
        <Empty icon="♡" title="Your wishlist is empty">Add cultivars here, or from the cultivar library.</Empty>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {sorted.map((w) => {
            const info = findCultivar(w.cultivar);
            return (
              <Card key={w.id}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-serif text-lg">&lsquo;{w.cultivar}&rsquo;</p>
                    <p className="text-xs italic text-muted">{w.species}</p>
                  </div>
                  <Badge tone={PRIORITY[w.priority].tone}>{PRIORITY[w.priority].label}</Badge>
                </div>
                {info && <p className="mt-2 text-sm text-muted">🍁 {info.autumn} autumn · {info.size} {info.habit.toLowerCase()}</p>}
                <div className="mt-2 space-y-0.5 text-sm">
                  {w.targetPrice != null && <p><span className="text-muted">Target:</span> {w.targetPrice}</p>}
                  {w.source && <p><span className="text-muted">Where:</span> {w.source}</p>}
                  {w.notes && <p className="text-muted">{w.notes}</p>}
                </div>
                <div className="mt-3 flex gap-2">
                  <Button className="text-xs" onClick={() => { setAcquiring(w); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Got it!</Button>
                  <Button className="text-xs" variant="ghost" onClick={() => confirm("Remove from wishlist?") && remove("wishlist", w.id)}>Remove</Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
