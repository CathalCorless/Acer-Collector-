"use client";

import { useEffect, useState } from "react";
import { get, getAll, onChange } from "./db";
import type { StoreMap, StoreName } from "./types";

/** Live list of every record in a store; re-reads when the store changes. */
export function useStore<K extends StoreName>(store: K) {
  const [items, setItems] = useState<StoreMap[K][]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    const load = () =>
      getAll(store).then((rows) => {
        if (alive) {
          setItems(rows);
          setLoading(false);
        }
      });
    load();
    const off = onChange((s) => s === store && load());
    return () => {
      alive = false;
      off();
    };
  }, [store]);

  return { items, loading };
}

/** Live single record. */
export function useRecord<K extends StoreName>(store: K, id: string | null) {
  const [item, setItem] = useState<StoreMap[K] | undefined>();
  const [loading, setLoading] = useState(id != null);

  useEffect(() => {
    if (!id) return;
    let alive = true;
    const load = () =>
      get(store, id).then((row) => {
        if (alive) {
          setItem(row);
          setLoading(false);
        }
      });
    load();
    const off = onChange((s) => s === store && load());
    return () => {
      alive = false;
      off();
    };
  }, [store, id]);

  return { item, loading };
}

export type Hemisphere = "north" | "south";
const HEMI_KEY = "acer-hemisphere";
const HEMI_EVENT = "acer-hemisphere-change";

export function getHemisphere(): Hemisphere {
  if (typeof window === "undefined") return "north";
  return localStorage.getItem(HEMI_KEY) === "south" ? "south" : "north";
}

export function setHemisphere(h: Hemisphere) {
  localStorage.setItem(HEMI_KEY, h);
  window.dispatchEvent(new Event(HEMI_EVENT));
}

export function useHemisphere(): Hemisphere {
  const [h, setH] = useState<Hemisphere>("north");
  useEffect(() => {
    const sync = () => setH(getHemisphere());
    sync();
    window.addEventListener(HEMI_EVENT, sync);
    return () => window.removeEventListener(HEMI_EVENT, sync);
  }, []);
  return h;
}
