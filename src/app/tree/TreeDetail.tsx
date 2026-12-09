"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { CareEventForm, ReminderForm } from "@/components/CareForms";
import { CareHistory } from "@/components/CareHistory";
import { Lightbox } from "@/components/Lightbox";
import { PhotoImg } from "@/components/PhotoImg";
import { PhotoUploader } from "@/components/PhotoUploader";
import { ReminderList } from "@/components/ReminderList";
import { TreeForm } from "@/components/TreeForm";
import { TreeWeatherAdvice } from "@/components/WeatherWidget";
import { Badge, Button, Card, Empty, Loading } from "@/components/ui";
import { findCultivar, SIZE_GUIDE } from "@/lib/cultivars";
import { formatDate, SEASONS } from "@/lib/dates";
import { put, remove, removeTree } from "@/lib/db";
import { useRecord, useStore } from "@/lib/hooks";
import type { Photo } from "@/lib/types";

export function TreeDetail() {
  const id = useSearchParams().get("id");
  const router = useRouter();
  const { item: tree, loading } = useRecord("trees", id);
  const { items: allTrees } = useStore("trees");
  const { items: allPhotos } = useStore("photos");
  const { items: allCare } = useStore("care");
  const { items: allReminders } = useStore("reminders");
  const [editing, setEditing] = useState(false);
  const [panel, setPanel] = useState<"" | "photo" | "care" | "reminder">("");
  const [lightbox, setLightbox] = useState<number | null>(null);

  const photos = useMemo(
    () =>
      allPhotos
        .filter((p) => p.treeId === id)
        .sort((a, b) => SEASONS.indexOf(a.season) - SEASONS.indexOf(b.season) || b.takenOn.localeCompare(a.takenOn)),
    [allPhotos, id],
  );
  const care = allCare.filter((c) => c.treeId === id);
  const reminders = allReminders.filter((r) => r.treeId === id);

  if (loading) return <Loading />;
  if (!tree)
    return (
      <Empty title="Tree not found">
        <Link href="/collection/" className="text-maple hover:underline">Back to collection</Link>
      </Empty>
    );

  const info = findCultivar(tree.cultivar);
  const cover = photos.find((p) => p.id === tree.coverPhotoId) ?? photos[0];
  const setCover = (p: Photo) => put("trees", { ...tree, coverPhotoId: p.id });
  const deletePhoto = async (p: Photo) => {
    if (!confirm("Delete this photo?")) return;
    await remove("photos", p.id);
    if (tree.coverPhotoId === p.id) await put("trees", { ...tree, coverPhotoId: undefined });
    setLightbox(null);
  };

  const facts: [string, string | undefined][] = [
    ["Grown as", tree.planting],
    ["Location", tree.location],
    ["Source", tree.source],
    ["Acquired", formatDate(tree.acquiredOn)],
    ["Price", tree.price != null ? tree.price.toLocaleString(undefined, { maximumFractionDigits: 2 }) : undefined],
    ["Height", tree.heightCm ? `${tree.heightCm} cm` : undefined],
    ["Grafted", tree.grafted ? "Yes" : undefined],
  ];

  return (
    <div className="space-y-6">
      <Link href="/collection/" className="text-sm text-muted hover:text-ink">← Collection</Link>

      <div className="grid gap-6 md:grid-cols-5">
        <button className="overflow-hidden rounded-xl border border-line md:col-span-2" onClick={() => cover && setLightbox(photos.indexOf(cover))}>
          <PhotoImg blob={cover?.blob} alt={tree.cultivar} className="aspect-[4/3] w-full" />
        </button>
        <div className="md:col-span-3">
          <h1 className="font-serif text-3xl">&lsquo;{tree.cultivar}&rsquo;</h1>
          <p className="italic text-muted">{tree.species}{tree.nickname ? ` · ${tree.nickname}` : ""}</p>
          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            {facts.filter(([, v]) => v).map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs uppercase tracking-wide text-muted">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          {tree.notes && <p className="mt-4 whitespace-pre-wrap text-sm">{tree.notes}</p>}
          <div className="mt-5 flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setEditing((v) => !v)}>{editing ? "Close editor" : "Edit details"}</Button>
            <Button
              variant="danger"
              onClick={async () => {
                if (!confirm(`Delete '${tree.cultivar}' and all its photos and care history?`)) return;
                await removeTree(tree.id);
                router.push("/collection/");
              }}
            >
              Delete tree
            </Button>
          </div>
        </div>
      </div>

      {editing && (
        <Card>
          <TreeForm initial={tree} onSaved={() => setEditing(false)} onCancel={() => setEditing(false)} />
        </Card>
      )}

      {info && (
        <Card className="bg-moss/5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-serif text-lg">From the cultivar library</h2>
            <Badge tone="green">{info.group}</Badge>
            <Badge>{info.habit}</Badge>
            <Badge>{info.size} ({SIZE_GUIDE[info.size]})</Badge>
          </div>
          <p className="mt-2 text-sm">{info.notes}</p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
            <p><span className="text-muted">Spring:</span> {info.spring}</p>
            <p><span className="text-muted">Summer:</span> {info.summer}</p>
            <p><span className="text-muted">Autumn:</span> {info.autumn}</p>
            {info.winter && <p><span className="text-muted">Winter:</span> {info.winter}</p>}
          </div>
        </Card>
      )}

      <TreeWeatherAdvice tree={tree} />

      {/* Seasonal gallery */}
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-serif text-xl">Through the seasons</h2>
          <Button variant="secondary" onClick={() => setPanel(panel === "photo" ? "" : "photo")}>+ Photos</Button>
        </div>
        {panel === "photo" && (
          <div className="mb-4 rounded-lg bg-paper p-3">
            <PhotoUploader treeId={tree.id} onDone={() => setPanel("")} />
          </div>
        )}
        {photos.length === 0 ? (
          <p className="text-sm text-muted">Add a photo in each season to build a year-round record of this tree.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {SEASONS.map((s) => {
              const ps = photos.filter((p) => p.season === s);
              return (
                <div key={s}>
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">{s} · {ps.length}</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {ps.map((p) => (
                      <button key={p.id} onClick={() => setLightbox(photos.indexOf(p))} className="overflow-hidden rounded-md">
                        <PhotoImg blob={p.blob} alt={p.caption ?? s} className="aspect-square w-full transition hover:scale-105" />
                      </button>
                    ))}
                    {ps.length === 0 && <div className="col-span-2 flex aspect-[2/1] items-center justify-center rounded-md border border-dashed border-line text-xs text-muted">No {s.toLowerCase()} photos</div>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-serif text-xl">Reminders</h2>
            <Button variant="secondary" onClick={() => setPanel(panel === "reminder" ? "" : "reminder")}>+ Reminder</Button>
          </div>
          {panel === "reminder" && (
            <div className="mb-3 rounded-lg bg-paper p-3">
              <ReminderForm trees={allTrees} treeId={tree.id} onDone={() => setPanel("")} />
            </div>
          )}
          {reminders.length ? (
            <ReminderList reminders={reminders} trees={allTrees} showTree={false} allowDelete />
          ) : (
            <p className="py-4 text-sm text-muted">No reminders for this tree.</p>
          )}
        </Card>
        <Card>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-serif text-xl">Care log</h2>
            <Button variant="secondary" onClick={() => setPanel(panel === "care" ? "" : "care")}>+ Log care</Button>
          </div>
          {panel === "care" && (
            <div className="mb-3 rounded-lg bg-paper p-3">
              <CareEventForm trees={allTrees} treeId={tree.id} onDone={() => setPanel("")} />
            </div>
          )}
          <CareHistory events={care} trees={allTrees} showTree={false} />
        </Card>
      </div>

      {lightbox !== null && (
        <Lightbox
          photos={photos}
          index={lightbox}
          onIndex={setLightbox}
          onClose={() => setLightbox(null)}
          actions={(p) => (
            <>
              {tree.coverPhotoId !== p.id && (
                <button className="rounded-md px-3 py-1.5 text-sm text-white/80 hover:bg-white/10" onClick={() => setCover(p)}>Set as cover</button>
              )}
              <button className="rounded-md px-3 py-1.5 text-sm text-red-300 hover:bg-white/10" onClick={() => deletePhoto(p)}>Delete</button>
            </>
          )}
        />
      )}
    </div>
  );
}
