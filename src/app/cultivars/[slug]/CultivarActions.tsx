"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { newId, put } from "@/lib/db";
import { useStore } from "@/lib/hooks";

/** "I grow this" / wishlist buttons, aware of what's already in this browser. */
export function CultivarActions({ name, species }: { name: string; species: string }) {
  const router = useRouter();
  const { items: trees, loading } = useStore("trees");
  const { items: wishlist } = useStore("wishlist");
  const key = name.toLowerCase();
  const mine = trees.find((t) => t.cultivar.toLowerCase() === key);
  const wanted = wishlist.some((w) => w.cultivar.toLowerCase() === key);

  if (loading) return <div className="h-10" />;

  async function addTree() {
    const id = newId();
    const now = new Date().toISOString();
    await put("trees", { id, cultivar: name, species, planting: "Container", createdAt: now, updatedAt: now });
    router.push(`/tree/?id=${id}`);
  }

  return (
    <div className="flex flex-wrap gap-2">
      {mine ? (
        <Button variant="secondary" onClick={() => router.push(`/tree/?id=${mine.id}`)}>🍁 See your &lsquo;{name}&rsquo;</Button>
      ) : (
        <Button onClick={addTree}>+ I grow this</Button>
      )}
      {wanted ? (
        <span className="inline-flex items-center px-2 text-sm text-moss">♥ On your wishlist</span>
      ) : (
        !mine && (
          <Button
            variant="secondary"
            onClick={() => put("wishlist", { id: newId(), cultivar: name, species, priority: 2, createdAt: new Date().toISOString() })}
          >
            ♡ Add to wishlist
          </Button>
        )
      )}
    </div>
  );
}
