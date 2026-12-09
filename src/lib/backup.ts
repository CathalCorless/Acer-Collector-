"use client";

import { getAll, replaceAll, STORES } from "./db";
import { blobToDataUrl, dataUrlToBlob } from "./image";
import type { Photo, StoreMap, StoreName } from "./types";

const FORMAT = "acer-collector-backup";
const VERSION = 1;

type SerializedPhoto = Omit<Photo, "blob"> & { blob: string };

export async function exportBackup(): Promise<Blob> {
  const data: Record<string, unknown[]> = {};
  for (const name of STORES) {
    const rows = await getAll(name);
    if (name === "photos") {
      data[name] = await Promise.all(
        (rows as Photo[]).map(async (p) => ({ ...p, blob: await blobToDataUrl(p.blob) })),
      );
    } else {
      data[name] = rows;
    }
  }
  const json = JSON.stringify({ format: FORMAT, version: VERSION, exportedAt: new Date().toISOString(), data });
  return new Blob([json], { type: "application/json" });
}

export async function importBackup(file: File): Promise<{ [K in StoreName]?: number }> {
  const parsed = JSON.parse(await file.text());
  if (parsed?.format !== FORMAT || typeof parsed.data !== "object") {
    throw new Error("This file is not an Acer Collector backup.");
  }
  const out: { [K in StoreName]?: StoreMap[K][] } = {};
  for (const name of STORES) {
    const rows = Array.isArray(parsed.data[name]) ? parsed.data[name] : [];
    if (name === "photos") {
      out.photos = await Promise.all(
        (rows as SerializedPhoto[])
          .filter((p) => typeof p.blob === "string" && p.blob.startsWith("data:image/"))
          .map(async (p) => ({ ...p, blob: await dataUrlToBlob(p.blob) })),
      );
    } else {
      (out as Record<string, unknown[]>)[name] = rows;
    }
  }
  await replaceAll(out);
  return Object.fromEntries(STORES.map((s) => [s, out[s]?.length ?? 0]));
}
