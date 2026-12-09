"use client";

import { useEffect, useRef, useState } from "react";
import { seasonFor, today } from "@/lib/dates";
import { newId, put } from "@/lib/db";
import { useHemisphere } from "@/lib/hooks";
import { resizeImage } from "@/lib/image";
import type { Photo, Tree } from "@/lib/types";
import { PhotoImg } from "./PhotoImg";
import { Button } from "./ui";

/** Choose which photo represents a tree: pick an existing one or upload a new one. */
export function CoverPicker({ tree, photos, onClose }: { tree: Tree; photos: Photo[]; onClose: () => void }) {
  const hemisphere = useHemisphere();
  const fileRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);

  // On phones the picker opens below the fold; bring it into view.
  useEffect(() => {
    boxRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  async function choose(p: Photo) {
    await put("trees", { ...tree, coverPhotoId: p.id, updatedAt: new Date().toISOString() });
    onClose();
  }

  async function upload(file: File) {
    setBusy(true);
    const date = today();
    const photo: Photo = {
      id: newId(),
      treeId: tree.id,
      blob: await resizeImage(file),
      takenOn: date,
      season: seasonFor(date, hemisphere),
      createdAt: new Date().toISOString(),
    };
    await put("photos", photo);
    await put("trees", { ...tree, coverPhotoId: photo.id, updatedAt: new Date().toISOString() });
    setBusy(false);
    onClose();
  }

  return (
    <div ref={boxRef} className="scroll-mt-24 rounded-xl border border-line bg-card p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="font-serif text-lg">Choose a cover photo</h2>
        <button className="text-sm text-muted hover:text-ink" onClick={onClose}>Cancel</button>
      </div>

      {photos.length > 0 && (
        <>
          <p className="mb-2 text-sm text-muted">Tap a photo to use it as the cover for &lsquo;{tree.cultivar}&rsquo;.</p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {photos.map((p) => {
              const current = p.id === tree.coverPhotoId;
              return (
                <button
                  key={p.id}
                  onClick={() => choose(p)}
                  className={`relative overflow-hidden rounded-lg ${current ? "ring-4 ring-maple" : "ring-1 ring-line hover:ring-2 hover:ring-maple/60"}`}
                  aria-label={current ? "Current cover photo" : `Use ${p.season} photo as cover`}
                >
                  <PhotoImg blob={p.blob} alt={p.caption ?? p.season} className="aspect-square w-full" />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-1.5 py-1 text-left text-[11px] text-white">
                    {current ? "★ Cover" : p.season}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}

      <div className={photos.length ? "mt-4" : ""}>
        <Button onClick={() => fileRef.current?.click()} disabled={busy} variant={photos.length ? "secondary" : "primary"}>
          {busy ? "Saving…" : photos.length ? "📷 Upload a new cover photo" : "📷 Add a cover photo"}
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) upload(f);
            e.target.value = "";
          }}
        />
        <p className="mt-1.5 text-xs text-muted">New photos are also added to this tree&rsquo;s seasonal gallery.</p>
      </div>
    </div>
  );
}
