"use client";

import { useState, type FormEvent } from "react";
import { SEASONS, seasonFor, today } from "@/lib/dates";
import { get, newId, put } from "@/lib/db";
import { useHemisphere } from "@/lib/hooks";
import { resizeImage } from "@/lib/image";
import type { Season } from "@/lib/types";
import { Button, Field, inputClass } from "./ui";

export function PhotoUploader({ treeId, onDone }: { treeId: string; onDone?: () => void }) {
  const hemisphere = useHemisphere();
  const [files, setFiles] = useState<File[]>([]);
  const [date, setDate] = useState(today());
  const [season, setSeason] = useState<Season | "">("");
  const [caption, setCaption] = useState("");
  const [busy, setBusy] = useState(false);

  const effectiveSeason = season || seasonFor(date, hemisphere);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!files.length) return;
    setBusy(true);
    const tree = await get("trees", treeId);
    let firstId: string | undefined;
    for (const f of files) {
      const id = newId();
      firstId ??= id;
      await put("photos", {
        id,
        treeId,
        blob: await resizeImage(f),
        takenOn: date,
        season: effectiveSeason,
        caption: caption.trim() || undefined,
        createdAt: new Date().toISOString(),
      });
    }
    if (tree && !tree.coverPhotoId && firstId) await put("trees", { ...tree, coverPhotoId: firstId });
    setBusy(false);
    setFiles([]);
    setCaption("");
    onDone?.();
  }

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Field label="Photos">
        <input
          type="file"
          accept="image/*"
          multiple
          required
          className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-maple/10 file:px-3 file:py-2 file:text-maple"
          onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
        />
      </Field>
      <Field label="Taken on">
        <input type="date" className={inputClass} value={date} onChange={(e) => setDate(e.target.value)} />
      </Field>
      <Field label="Season" hint={season ? undefined : `Auto: ${effectiveSeason}`}>
        <select className={inputClass} value={season} onChange={(e) => setSeason(e.target.value as Season | "")}>
          <option value="">Auto from date</option>
          {SEASONS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </Field>
      <Field label="Caption">
        <input className={inputClass} value={caption} onChange={(e) => setCaption(e.target.value)} />
      </Field>
      <div>
        <Button type="submit" disabled={busy || !files.length}>{busy ? "Saving…" : `Add ${files.length || ""} photo${files.length === 1 ? "" : "s"}`}</Button>
      </div>
    </form>
  );
}
