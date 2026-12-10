"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Badge, Button, Card, Empty, Loading, PageHeader } from "@/components/ui";
import { findCultivar } from "@/lib/cultivars";
import { newId, put } from "@/lib/db";
import { useStore } from "@/lib/hooks";
import { cultivarKey, friendlyError, sb, useAuth, type Profile } from "@/lib/supabase";

interface SharedTree {
  id: string;
  cultivar: string;
  species: string | null;
  nickname: string | null;
  planting: string | null;
  height_cm: number | null;
  acquired_on: string | null;
}

export function Compare() {
  const auth = useAuth();
  const friendId = useSearchParams().get("u");
  const { items: mine, loading } = useStore("trees");
  const { items: wishlist } = useStore("wishlist");
  const [friend, setFriend] = useState<Profile | null>(null);
  const [theirs, setTheirs] = useState<SharedTree[] | null>(null);
  const [error, setError] = useState("");

  const ready = auth.status === "in" && !!auth.profile;
  useEffect(() => {
    if (!ready || !friendId) return;
    const c = sb()!;
    Promise.all([
      c.from("profiles").select("id, username, display_name").eq("id", friendId).maybeSingle(),
      c.from("shared_trees").select("id, cultivar, species, nickname, planting, height_cm, acquired_on").eq("owner", friendId),
    ]).then(([p, t]) => {
      if (p.error || t.error) return setError(friendlyError((p.error ?? t.error)!.message));
      setFriend(p.data as Profile | null);
      setTheirs((t.data ?? []) as SharedTree[]);
    });
  }, [ready, friendId]);

  if (auth.status === "loading" || loading) return <Loading />;
  if (!ready)
    return (
      <Empty icon="👥" title="Sign in to compare">
        <Link href="/account/" className="text-maple underline">Go to Account</Link>
      </Empty>
    );
  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!theirs) return <Loading />;

  const name = friend ? friend.display_name || friend.username : "Your friend";
  const myKeys = new Map(mine.map((t) => [cultivarKey(t.cultivar), t.cultivar]));
  const theirKeys = new Map(theirs.map((t) => [cultivarKey(t.cultivar), t.cultivar]));
  const both = [...myKeys.keys()].filter((k) => theirKeys.has(k)).map((k) => myKeys.get(k)!);
  const onlyMe = [...myKeys.keys()].filter((k) => !theirKeys.has(k)).map((k) => myKeys.get(k)!);
  const onlyThem = [...theirKeys.keys()].filter((k) => !myKeys.has(k)).map((k) => theirKeys.get(k)!);
  const wished = new Set(wishlist.map((w) => cultivarKey(w.cultivar)));

  async function wish(cultivar: string) {
    const lib = findCultivar(cultivar);
    const theirTree = theirs!.find((t) => cultivarKey(t.cultivar) === cultivarKey(cultivar));
    await put("wishlist", {
      id: newId(),
      cultivar: lib?.name ?? cultivar,
      species: lib?.species ?? theirTree?.species ?? "Acer palmatum",
      priority: 2,
      notes: `Spotted in ${name}'s collection`,
      createdAt: new Date().toISOString(),
    });
  }

  const sorted = (a: string[]) => [...a].sort((x, y) => x.localeCompare(y));

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title={`You & ${name}`}
        subtitle={friend ? `@${friend.username}` : undefined}
        action={<Link href="/friends/" className="text-sm text-maple hover:underline">← Friends</Link>}
      />

      {theirs.length === 0 && !friend ? (
        <Empty icon="🔒" title="Can't see this collection">You can only compare with people who&rsquo;ve accepted your friend request.</Empty>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-3 text-center">
            <Stat n={mine.length} label="Your trees" />
            <Stat n={both.length} label="In common" />
            <Stat n={theirs.length} label={`${name}'s trees`} />
          </div>

          {theirs.length === 0 && (
            <Card>
              <p className="text-sm">{name} hasn&rsquo;t shared any trees yet.</p>
            </Card>
          )}

          {both.length > 0 && (
            <Card>
              <h2 className="mb-2 font-serif text-xl">🤝 You both grow</h2>
              <div className="flex flex-wrap gap-2">
                {sorted(both).map((c) => <Badge key={c} tone="green">{c}</Badge>)}
              </div>
            </Card>
          )}

          {onlyThem.length > 0 && (
            <Card>
              <h2 className="mb-1 font-serif text-xl">✨ Only {name} has</h2>
              <p className="mb-2 text-sm text-muted">Ideas for your next tree.</p>
              <ul className="divide-y divide-line">
                {sorted(onlyThem).map((c) => {
                  const lib = findCultivar(c);
                  return (
                    <li key={c} className="flex items-center justify-between gap-2 py-2">
                      <span>
                        <span className="font-medium">{c}</span>
                        {lib && <span className="block text-xs text-muted">{lib.group} · {lib.size} · autumn: {lib.autumn}</span>}
                      </span>
                      {wished.has(cultivarKey(c)) ? (
                        <span className="shrink-0 text-sm text-moss">♥ On wishlist</span>
                      ) : (
                        <Button variant="secondary" className="shrink-0" onClick={() => wish(c)}>♡ Wishlist</Button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </Card>
          )}

          {onlyMe.length > 0 && (
            <Card>
              <h2 className="mb-2 font-serif text-xl">🍁 Only you have</h2>
              <div className="flex flex-wrap gap-2">
                {sorted(onlyMe).map((c) => <Badge key={c}>{c}</Badge>)}
              </div>
            </Card>
          )}

          {theirs.length > 0 && (
            <Card>
              <h2 className="mb-2 font-serif text-xl">{name}&rsquo;s collection</h2>
              <ul className="divide-y divide-line text-sm">
                {[...theirs].sort((a, b) => a.cultivar.localeCompare(b.cultivar)).map((t) => (
                  <li key={t.id} className="py-2">
                    <span className="font-medium">{t.cultivar}</span>
                    {t.nickname && <span className="text-muted"> · {t.nickname}</span>}
                    <span className="block text-xs text-muted">
                      {[t.species, t.planting, t.height_cm ? `${t.height_cm} cm` : null, t.acquired_on ? `since ${t.acquired_on.slice(0, 4)}` : null]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <Card className="px-2">
      <div className="font-serif text-3xl text-maple">{n}</div>
      <div className="text-xs text-muted">{label}</div>
    </Card>
  );
}
