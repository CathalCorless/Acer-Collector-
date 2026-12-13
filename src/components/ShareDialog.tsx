"use client";

import { useEffect, useRef, useState } from "react";
import { Button, inputClass } from "@/components/ui";
import { findCultivar } from "@/lib/cultivars";
import { setLocalFlag, useLocalFlag } from "@/lib/localFlag";
import { drawCollectionCard, drawTreeCard, type Format } from "@/lib/shareCard";
import type { Photo, Tree } from "@/lib/types";

const NAME_KEY = "acer-share-name";

type Props =
  | { kind: "collection"; trees: Tree[]; photos: Photo[]; onClose: () => void }
  | { kind: "tree"; tree: Tree; photo?: Photo; onClose: () => void };

/** The best photo for a tree: its cover, else its newest photo. */
export function photoFor(tree: Tree, photos: Photo[]) {
  const mine = photos.filter((p) => p.treeId === tree.id);
  return mine.find((p) => p.id === tree.coverPhotoId) ?? [...mine].sort((a, b) => b.takenOn.localeCompare(a.takenOn))[0];
}

export function ShareDialog(props: Props) {
  const [format, setFormat] = useState<Format>("square");
  const savedName = useLocalFlag(NAME_KEY);
  const name = savedName && savedName !== "ssr" ? savedName : "";
  const [blob, setBlob] = useState<Blob | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const site = typeof window === "undefined" ? "" : window.location.origin;

  const shareText =
    props.kind === "collection"
      ? `My Japanese maple collection 🍁 I keep track of it with Acer Collector: ${site}`
      : `My ‘${props.tree.cultivar}’ 🍁 From my collection on Acer Collector: ${site}`;

  // Build the image whenever what's on it changes.
  const key =
    props.kind === "collection"
      ? `${format}|${name}|${props.trees.map((t) => t.id + t.cultivar + t.coverPhotoId).join(",")}|${props.photos.length}`
      : `${format}|${props.tree.id}|${props.tree.cultivar}|${props.tree.nickname}|${props.photo?.id}`;
  useEffect(() => {
    let cancelled = false;
    const make = async () => {
      if (props.kind === "collection") {
        const withPhotos = props.trees
          .map((t) => photoFor(t, props.photos))
          .filter((p): p is Photo => !!p)
          .slice(0, 4);
        return drawCollectionCard(
          {
            title: name ? `${name}'s Japanese maple collection` : "My Japanese maple collection",
            count: props.trees.length,
            cultivars: [...new Set(props.trees.map((t) => t.cultivar.trim()))].sort((a, b) => a.localeCompare(b)),
            photos: withPhotos.map((p) => p.blob),
            site,
          },
          format,
        );
      }
      return drawTreeCard(
        {
          cultivar: props.tree.cultivar,
          species: props.tree.species,
          nickname: props.tree.nickname,
          autumn: findCultivar(props.tree.cultivar)?.autumn,
          photo: props.photo?.blob,
          site,
        },
        format,
      );
    };
    make()
      .then((b) => !cancelled && (setBlob(b), setError("")))
      .catch(() => !cancelled && setError("Sorry, the image couldn't be made on this device."));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` captures everything drawn
  }, [key]);

  useEffect(() => {
    if (!blob || !imgRef.current) return;
    const url = URL.createObjectURL(blob);
    imgRef.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [blob]);

  const fileName = props.kind === "collection" ? "my-maple-collection.png" : `${props.tree.cultivar.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
  const file = blob ? new File([blob], fileName, { type: "image/png" }) : null;
  const canShareFile = !!file && typeof navigator !== "undefined" && !!navigator.canShare?.({ files: [file] });

  async function share() {
    if (!file) return;
    try {
      await navigator.share({ files: [file], text: shareText });
    } catch {
      /* closed the share sheet */
    }
  }

  function download() {
    if (!blob) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked */
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center" onClick={props.onClose} role="dialog" aria-modal="true" aria-label="Share">
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-card p-4 shadow-xl sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-serif text-xl">{props.kind === "collection" ? "Share your collection" : `Share ‘${props.tree.cultivar}’`}</h2>
          <button onClick={props.onClose} className="px-2 text-2xl leading-none text-muted hover:text-ink" aria-label="Close">×</button>
        </div>

        <div className="mb-3 flex gap-1 rounded-lg bg-paper p-1">
          {(["square", "story"] as Format[]).map((f) => (
            <button
              key={f}
              onClick={() => setFormat(f)}
              className={`flex-1 rounded-md px-3 py-1.5 text-sm ${format === f ? "bg-card font-medium shadow-sm" : "text-muted"}`}
            >
              {f === "square" ? "Post (square)" : "Story (tall)"}
            </button>
          ))}
        </div>

        {props.kind === "collection" && (
          <input
            className={`${inputClass} mb-3`}
            placeholder="Your first name (optional)"
            maxLength={24}
            value={name}
            onChange={(e) => setLocalFlag(NAME_KEY, e.target.value)}
          />
        )}

        <div className={`mx-auto overflow-hidden rounded-xl border border-line bg-paper ${format === "square" ? "aspect-square" : "aspect-[9/16] max-h-[55vh]"}`}>
          {blob ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img ref={imgRef} alt="Preview of the image you'll share" className="h-full w-full object-contain" />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted">{error || "Making your image…"}</div>
          )}
        </div>

        <div className="mt-4 grid gap-2">
          {canShareFile ? (
            <Button onClick={share} disabled={!blob}>📤 Share</Button>
          ) : (
            <Button onClick={download} disabled={!blob}>⬇️ Save image</Button>
          )}
          {canShareFile && <Button variant="secondary" onClick={download} disabled={!blob}>⬇️ Save image</Button>}
          <Button variant="secondary" onClick={copyText}>{copied ? "✓ Copied" : "🔗 Copy text & link"}</Button>
        </div>
        <p className="mt-3 text-center text-xs text-muted">
          Tip: add the link in your post caption so people can try the app.
        </p>
      </div>
    </div>
  );
}
