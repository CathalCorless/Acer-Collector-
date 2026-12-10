"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Button, Card, Empty, Loading, PageHeader, inputClass } from "@/components/ui";
import { friendlyError, sb, useAuth, type Profile } from "@/lib/supabase";

interface Friendship {
  requester: string;
  addressee: string;
  status: "pending" | "accepted";
}

const nameOf = (p?: Profile) => (p ? p.display_name || p.username : "Someone");

export default function FriendsPage() {
  const auth = useAuth();

  if (auth.status === "loading") return <Loading />;
  if (auth.status === "off")
    return (
      <div className="max-w-2xl">
        <PageHeader title="Friends" />
        <Empty icon="👥" title="Friends are coming soon">Check back soon!</Empty>
      </div>
    );
  if (auth.status === "out" || !auth.profile)
    return (
      <div className="max-w-2xl">
        <PageHeader title="Friends" />
        <Empty icon="👥" title={auth.status === "out" ? "Sign in to add friends" : "Pick a username first"}>
          Add fellow collectors and compare your acers side by side.
          <div className="mt-4">
            <Link href="/account/" className="inline-flex rounded-lg bg-maple px-3.5 py-2 text-sm font-medium text-white hover:bg-maple-dark">
              {auth.status === "out" ? "Sign in or create an account" : "Choose a username"}
            </Link>
          </div>
        </Empty>
      </div>
    );
  return <Friends me={auth.profile} />;
}

