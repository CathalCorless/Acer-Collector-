"use client";

import { useSyncExternalStore } from "react";

const EVENT = "acer-local-flag";

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** A string value kept in localStorage. Returns null on the server and before it's set. */
export function useLocalFlag(key: string): string | null {
  return useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key),
    () => "ssr",
  );
}

export function setLocalFlag(key: string, value: string) {
  localStorage.setItem(key, value);
  window.dispatchEvent(new Event(EVENT));
}
