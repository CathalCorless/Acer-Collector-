"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Lightbox } from "@/components/Lightbox";
import { PhotoImg } from "@/components/PhotoImg";
import { treeLabel } from "@/components/ReminderList";
import { Empty, inputClass, Loading, PageHeader } from "@/components/ui";
import { SEASONS } from "@/lib/dates";
import { useStore } from "@/lib/hooks";
import type { Season } from "@/lib/types";

const SEASON_ICON: Record<Season, string> = { Spring: "🌸", Summer: "☀️", Autumn: "🍁", Winter: "❄️" };

export default function GalleryPage() {
  const { items: photos, loading } = useStore("photos");
  const { items: trees } = useStore("trees");
  const [season, setSeason] = useState<Season | "">("");
  const [treeId, setTreeId] = useState("");
  const [open, setOpen] = useState<number | null>(null);

  const byId = useMemo(() => new Map(trees.map((t) => [t.id, t])), [trees]);
  const shown = useMemo(
    () =>
      photos
        .filter((p) => (!season || p.season === season) && (!treeId || p.treeId === treeId))
        .sort((a, b) => b.takenOn.localeCompare(a.takenOn)),
    [photos, season, treeId],
  );

  if (loading) return <Loading />;

  return (
    <div>
      <PageHeader title="Seasonal gallery" subtitle="Every photo across your collection. Add photos from a tree's page." />
      <div className="mb-5 flex flex-wrap gap-2">
        <div className="flex overflow-hidden rounded-lg border border-line bg-card text-sm">
          {(["", ...SEASONS] as const).map((s) => (
            <button key={s || "all"} onClick={() => setSeason(s)} className={`px-3 py-2 ${season === s ? "bg-maple text-white" : "hover:bg-paper"}`}>
              {s ? `${SEASON_ICON[s]} ${s}` : "All"}
            </button>
          ))}
        </div>
        <select className={`${inputClass} w-auto`} value={treeId} onChange={(e) => setTreeId(e.target.value)}>
          <option value="">All trees</option>
          {[...trees].sort((a, b) => a.cultivar.localeCompare(b.cultivar)).map((t) => (
            <option key={t.id} value={t.id}>{treeLabel(t)}</option>
          ))}
        </select>
      </div>

      {shown.length === 0 ? (
        <Empty icon="📷" title={photos.length ? "No photos match" : "No photos yet"}>
          {!photos.length && (
            <>Open a tree in your <Link href="/collection/" className="text-maple hover:underline">collection</Link> and add photos through the seasons.</>
          )}
        </Empty>
      ) : (
        <div className="columns-2 gap-3 sm:columns-3 lg:columns-4">
          {shown.map((p, i) => (
            <button key={p.id} onClick={() => setOpen(i)} className="group relative mb-3 block w-full overflow-hidden rounded-lg break-inside-avoid">
              <PhotoImg blob={p.blob} alt={p.caption ?? p.season} className="w-full" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2 text-left text-xs text-white opacity-0 transition group-hover:opacity-100">
                {treeLabel(byId.get(p.treeId))} · {SEASON_ICON[p.season]} {p.season}
              </div>
            </button>
          ))}
        </div>
      )}

      {open !== null && (
        <Lightbox
          photos={shown}
          index={open}
          onIndex={setOpen}
          onClose={() => setOpen(null)}
          title={(p) => treeLabel(byId.get(p.treeId))}
          actions={(p) => (
            <Link href={`/tree/?id=${p.treeId}`} className="rounded-md px-3 py-1.5 text-sm text-white/80 hover:bg-white/10">Open tree</Link>
          )}
        />
      )}
    </div>
  );
}
