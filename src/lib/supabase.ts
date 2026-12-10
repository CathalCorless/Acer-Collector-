"use client";

import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";
import { useSyncExternalStore } from "react";
import { SUPABASE } from "@/lib/config";

export const accountsEnabled = Boolean(SUPABASE.url && SUPABASE.anonKey);

let client: SupabaseClient | null = null;

/** The Supabase client, or null while accounts aren't set up. Browser only. */
export function sb(): SupabaseClient | null {
  if (!accountsEnabled || typeof window === "undefined") return null;
  client ??= createClient(SUPABASE.url, SUPABASE.anonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
  return client;
}

export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
}

export interface AuthState {
  status: "off" | "loading" | "out" | "in";
  session: Session | null;
  profile: Profile | null; // null while signed in = needs a username
  recovery: boolean; // arrived from a "reset password" email
}

const OFF: AuthState = { status: "off", session: null, profile: null, recovery: false };
let state: AuthState = accountsEnabled ? { ...OFF, status: "loading" } : OFF;
const listeners = new Set<() => void>();
let started = false;

function set(next: Partial<AuthState>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

async function loadProfile(session: Session | null) {
  if (!session) return set({ status: "out", session: null, profile: null });
  const { data } = await sb()!.from("profiles").select("id, username, display_name").eq("id", session.user.id).maybeSingle();
  set({ status: "in", session, profile: (data as Profile | null) ?? null });
}

function start() {
  const c = sb();
  if (started || !c) return;
  started = true;
  c.auth.getSession().then(({ data }) => loadProfile(data.session));
  c.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY") set({ recovery: true });
    if (event === "SIGNED_OUT") return set({ status: "out", session: null, profile: null, recovery: false });
    if (event === "SIGNED_IN" || event === "USER_UPDATED" || event === "PASSWORD_RECOVERY") {
      // Defer: Supabase asks that callbacks don't await other Supabase calls directly.
      setTimeout(() => loadProfile(session), 0);
    } else if (session) {
      set({ session });
    }
  });
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  start();
  return () => listeners.delete(cb);
}

const SERVER: AuthState = { ...OFF, status: accountsEnabled ? "loading" : "off" };

export function useAuth(): AuthState {
  return useSyncExternalStore(subscribe, () => state, () => SERVER);
}

export async function refreshProfile() {
  await loadProfile(state.session);
}

export function finishRecovery() {
  set({ recovery: false });
}

export function friendlyError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "That email and password don't match. Check them, or reset your password.";
  if (m.includes("already registered")) return "There's already an account with that email. Try signing in instead.";
  if (m.includes("password should be")) return "Please use a password of at least 8 characters.";
  if (m.includes("rate limit")) return "Too many attempts. Please wait a few minutes and try again.";
  if (m.includes("email not confirmed")) return "Please confirm your email first: tap the link in the email we sent you.";
  if (m.includes("duplicate key") && m.includes("username")) return "That username is taken. Try another.";
  if (m.includes("failed to fetch") || m.includes("network")) return "Couldn't connect. Check your internet and try again.";
  return message;
}

/** Same cultivar written slightly differently ('Bloodgood' vs bloodgood) should still match. */
export function cultivarKey(name: string) {
  return name.toLowerCase().replace(/[‘’'"“”]/g, "").replace(/\s+/g, " ").trim();
}
