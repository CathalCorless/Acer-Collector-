"use client";

import { useEffect, type ReactNode } from "react";
import { formatDate } from "@/lib/dates";
import type { Photo } from "@/lib/types";
import { PhotoImg } from "./PhotoImg";

export function Lightbox({
  photos,
  index,
  onIndex,
  onClose,
  title,
  actions,
}: {
  photos: Photo[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  title?: (p: Photo) => ReactNode;
  actions?: (p: Photo) => ReactNode;
}) {
  const p = photos[index];
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onIndex((index + 1) % photos.length);
      if (e.key === "ArrowLeft") onIndex((index - 1 + photos.length) % photos.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, photos.length, onClose, onIndex]);

  if (!p) return null;
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/90 p-4" onClick={onClose} role="dialog" aria-modal>
      <div className="flex items-center justify-between gap-4 text-white" onClick={(e) => e.stopPropagation()}>
        <div className="min-w-0">
          {title && <p className="truncate font-medium">{title(p)}</p>}
          <p className="text-sm text-white/70">
            {p.season} · {formatDate(p.takenOn)}{p.caption ? ` · ${p.caption}` : ""}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {actions?.(p)}
          <button className="rounded-md px-3 py-1.5 text-white/80 hover:bg-white/10" onClick={onClose}>Close ✕</button>
        </div>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center py-4">
        <PhotoImg blob={p.blob} alt={p.caption ?? p.season} className="max-h-full max-w-full !object-contain" />
        {photos.length > 1 && (
          <>
            <button className="absolute left-0 rounded-full bg-white/10 px-4 py-3 text-2xl text-white hover:bg-white/20" onClick={(e) => { e.stopPropagation(); onIndex((index - 1 + photos.length) % photos.length); }} aria-label="Previous">‹</button>
            <button className="absolute right-0 rounded-full bg-white/10 px-4 py-3 text-2xl text-white hover:bg-white/20" onClick={(e) => { e.stopPropagation(); onIndex((index + 1) % photos.length); }} aria-label="Next">›</button>
          </>
        )}
      </div>
    </div>
  );
}
