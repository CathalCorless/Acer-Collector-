"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { SHARE_KEY, SYNC_KEY, syncNow, unshareAll } from "@/components/CloudSync";
import { Button, Card, Field, Loading, PageHeader, inputClass } from "@/components/ui";
import { formatDate } from "@/lib/dates";
import { useStore } from "@/lib/hooks";
import { setLocalFlag, useLocalFlag } from "@/lib/localFlag";
import { finishRecovery, friendlyError, refreshProfile, sb, useAuth } from "@/lib/supabase";

export default function AccountPage() {
  const auth = useAuth();

  return (
    <div className="max-w-md space-y-6">
      <PageHeader title="Account" subtitle="Sign in to add friends and compare collections." />
      {auth.status === "off" && (
        <Card>
          <p className="text-sm">Accounts aren&rsquo;t switched on yet. Check back soon!</p>
        </Card>
      )}
      {auth.status === "loading" && <Loading />}
      {auth.recovery && auth.status === "in" && <NewPassword />}
      {!auth.recovery && auth.status === "out" && <SignIn />}
      {!auth.recovery && auth.status === "in" && !auth.profile && <ChooseUsername />}
      {!auth.recovery && auth.status === "in" && auth.profile && <Signed />}
    </div>
  );
}

function SignIn() {
  const [mode, setMode] = useState<"in" | "up" | "forgot">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok?: boolean } | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const c = sb();
    if (!c) return;
    setBusy(true);
    setMsg(null);
    const redirect = `${window.location.origin}/account/`;
    try {
      if (mode === "in") {
        const { error } = await c.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else if (mode === "up") {
        if (password.length < 8) throw new Error("Password should be at least 8 characters.");
        const { data, error } = await c.auth.signUp({ email, password, options: { emailRedirectTo: redirect } });
        if (error) throw error;
        if (!data.session) setMsg({ ok: true, text: "Nearly there! We've emailed you a link. Tap it to confirm your account, then sign in here." });
      } else {
        const { error } = await c.auth.resetPasswordForEmail(email, { redirectTo: redirect });
        if (error) throw error;
        setMsg({ ok: true, text: "If there's an account for that email, we've sent a link to reset your password." });
      }
    } catch (err) {
      setMsg({ text: friendlyError(err instanceof Error ? err.message : String(err)) });
    } finally {
      setBusy(false);
    }
  }

  const tab = (m: typeof mode, label: string) => (
    <button
      type="button"
      onClick={() => { setMode(m); setMsg(null); }}
      className={`flex-1 rounded-md px-3 py-1.5 text-sm ${mode === m ? "bg-card font-medium shadow-sm" : "text-muted"}`}
    >
      {label}
    </button>
  );

  return (
    <Card>
      {mode !== "forgot" && (
        <div className="mb-4 flex gap-1 rounded-lg bg-paper p-1">
          {tab("in", "Sign in")}
          {tab("up", "Create account")}
        </div>
      )}
      {mode === "forgot" && <h2 className="mb-3 font-serif text-xl">Reset your password</h2>}
      <form onSubmit={submit} className="space-y-3">
        <Field label="Email">
          <input className={inputClass} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        {mode !== "forgot" && (
          <Field label="Password" hint={mode === "up" ? "At least 8 characters." : undefined}>
            <input
              className={inputClass}
              type="password"
              autoComplete={mode === "up" ? "new-password" : "current-password"}
              required
              minLength={mode === "up" ? 8 : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
        )}
        <Button type="submit" disabled={busy} className="w-full">
          {busy ? "Please wait…" : mode === "in" ? "Sign in" : mode === "up" ? "Create account" : "Send reset link"}
        </Button>
      </form>
      {msg && <p className={`mt-3 text-sm ${msg.ok ? "text-moss" : "text-red-700"}`} role="status">{msg.text}</p>}
      <div className="mt-4 text-center text-sm">
        {mode === "in" && <button className="text-maple hover:underline" onClick={() => { setMode("forgot"); setMsg(null); }}>Forgot your password?</button>}
        {mode === "forgot" && <button className="text-maple hover:underline" onClick={() => { setMode("in"); setMsg(null); }}>Back to sign in</button>}
      </div>
      <p className="mt-4 text-xs text-muted">
        Your trees stay on this device. Signing in only shares your tree list (names, sizes, how they&rsquo;re grown) with friends you accept. See the <Link href="/privacy/" className="underline">privacy notice</Link>.
      </p>
    </Card>
  );
}

