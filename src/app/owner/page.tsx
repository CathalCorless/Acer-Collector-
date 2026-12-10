"use client";

import { useEffect, useState } from "react";
import { Button, Card, PageHeader, inputClass } from "@/components/ui";
import { setLocalFlag, useLocalFlag } from "@/lib/localFlag";
import {
  DEFAULT_ANALYTICS,
  KIT_SUBSCRIBERS,
  LINK_KEY,
  OWNER_KEY,
  SKIP_KEY,
  isVercelLink,
  setOwner,
} from "@/lib/owner";

const bigLink =
  "flex items-center gap-3 rounded-xl border border-line bg-card p-4 shadow-sm transition hover:border-maple/40 hover:bg-paper";

export default function OwnerPage() {
  const owner = useLocalFlag(OWNER_KEY);
  const skip = useLocalFlag(SKIP_KEY) === "1";
  const saved = useLocalFlag(LINK_KEY);
  const [draft, setDraft] = useState("");
  const [msg, setMsg] = useState("");

  // Opening this page for the first time turns owner mode on for this browser.
  useEffect(() => {
    if (localStorage.getItem(OWNER_KEY) === null) setOwner(true);
  }, []);

  if (owner === "ssr") return null;

  const analyticsUrl = saved && isVercelLink(saved) ? saved : DEFAULT_ANALYTICS;
  const isOn = owner === "1";

  function saveLink() {
    if (!isVercelLink(draft)) {
      setMsg("That doesn't look like a vercel.com link. Copy it from the address bar on your Analytics page.");
      return;
    }
    setLocalFlag(LINK_KEY, draft.trim());
    setDraft("");
    setMsg("Saved. The Visitors button now opens your Analytics page directly.");
  }

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader title="Owner dashboard" subtitle="Only visible on devices where you've opened this page." />

      {!isOn && (
        <Card className="border-amber-200 bg-amber-50">
          <p className="text-sm">Owner mode is off on this device.</p>
          <Button className="mt-3" onClick={() => setOwner(true)}>Turn owner mode on</Button>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <a href={analyticsUrl} target="_blank" rel="noopener noreferrer" className={bigLink}>
          <span className="text-3xl" aria-hidden>📊</span>
          <span>
            <span className="block font-medium">Visitors</span>
            <span className="block text-xs text-muted">
              {analyticsUrl === DEFAULT_ANALYTICS ? "Vercel → acer-collector → Analytics" : "Opens your Analytics page"}
            </span>
          </span>
        </a>
        <a href={KIT_SUBSCRIBERS} target="_blank" rel="noopener noreferrer" className={bigLink}>
          <span className="text-3xl" aria-hidden>✉️</span>
          <span>
            <span className="block font-medium">Email sign-ups</span>
            <span className="block text-xs text-muted">Your subscriber list in Kit</span>
          </span>
        </a>
      </div>

      <Card>
        <h2 className="font-serif text-xl">Make Visitors a one-tap button</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
          <li>Tap <b>📊 Visitors</b> above and log in to Vercel.</li>
          <li>Tap your <b>acer-collector</b> project, then <b>Analytics</b>.</li>
          <li>Tap the address bar, then <b>Copy</b>.</li>
          <li>Come back here, paste it below and tap <b>Save</b>.</li>
        </ol>
        <div className="mt-3 flex gap-2">
          <input
            className={inputClass}
            placeholder="https://vercel.com/…/acer-collector/analytics"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            inputMode="url"
          />
          <Button onClick={saveLink} disabled={!draft.trim()}>Save</Button>
        </div>
        {msg && <p className="mt-2 text-sm text-muted">{msg}</p>}
        {saved && isVercelLink(saved) && (
          <p className="mt-2 text-xs text-muted">
            Direct link saved.{" "}
            <button className="text-maple hover:underline" onClick={() => setLocalFlag(LINK_KEY, "")}>Remove</button>
          </p>
        )}
      </Card>

      <Card>
        <h2 className="font-serif text-xl">How to read the numbers</h2>
        <dl className="mt-2 space-y-2 text-sm">
          <div><dt className="font-medium">Visitors</dt><dd className="text-muted">Different people (devices) who opened the app.</dd></div>
          <div><dt className="font-medium">Page views</dt><dd className="text-muted">Every page opened. Lots of views per visitor means people are exploring.</dd></div>
          <div><dt className="font-medium">Bounce rate</dt><dd className="text-muted">People who left after one page. Lower is better.</dd></div>
          <div><dt className="font-medium">Referrers</dt><dd className="text-muted">Where visitors came from: Reddit, Facebook, Google. Shows which posts worked.</dd></div>
          <div><dt className="font-medium">Pages</dt><dd className="text-muted">Which parts of the app get used most. Each tree page counts as /tree/.</dd></div>
          <div><dt className="font-medium">Countries &amp; devices</dt><dd className="text-muted">Where people are and whether they use phones or computers.</dd></div>
        </dl>
        <p className="mt-3 text-xs text-muted">Tip: change the date range at the top (e.g. Last 7 days) to compare weeks.</p>
      </Card>

      <Card>
        <h2 className="font-serif text-xl">This device</h2>
        <label className="mt-2 flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            className="mt-1 accent-maple"
            checked={skip}
            onChange={(e) => setLocalFlag(SKIP_KEY, e.target.checked ? "1" : "0")}
          />
          <span>Don&rsquo;t count my own visits from this device, so the numbers show only other people.</span>
        </label>
        {isOn && (
          <Button variant="secondary" className="mt-4" onClick={() => setOwner(false)}>
            Turn owner mode off on this device
          </Button>
        )}
      </Card>
    </div>
  );
}
