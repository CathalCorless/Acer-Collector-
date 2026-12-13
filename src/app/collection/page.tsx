"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PhotoImg } from "@/components/PhotoImg";
import { ShareDialog } from "@/components/ShareDialog";
import { TreeForm } from "@/components/TreeForm";
import { collectionValue } from "@/components/ValueCard";
import { Badge, Button, Card, Empty, inputClass, Loading, PageHeader } from "@/components/ui";
import { useStore } from "@/lib/hooks";
import type { Planting } from "@/lib/types";
import { range, useCurrency } from "@/lib/value";

type Sort = "name" | "newest" | "acquired";

export default function CollectionPage() {
  const { items: trees, loading } = useStore("trees");
  const { items: photos } = useStore("photos");
  const [adding, setAdding] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [q, setQ] = useState("");
  const [planting, setPlanting] = useState<Planting | "">("");
  const [sort, setSort] = useState<Sort>("name");

  const photoById = useMemo(() => new Map(photos.map((p) => [p.id, p])), [photos]);
  const firstPhoto = useMemo(() => {
    const m = new Map<string, (typeof photos)[number]>();
    for (const p of photos) if (!m.has(p.treeId)) m.set(p.treeId, p);
    return m;
  }, [photos]);
  const photoCount = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of photos) m.set(p.treeId, (m.get(p.treeId) ?? 0) + 1);
    return m;
  }, [photos]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = trees.filter(
      (t) =>
        (!planting || t.planting === planting) &&
        (!needle ||
          [t.cultivar, t.species, t.nickname, t.location, t.source].some((f) => f?.toLowerCase().includes(needle))),
    );
    return list.sort((a, b) =>
      sort === "name"
        ? a.cultivar.localeCompare(b.cultivar)
        : sort === "newest"
          ? b.createdAt.localeCompare(a.createdAt)
          : (b.acquiredOn ?? "").localeCompare(a.acquiredOn ?? ""),
    );
  }, [trees, q, planting, sort]);

  const totalSpent = trees.reduce((sum, t) => sum + (t.price ?? 0), 0);
  const worth = collectionValue(trees);
  const currency = useCurrency();

  if (loading) return <Loading />;

  return (
    <div>
      <PageHeader
        title="My collection"
        subtitle={
          <>
            {`${trees.length} tree${trees.length === 1 ? "" : "s"}${totalSpent ? ` · ${totalSpent.toLocaleString(undefined, { maximumFractionDigits: 2 })} spent` : ""}`}
            {worth.counted > 0 && (
              <>
                {" · "}
                <Link href="/value/" className="text-maple hover:underline">worth ~{range(worth.retail, currency)}</Link>
              </>
            )}
          </>
        }
        action={
          !adding && (
            <span className="flex gap-2">
              {trees.length > 0 && <Button variant="secondary" onClick={() => setSharing(true)}>📤 Share</Button>}
              <Button onClick={() => setAdding(true)}>+ Add tree</Button>
            </span>
          )
        }
      />

      {sharing && <ShareDialog kind="collection" trees={trees} photos={photos} onClose={() => setSharing(false)} />}

      {adding && (
        <Card className="mb-6">
          <h2 className="mb-4 font-serif text-xl">Add a tree</h2>
          <TreeForm onSaved={() => setAdding(false)} onCancel={() => setAdding(false)} submitLabel="Add to collection" />
        </Card>
      )}

      {trees.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-2">
          <input className={`${inputClass} max-w-xs`} placeholder="Search cultivar, location, nursery…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className={`${inputClass} w-auto`} value={planting} onChange={(e) => setPlanting(e.target.value as Planting | "")}>
            <option value="">All plantings</option>
            <option>Container</option>
            <option>In ground</option>
            <option>Bonsai</option>
          </select>
          <select className={`${inputClass} w-auto`} value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="name">Sort: A–Z</option>
            <option value="newest">Sort: recently added</option>
            <option value="acquired">Sort: date acquired</option>
          </select>
        </div>
      )}

      {trees.length === 0 && !adding ? (
        <Empty title="No trees yet">Click &ldquo;Add tree&rdquo; to log your first maple.</Empty>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((t) => (
            <Link key={t.id} href={`/tree/?id=${t.id}`} className="group flex overflow-hidden rounded-xl border border-line bg-card transition hover:border-maple/40">
              <PhotoImg blob={(t.coverPhotoId ? photoById.get(t.coverPhotoId) : undefined)?.blob ?? firstPhoto.get(t.id)?.blob} alt={t.cultivar} className="h-28 w-28 shrink-0" />
              <div className="min-w-0 flex-1 p-3">
                <p className="truncate font-medium group-hover:text-maple">
                  &lsquo;{t.cultivar}&rsquo;{t.nickname && <span className="text-muted"> · {t.nickname}</span>}
                </p>
                <p className="truncate text-xs italic text-muted">{t.species}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  <Badge>{t.planting}</Badge>
                  {t.location && <Badge>{t.location}</Badge>}
                  {photoCount.get(t.id) ? <Badge tone="green">📷 {photoCount.get(t.id)}</Badge> : null}
                </div>
              </div>
            </Link>
          ))}
          {shown.length === 0 && trees.length > 0 && <p className="text-sm text-muted">No trees match those filters.</p>}
        </div>
      )}
    </div>
  );
}
