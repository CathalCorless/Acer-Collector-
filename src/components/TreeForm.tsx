"use client";

import { useState, type FormEvent } from "react";
import { newId, put } from "@/lib/db";
import { today } from "@/lib/dates";
import type { Planting, Tree } from "@/lib/types";
import { CultivarFields } from "./CultivarInput";
import { Button, Field, inputClass } from "./ui";

const PLANTINGS: Planting[] = ["Container", "In ground", "Bonsai"];

export type TreeDraft = Partial<Tree> & { cultivar?: string; species?: string };

export function TreeForm({
  initial,
  onSaved,
  onCancel,
  submitLabel = "Save tree",
}: {
  initial?: TreeDraft;
  onSaved: (tree: Tree) => void;
  onCancel?: () => void;
  submitLabel?: string;
}) {
  const [t, setT] = useState<TreeDraft>({
    planting: "Container",
    acquiredOn: today(),
    species: "Acer palmatum",
    ...initial,
  });
  const [saving, setSaving] = useState(false);
  const set = (patch: TreeDraft) => setT((prev) => ({ ...prev, ...patch }));
  const num = (v: string) => (v === "" ? undefined : Number(v));

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!t.cultivar?.trim()) return;
    setSaving(true);
    const now = new Date().toISOString();
    const tree: Tree = {
      ...(t as Tree),
      id: t.id ?? newId(),
      cultivar: t.cultivar.trim(),
      species: t.species?.trim() || "Acer palmatum",
      planting: t.planting ?? "Container",
      createdAt: t.createdAt ?? now,
      updatedAt: now,
    };
    await put("trees", tree);
    setSaving(false);
    onSaved(tree);
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <CultivarFields
        cultivar={t.cultivar ?? ""}
        species={t.species ?? ""}
        onChange={(v) => set(v)}
      />
      <Field label="Nickname / label" hint="Optional: tell apart two trees of the same cultivar">
        <input className={inputClass} value={t.nickname ?? ""} onChange={(e) => set({ nickname: e.target.value })} />
      </Field>
      <Field label="Grown as">
        <select className={inputClass} value={t.planting} onChange={(e) => set({ planting: e.target.value as Planting })}>
          {PLANTINGS.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </Field>
      <Field label="Location" hint="e.g. Patio, north border, greenhouse">
        <input className={inputClass} value={t.location ?? ""} onChange={(e) => set({ location: e.target.value })} />
      </Field>
      <Field label="Source / nursery">
        <input className={inputClass} value={t.source ?? ""} onChange={(e) => set({ source: e.target.value })} />
      </Field>
      <Field label="Date acquired">
        <input type="date" className={inputClass} value={t.acquiredOn ?? ""} onChange={(e) => set({ acquiredOn: e.target.value })} />
      </Field>
      <Field label="Price paid">
        <input type="number" min="0" step="0.01" className={inputClass} value={t.price ?? ""} onChange={(e) => set({ price: num(e.target.value) })} />
      </Field>
      <Field label="Height (cm)">
        <input type="number" min="0" className={inputClass} value={t.heightCm ?? ""} onChange={(e) => set({ heightCm: num(e.target.value) })} />
      </Field>
      <label className="flex items-center gap-2 self-end pb-2 text-sm text-ink">
        <input type="checkbox" checked={!!t.grafted} onChange={(e) => set({ grafted: e.target.checked })} className="accent-maple" />
        Grafted
      </label>
      <div className="sm:col-span-2">
        <Field label="Notes">
          <textarea rows={3} className={inputClass} value={t.notes ?? ""} onChange={(e) => set({ notes: e.target.value })} />
        </Field>
      </div>
      <div className="flex gap-2 sm:col-span-2">
        <Button type="submit" disabled={saving}>{saving ? "Saving…" : submitLabel}</Button>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
