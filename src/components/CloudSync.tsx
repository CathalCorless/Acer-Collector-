"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/hooks";
import { setLocalFlag, useLocalFlag } from "@/lib/localFlag";
import { sb, useAuth } from "@/lib/supabase";
import type { Tree } from "@/lib/types";

export const SHARE_KEY = "acer-share-collection"; // "0" = don't share from this device
export const SYNC_KEY = "acer-last-sync";

function rowsFor(trees: Tree[]) {
  return trees
    .map((t) => ({
      id: t.id,
      cultivar: t.cultivar.slice(0, 80),
      species: t.species?.slice(0, 80) || null,
      nickname: t.nickname?.slice(0, 60) || null,
      planting: t.planting,
      height_cm: typeof t.heightCm === "number" && t.heightCm >= 0 ? Math.min(Math.round(t.heightCm), 5000) : null,
      acquired_on: t.acquiredOn?.slice(0, 10) || null,
    }))
    .sort((a, b) => a.id.localeCompare(b.id));
}

/** Pushes the basic details of this device's trees to the signed-in profile, so friends can compare. */
export async function syncNow(userId: string, trees: Tree[], force = false) {
  const c = sb();
  if (!c) return;
  const rows = rowsFor(trees);
  const fingerprint = `${userId}:${JSON.stringify(rows)}`;
  const last = localStorage.getItem(SYNC_KEY + ":fp");
  if (!force && last === fingerprint) return;
  // A new device with no trees yet mustn't wipe the list shared from another device.
  if (!rows.length && !last?.startsWith(userId + ":")) return;

  if (rows.length) {
    const { error } = await c.from("shared_trees").upsert(rows.map((r) => ({ ...r, owner: userId, updated_at: new Date().toISOString() })));
    if (error) throw error;
  }
  let del = c.from("shared_trees").delete().eq("owner", userId);
  if (rows.length) del = del.not("id", "in", `(${rows.map((r) => `"${r.id.replace(/"/g, "")}"`).join(",")})`);
  const { error } = await del;
  if (error) throw error;

  localStorage.setItem(SYNC_KEY + ":fp", fingerprint);
  setLocalFlag(SYNC_KEY, new Date().toISOString());
}

export async function unshareAll(userId: string) {
  const c = sb();
  if (!c) return;
  const { error } = await c.from("shared_trees").delete().eq("owner", userId);
  if (error) throw error;
  localStorage.removeItem(SYNC_KEY + ":fp");
}

export function CloudSync() {
  const auth = useAuth();
  const { items: trees, loading } = useStore("trees");
  const share = useLocalFlag(SHARE_KEY) !== "0";
  const userId = auth.status === "in" && auth.profile ? auth.session?.user.id : undefined;

  useEffect(() => {
    if (!userId || loading || !share) return;
    const t = setTimeout(() => {
      syncNow(userId, trees).catch(() => {
        /* offline or not allowed: try again on the next change */
      });
    }, 1500);
    return () => clearTimeout(t);
  }, [userId, trees, loading, share]);

  return null;
}
