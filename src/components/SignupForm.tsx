"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { SIGNUP } from "@/lib/config";
import { setLocalFlag, useLocalFlag } from "@/lib/localFlag";
import { Button, Card, inputClass } from "./ui";

const SIGNED_UP = "acer-signed-up";
const DISMISSED = "acer-signup-dismissed";

/**
 * Opt-in email list sign-up. Hidden until SIGNUP.url is configured.
 * `dismissible` adds a "Not now" button (used on the dashboard).
 */
export function SignupForm({ dismissible = false }: { dismissible?: boolean }) {
  const signedUp = useLocalFlag(SIGNED_UP);
  const dismissed = useLocalFlag(DISMISSED);
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");
  const [justSignedUp, setJustSignedUp] = useState(false);

  if (!SIGNUP.url) return null;
  if (signedUp === "ssr") return null; // server render / before hydration
  // On the dashboard, only keep showing the card for the visit where they signed up.
  if (dismissible && (dismissed || signedUp) && !justSignedUp) return null;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setState("sending");
    try {
      const body = new URLSearchParams({ [SIGNUP.field]: email.trim() });
      // Email services don't allow reading the reply from another site,
      // so this is fire-and-forget: a network failure still throws.
      await fetch(SIGNUP.url, { method: "POST", mode: "no-cors", body });
      setJustSignedUp(true);
      setLocalFlag(SIGNED_UP, new Date().toISOString());
      setState("idle");
    } catch {
      setState("error");
    }
  }

  if (signedUp) {
    return (
      <Card className="bg-moss/5">
        <p className="font-medium">🍁 You&rsquo;re on the list. Thank you!</p>
        <p className="mt-1 text-sm text-muted">
          If you don&rsquo;t see a confirmation email, check your spam folder.
        </p>
      </Card>
    );
  }

  return (
    <Card className="bg-maple/5">
      <h2 className="font-serif text-xl">Stay in the loop</h2>
      <p className="mt-1 text-sm text-muted">
        Get occasional news about new features, and early access when sync across devices and cloud photo backup
        arrive.
      </p>
      <form onSubmit={submit} className="mt-3 space-y-3">
        <input
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className={`${inputClass} sm:max-w-sm`}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <label className="flex items-start gap-2 text-xs text-muted">
          <input
            type="checkbox"
            required
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 accent-maple"
          />
          <span>
            I agree to receive emails about Acer Collector. You can unsubscribe at any time. See the{" "}
            <Link href="/privacy/" className="text-maple hover:underline">privacy notice</Link>.
          </span>
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button type="submit" disabled={state === "sending" || !consent}>
            {state === "sending" ? "Signing up…" : "Sign me up"}
          </Button>
          {dismissible && (
            <Button type="button" variant="ghost" onClick={() => setLocalFlag(DISMISSED, "1")}>
              Not now
            </Button>
          )}
        </div>
        {state === "error" && (
          <p className="text-sm text-red-700">Couldn&rsquo;t reach the sign-up service. Check your connection and try again.</p>
        )}
      </form>
    </Card>
  );
}
