"use client";

import type { StoreMap, StoreName } from "./types";

const DB_NAME = "acer-collector";
const DB_VERSION = 1;
export const STORES: StoreName[] = ["trees", "photos", "care", "reminders", "wishlist"];
const CHANGE_EVENT = "acer-db-change";

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const name of STORES) {
        if (!db.objectStoreNames.contains(name)) {
          const store = db.createObjectStore(name, { keyPath: "id" });
          if (name === "photos" || name === "care" || name === "reminders") {
            store.createIndex("treeId", "treeId", { unique: false });
          }
        }
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function wrap<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

function notify(store: StoreName) {
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: store }));
}

export function onChange(cb: (store: StoreName) => void): () => void {
  const handler = (e: Event) => cb((e as CustomEvent<StoreName>).detail);
  window.addEventListener(CHANGE_EVENT, handler);
  return () => window.removeEventListener(CHANGE_EVENT, handler);
}

export async function getAll<K extends StoreName>(store: K): Promise<StoreMap[K][]> {
  const db = await openDb();
  return wrap(db.transaction(store).objectStore(store).getAll());
}

export async function get<K extends StoreName>(store: K, id: string): Promise<StoreMap[K] | undefined> {
  const db = await openDb();
  return wrap(db.transaction(store).objectStore(store).get(id));
}

export async function put<K extends StoreName>(store: K, value: StoreMap[K]): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(store, "readwrite");
  tx.objectStore(store).put(value);
  await txDone(tx);
  notify(store);
}

export async function remove(store: StoreName, id: string): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(store, "readwrite");
  tx.objectStore(store).delete(id);
  await txDone(tx);
  notify(store);
}

/** Delete a tree together with its photos, care history and reminders. */
export async function removeTree(id: string): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(["trees", "photos", "care", "reminders"], "readwrite");
  tx.objectStore("trees").delete(id);
  for (const name of ["photos", "care", "reminders"] as const) {
    const index = tx.objectStore(name).index("treeId");
    const keys = await wrap(index.getAllKeys(id));
    for (const k of keys) tx.objectStore(name).delete(k);
  }
  await txDone(tx);
  for (const s of ["trees", "photos", "care", "reminders"] as const) notify(s);
}

/** Replace the entire database contents (used by backup import). */
export async function replaceAll(data: { [K in StoreName]?: StoreMap[K][] }): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(STORES, "readwrite");
  for (const name of STORES) {
    const store = tx.objectStore(name);
    store.clear();
    for (const item of data[name] ?? []) store.put(item);
  }
  await txDone(tx);
  for (const s of STORES) notify(s);
}

export function newId(): string {
  return crypto.randomUUID();
}
