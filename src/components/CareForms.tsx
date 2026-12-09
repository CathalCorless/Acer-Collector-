"use client";

import { useState, type FormEvent } from "react";
import { CARE_TYPES } from "@/lib/care";
import { addDays, today } from "@/lib/dates";
import { newId, put } from "@/lib/db";
import type { CareType, Tree } from "@/lib/types";
import { treeLabel } from "./ReminderList";
import { Button, Field, inputClass } from "./ui";

function TreeSelect({ trees, value, onChange }: { trees: Tree[]; value: string; onChange: (v: string) => void }) {
  return (
    <Field label="Tree">
      <select className={inputClass} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Whole collection</option>
        {[...trees]
          .sort((a, b) => a.cultivar.localeCompare(b.cultivar))
          .map((t) => (
            <option key={t.id} value={t.id}>{treeLabel(t)}</option>
          ))}
      </select>
    </Field>
  );
}

/** Log something you did. Pass `treeId` to lock it to one tree. */
export function CareEventForm({ trees, treeId, onDone }: { trees: Tree[]; treeId?: string; onDone?: () => void }) {
  const [tree, setTree] = useState(treeId ?? "");
  const [type, setType] = useState<CareType>("Watering");
  const [date, setDate] = useState(today());
  const [notes, setNotes] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    await put("care", {
      id: newId(),
      treeId: (treeId ?? tree) || undefined,
      type,
      date,
      notes: notes.trim() || undefined,
      createdAt: new Date().toISOString(),
    });
    setNotes("");
    onDone?.();
  }

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {treeId === undefined && <TreeSelect trees={trees} value={tree} onChange={setTree} />}
      <Field label="Task">
        <select className={inputClass} value={type} onChange={(e) => setType(e.target.value as CareType)}>
          {CARE_TYPES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </Field>
      <Field label="Date">
        <input type="date" required className={inputClass} value={date} onChange={(e) => setDate(e.target.value)} />
      </Field>
      <Field label="Notes">
        <input className={inputClass} value={notes} placeholder="e.g. Half-strength feed" onChange={(e) => setNotes(e.target.value)} />
      </Field>
      <div className="flex items-end">
        <Button type="submit">Log it</Button>
      </div>
    </form>
  );
}

/** Create a repeating reminder. */
export function ReminderForm({ trees, treeId, onDone }: { trees: Tree[]; treeId?: string; onDone?: () => void }) {
  const [tree, setTree] = useState(treeId ?? "");
  const [type, setType] = useState<CareType>("Fertilizing");
  const [everyDays, setEveryDays] = useState(14);
  const [first, setFirst] = useState(addDays(today(), 1));
  const [notes, setNotes] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    await put("reminders", {
      id: newId(),
      treeId: (treeId ?? tree) || undefined,
      type,
      everyDays: Math.max(1, everyDays),
      nextDue: first,
      notes: notes.trim() || undefined,
      createdAt: new Date().toISOString(),
    });
    setNotes("");
    onDone?.();
  }

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {treeId === undefined && <TreeSelect trees={trees} value={tree} onChange={setTree} />}
      <Field label="Task">
        <select className={inputClass} value={type} onChange={(e) => setType(e.target.value as CareType)}>
          {CARE_TYPES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </Field>
      <Field label="Repeat every (days)">
        <input type="number" min={1} required className={inputClass} value={everyDays} onChange={(e) => setEveryDays(Number(e.target.value))} />
      </Field>
      <Field label="First due">
        <input type="date" required className={inputClass} value={first} onChange={(e) => setFirst(e.target.value)} />
      </Field>
      <Field label="Notes">
        <input className={inputClass} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </Field>
      <div className="flex items-end">
        <Button type="submit">Add reminder</Button>
      </div>
    </form>
  );
}