function Friends({ me }: { me: Profile }) {
  const [links, setLinks] = useState<Friendship[] | null>(null);
  const [people, setPeople] = useState<Record<string, Profile>>({});
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const c = sb()!;
    const { data, error } = await c.from("friendships").select("requester, addressee, status");
    if (error) return setError(friendlyError(error.message));
    const rows = (data ?? []) as Friendship[];
    const ids = [...new Set(rows.map((r) => (r.requester === me.id ? r.addressee : r.requester)))];
    const map: Record<string, Profile> = {};
    if (ids.length) {
      const { data: ps } = await c.from("profiles").select("id, username, display_name").in("id", ids);
      for (const p of (ps ?? []) as Profile[]) map[p.id] = p;
    }
    setPeople(map);
    setLinks(rows);
  }, [me.id]);

  useEffect(() => {
    load(); // eslint-disable-line react-hooks/set-state-in-effect -- loads from the network
  }, [load]);

  async function act(promise: PromiseLike<{ error: { message: string } | null }>) {
    const { error } = await promise;
    if (error) setError(friendlyError(error.message));
    await load();
  }

  const other = (f: Friendship) => (f.requester === me.id ? f.addressee : f.requester);
  const friends = (links ?? []).filter((f) => f.status === "accepted");
  const incoming = (links ?? []).filter((f) => f.status === "pending" && f.addressee === me.id);
  const outgoing = (links ?? []).filter((f) => f.status === "pending" && f.requester === me.id);
  const c = sb()!;
  const removeLink = (f: Friendship) => c.from("friendships").delete().eq("requester", f.requester).eq("addressee", f.addressee);

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader title="Friends" subtitle={<>You&rsquo;re <b>@{me.username}</b>. Tell friends to search for that.</>} />
      {error && <p className="text-sm text-red-700" role="alert">{error}</p>}

      <AddFriend me={me} links={links ?? []} onChange={load} onError={setError} />

      {incoming.length > 0 && (
        <Card>
          <h2 className="mb-2 font-serif text-xl">Friend requests</h2>
          <ul className="divide-y divide-line">
            {incoming.map((f) => (
              <li key={f.requester} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <Person p={people[f.requester]} />
                <span className="flex gap-2">
                  <Button onClick={() => act(c.from("friendships").update({ status: "accepted" }).eq("requester", f.requester).eq("addressee", me.id))}>
                    Accept
                  </Button>
                  <Button variant="secondary" onClick={() => act(removeLink(f))}>Decline</Button>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card>
        <h2 className="mb-2 font-serif text-xl">Your friends</h2>
        {links === null ? (
          <Loading />
        ) : friends.length === 0 ? (
          <p className="text-sm text-muted">No friends yet. Search for a username above to send a request.</p>
        ) : (
          <ul className="divide-y divide-line">
            {friends.map((f) => {
              const id = other(f);
              return (
                <li key={id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <Person p={people[id]} />
                  <span className="flex gap-2">
                    <Link href={`/friends/compare/?u=${id}`} className="rounded-lg bg-maple px-3.5 py-2 text-sm font-medium text-white hover:bg-maple-dark">
                      Compare 🍁
                    </Link>
                    <Button
                      variant="ghost"
                      onClick={() => confirm(`Remove ${nameOf(people[id])} as a friend?`) && act(removeLink(f))}
                    >
                      Remove
                    </Button>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      {outgoing.length > 0 && (
        <Card>
          <h2 className="mb-2 font-serif text-xl">Waiting for a reply</h2>
          <ul className="divide-y divide-line">
            {outgoing.map((f) => (
              <li key={f.addressee} className="flex items-center justify-between gap-2 py-2">
                <Person p={people[f.addressee]} />
                <Button variant="ghost" onClick={() => act(removeLink(f))}>Cancel</Button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <p className="text-xs text-muted">
        <Link href="/account/" className="underline">Account &amp; sharing settings</Link>
      </p>
    </div>
  );
}

function Person({ p }: { p?: Profile }) {
  return (
    <span>
      <span className="font-medium">{nameOf(p)}</span>
      {p && <span className="ml-1 text-sm text-muted">@{p.username}</span>}
    </span>
  );
}

function AddFriend({
  me,
  links,
  onChange,
  onError,
}: {
  me: Profile;
  links: Friendship[];
  onChange: () => Promise<void>;
  onError: (s: string) => void;
}) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Profile[] | null>(null);

  async function search(e: FormEvent) {
    e.preventDefault();
    const term = q.trim().replace(/^@/, "").toLowerCase().replace(/[^a-z0-9_]/g, "");
    if (term.length < 2) return;
    const { data, error } = await sb()!
      .from("profiles")
      .select("id, username, display_name")
      .ilike("username", `${term}%`)
      .neq("id", me.id)
      .limit(10);
    if (error) return onError(friendlyError(error.message));
    setResults((data ?? []) as Profile[]);
  }

  function relation(id: string) {
    const f = links.find((l) => (l.requester === me.id && l.addressee === id) || (l.addressee === me.id && l.requester === id));
    if (!f) return "none";
    if (f.status === "accepted") return "friends";
    return f.requester === me.id ? "sent" : "received";
  }

  async function add(id: string) {
    const c = sb()!;
    const { error } =
      relation(id) === "received"
        ? await c.from("friendships").update({ status: "accepted" }).eq("requester", id).eq("addressee", me.id)
        : await c.from("friendships").insert({ requester: me.id, addressee: id });
    if (error) onError(friendlyError(error.message));
    await onChange();
  }

  return (
    <Card>
      <h2 className="mb-2 font-serif text-xl">Add a friend</h2>
      <form onSubmit={search} className="flex gap-2">
        <input
          className={inputClass}
          placeholder="Search by username"
          autoCapitalize="none"
          autoCorrect="off"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <Button type="submit">Search</Button>
      </form>
      {results && (
        <ul className="mt-3 divide-y divide-line">
          {results.length === 0 && <li className="py-2 text-sm text-muted">No one found with that username.</li>}
          {results.map((p) => {
            const r = relation(p.id);
            return (
              <li key={p.id} className="flex items-center justify-between gap-2 py-2">
                <Person p={p} />
                {r === "friends" ? (
                  <span className="text-sm text-moss">✓ Friends</span>
                ) : r === "sent" ? (
                  <span className="text-sm text-muted">Request sent</span>
                ) : (
                  <Button onClick={() => add(p.id)}>{r === "received" ? "Accept" : "Add friend"}</Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