function NewPassword() {
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    const { error } = await sb()!.auth.updateUser({ password });
    if (error) return setMsg(friendlyError(error.message));
    finishRecovery();
  }
  return (
    <Card>
      <h2 className="mb-3 font-serif text-xl">Choose a new password</h2>
      <form onSubmit={submit} className="space-y-3">
        <input className={inputClass} type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} />
        <Button type="submit" className="w-full">Save password</Button>
      </form>
      {msg && <p className="mt-3 text-sm text-red-700">{msg}</p>}
    </Card>
  );
}

function ChooseUsername() {
  const auth = useAuth();
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const clean = username.toLowerCase().replace(/[^a-z0-9_]/g, "");

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!/^[a-z0-9_]{3,20}$/.test(clean)) return setMsg("Use 3–20 letters, numbers or underscores.");
    setBusy(true);
    const { error } = await sb()!.from("profiles").insert({ id: auth.session!.user.id, username: clean, display_name: name.trim().slice(0, 40) || null });
    setBusy(false);
    if (error) return setMsg(friendlyError(error.message));
    await refreshProfile();
  }

  return (
    <Card>
      <h2 className="font-serif text-xl">Pick a username</h2>
      <p className="mt-1 mb-3 text-sm text-muted">Friends search for this to add you. Don&rsquo;t use your email.</p>
      <form onSubmit={submit} className="space-y-3">
        <Field label="Username" hint="3–20 letters, numbers or _">
          <input className={inputClass} autoCapitalize="none" autoCorrect="off" required value={clean} onChange={(e) => setUsername(e.target.value)} placeholder="e.g. maple_mad" />
        </Field>
        <Field label="Display name (optional)">
          <input className={inputClass} value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="e.g. Cathal" />
        </Field>
        <Button type="submit" disabled={busy} className="w-full">Save</Button>
      </form>
      {msg && <p className="mt-3 text-sm text-red-700">{msg}</p>}
    </Card>
  );
}

function Signed() {
  const auth = useAuth();
  const profile = auth.profile!;
  const userId = auth.session!.user.id;
  const { items: trees } = useStore("trees");
  const share = useLocalFlag(SHARE_KEY) !== "0";
  const lastSync = useLocalFlag(SYNC_KEY);
  const [msg, setMsg] = useState("");

  async function toggleShare(on: boolean) {
    setLocalFlag(SHARE_KEY, on ? "1" : "0");
    try {
      if (on) await syncNow(userId, trees, true);
      else await unshareAll(userId);
      setMsg(on ? "Your tree list is shared with your friends." : "Your tree list is no longer shared.");
    } catch (e) {
      setMsg(friendlyError(e instanceof Error ? e.message : String(e)));
    }
  }

  async function deleteAccount() {
    if (!confirm("Delete your account? Your friends and shared tree list are removed online. The trees on this device stay.")) return;
    const { error } = await sb()!.rpc("delete_my_account");
    if (error) return setMsg(friendlyError(error.message));
    localStorage.removeItem(SYNC_KEY + ":fp");
    await sb()!.auth.signOut();
  }

  return (
    <>
      <Card>
        <p className="text-sm text-muted">Signed in as</p>
        <p className="font-serif text-2xl">{profile.display_name || profile.username}</p>
        <p className="text-sm text-muted">@{profile.username} · {auth.session?.user.email}</p>
        <Link href="/friends/" className="mt-4 inline-flex rounded-lg bg-maple px-3.5 py-2 text-sm font-medium text-white hover:bg-maple-dark">
          👥 Friends &amp; compare
        </Link>
      </Card>

      <Card>
        <h2 className="font-serif text-xl">Sharing</h2>
        <label className="mt-2 flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-1 accent-maple" checked={share} onChange={(e) => toggleShare(e.target.checked)} />
          <span>
            Share my tree list from this device with my friends
            <span className="block text-xs text-muted">
              Only names, species, how they&rsquo;re grown, height and year. Never prices, notes, locations or photos.
            </span>
          </span>
        </label>
        {share && (
          <p className="mt-2 text-xs text-muted">
            {trees.length} {trees.length === 1 ? "tree" : "trees"} on this device.
            {lastSync && lastSync !== "ssr" ? ` Last shared ${formatDate(lastSync.slice(0, 10))}.` : ""} If you use the app on more
            than one device, share from the one with your full collection.
          </p>
        )}
        {msg && <p className="mt-2 text-sm text-muted">{msg}</p>}
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => sb()!.auth.signOut()}>Sign out</Button>
        <Button variant="danger" onClick={deleteAccount}>Delete account</Button>
      </div>
    </>
  );
}
