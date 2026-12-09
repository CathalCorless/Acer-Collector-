"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { setLocalFlag, useLocalFlag } from "@/lib/localFlag";
import { Button, Card } from "./ui";

// ---------- Platform detection ----------

type Platform =
  | "installed" // already running from the home screen
  | "ios-safari"
  | "ios-other" // Chrome/Firefox/Edge on iPhone
  | "in-app" // Facebook, Instagram, WhatsApp… built-in browsers
  | "android"
  | "desktop"
  | "unknown"; // server render

function detect(): Platform {
  const ua = navigator.userAgent;
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone) return "installed";
  if (/FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Messenger|Line\/|Snapchat|LinkedInApp|Twitter|TikTok|musical_ly/i.test(ua)) return "in-app";
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (ios) return /CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(ua) ? "ios-other" : "ios-safari";
  if (/Android/i.test(ua)) return "android";
  return "desktop";
}

const noop = () => () => {};
function usePlatform(): Platform {
  return useSyncExternalStore(noop, detect, () => "unknown" as Platform);
}

// Chrome/Edge on Android fire `beforeinstallprompt`; keep it so we can show a one-tap Install button.
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
let deferred: InstallEvent | null = null;
const listeners = new Set<() => void>();
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as InstallEvent;
    listeners.forEach((l) => l());
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    listeners.forEach((l) => l());
  });
}
function useInstallEvent() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => deferred,
    () => null,
  );
}

// ---------- Little drawings of the buttons people need to find ----------

function ShareIcon() {
  return (
    <svg viewBox="0 0 24 24" className="inline h-6 w-6 align-[-6px] text-sky-600" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-label="Share button">
      <path d="M12 3v12" />
      <path d="M8 7l4-4 4 4" />
      <path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1" />
    </svg>
  );
}

function AddBoxIcon() {
  return (
    <svg viewBox="0 0 24 24" className="inline h-6 w-6 align-[-6px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-label="Add to Home Screen icon">
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  );
}

function DotsIcon({ vertical = false }: { vertical?: boolean }) {
  return (
    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-black/5 align-middle text-base font-bold leading-none" aria-label="More menu">
      {vertical ? "⋮" : "⋯"}
    </span>
  );
}

/** A mock phone strip showing where to tap. */
function Mock({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto mt-3 w-full max-w-xs rounded-2xl border border-line bg-white p-3 text-center text-sm shadow-inner">
      {children}
    </div>
  );
}

// ---------- The steps for each platform ----------

interface Step {
  title: string;
  body: ReactNode;
  picture?: ReactNode;
}

function stepsFor(p: Platform): Step[] {
  const finish: Step = {
    title: "Open it from your home screen",
    body: (
      <>
        Look for the <strong>Acer Collector</strong> 🍁 icon on your home screen. It opens full-screen, just like an app.
        Always open it from the icon so your collection is always there.
      </>
    ),
    picture: (
      <Mock>
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f6ead8] text-4xl shadow">🍁</div>
        <p className="mt-1 text-xs">Acer Collector</p>
      </Mock>
    ),
  };

  switch (p) {
    case "ios-safari":
      return [
        {
          title: "Tap the Share button",
          body: (
            <>
              Tap <ShareIcon /> <strong>Share</strong> in Safari&rsquo;s toolbar, at the bottom of the screen (or the top on
              iPad). If you can&rsquo;t see it, tap <DotsIcon /> first, then <strong>Share</strong>.
            </>
          ),
          picture: (
            <Mock>
              <div className="flex items-center justify-around text-muted">
                <span>‹</span><span>›</span>
                <span className="rounded-lg bg-sky-50 p-1 ring-2 ring-sky-400"><ShareIcon /></span>
                <span>📖</span><span>⧉</span>
              </div>
            </Mock>
          ),
        },
        {
          title: "Choose “Add to Home Screen”",
          body: (
            <>
              Scroll down the list and tap <AddBoxIcon /> <strong>Add to Home Screen</strong>. If it&rsquo;s not there, tap{" "}
              <strong>View More</strong> or <strong>Edit Actions</strong> at the bottom of the list.
            </>
          ),
          picture: (
            <Mock>
              <div className="space-y-1 text-left">
                <div className="rounded-lg px-3 py-2 text-muted">Copy</div>
                <div className="rounded-lg px-3 py-2 text-muted">Add to Reading List</div>
                <div className="flex items-center justify-between rounded-lg bg-sky-50 px-3 py-2 font-medium ring-2 ring-sky-400">
                  Add to Home Screen <AddBoxIcon />
                </div>
              </div>
            </Mock>
          ),
        },
        {
          title: "Tap “Add”",
          body: (
            <>
              Keep the name <strong>Acer Collector</strong>. If you see <strong>Open as Web App</strong>, leave it switched on.
              Then tap <strong>Add</strong> in the top-right corner.
            </>
          ),
          picture: (
            <Mock>
              <div className="flex items-center justify-between">
                <span className="text-sky-600">Cancel</span>
                <span className="font-medium">Add to Home Screen</span>
                <span className="rounded-md px-2 font-semibold text-sky-600 ring-2 ring-sky-400">Add</span>
              </div>
            </Mock>
          ),
        },
        finish,
      ];

    case "ios-other":
      return [
        {
          title: "Tap the Share button",
          body: (
            <>
              Tap <ShareIcon /> <strong>Share</strong>. In Chrome it&rsquo;s at the top right, next to the address bar. In
              other browsers, look in the <DotsIcon /> menu.
            </>
          ),
        },
        {
          title: "Choose “Add to Home Screen”",
          body: (
            <>
              Scroll down and tap <AddBoxIcon /> <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
              Can&rsquo;t find it? Open this page in <strong>Safari</strong> instead. It always works there.
            </>
          ),
        },
        finish,
      ];

    case "in-app":
      return [
        {
          title: "Open this page in your browser",
          body: (
            <>
              You&rsquo;re in Facebook, Instagram or WhatsApp&rsquo;s built-in browser, which can&rsquo;t add apps to your
              home screen. Tap <DotsIcon /> or <ShareIcon /> (usually at the top or bottom corner) and choose{" "}
              <strong>Open in Safari</strong> or <strong>Open in browser</strong>.
            </>
          ),
          picture: (
            <Mock>
              <div className="space-y-1 text-left">
                <div className="rounded-lg px-3 py-2 text-muted">Copy link</div>
                <div className="rounded-lg bg-sky-50 px-3 py-2 font-medium ring-2 ring-sky-400">Open in browser</div>
              </div>
            </Mock>
          ),
        },
        {
          title: "Then follow the steps there",
          body: (
            <>
              Once the page opens in Safari or Chrome, scroll to <strong>Install the app</strong> on the Dashboard and
              follow the steps. Your browser will show you the right ones.
            </>
          ),
        },
      ];

    case "android":
      return [
        {
          title: "Open the browser menu",
          body: (
            <>
              In Chrome, tap <DotsIcon vertical /> at the top right. In Samsung Internet, tap <strong>☰</strong> at the
              bottom right.
            </>
          ),
          picture: (
            <Mock>
              <div className="flex items-center justify-between">
                <span className="truncate rounded-full bg-paper px-3 py-1 text-xs text-muted">acer-collector…</span>
                <span className="rounded-full ring-2 ring-sky-400"><DotsIcon vertical /></span>
              </div>
            </Mock>
          ),
        },
        {
          title: "Choose “Install app” or “Add to Home screen”",
          body: (
            <>
              Tap <strong>Install app</strong>, or <strong>Add to Home screen</strong> then <strong>Install</strong>.
            </>
          ),
          picture: (
            <Mock>
              <div className="space-y-1 text-left">
                <div className="rounded-lg px-3 py-2 text-muted">Share…</div>
                <div className="rounded-lg bg-sky-50 px-3 py-2 font-medium ring-2 ring-sky-400">Add to Home screen</div>
              </div>
            </Mock>
          ),
        },
        finish,
      ];

    default:
      return [
        {
          title: "Install on your computer or phone",
          body: (
            <>
              On a computer, Chrome and Edge show an install icon in the address bar. On a phone, open this page in Safari
              (iPhone) or Chrome (Android) and come back here for the steps.
            </>
          ),
        },
      ];
  }
}

// ---------- The guide ----------

/** Step-by-step walkthrough, one stage at a time. */
export function InstallSteps({ platform, onDone }: { platform: Platform; onDone?: () => void }) {
  const steps = stepsFor(platform);
  const [i, setI] = useState(0);
  const step = steps[Math.min(i, steps.length - 1)];
  const last = i >= steps.length - 1;

  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        {steps.map((_, n) => (
          <span key={n} className={`h-1.5 flex-1 rounded-full ${n <= i ? "bg-maple" : "bg-line"}`} />
        ))}
      </div>
      <p className="text-xs font-medium uppercase tracking-wide text-muted">
        Step {i + 1} of {steps.length}
      </p>
      <h3 className="mt-1 text-lg font-semibold">{step.title}</h3>
      <p className="mt-1 text-sm leading-relaxed">{step.body}</p>
      {step.picture}
      <div className="mt-4 flex gap-2">
        {i > 0 && (
          <Button variant="secondary" onClick={() => setI(i - 1)}>
            ← Back
          </Button>
        )}
        {last ? (
          onDone && <Button onClick={onDone}>Done ✓</Button>
        ) : (
          <Button onClick={() => setI(i + 1)}>Next →</Button>
        )}
      </div>
    </div>
  );
}

const DISMISS_KEY = "acer-install-dismissed";

/**
 * "Install the app" card. On the dashboard (dismissible) it only appears on phones
 * that haven't installed yet; in Settings it always explains how.
 */
export function InstallGuide({ dismissible = false }: { dismissible?: boolean }) {
  const platform = usePlatform();
  const installEvent = useInstallEvent();
  const dismissed = useLocalFlag(DISMISS_KEY);
  const [open, setOpen] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const onInstalled = () => setInstalled(true);
    window.addEventListener("appinstalled", onInstalled);
    return () => window.removeEventListener("appinstalled", onInstalled);
  }, []);

  if (platform === "unknown" || dismissed === "ssr") return null;
  if (dismissible && (dismissed || platform === "installed" || platform === "desktop")) return null;

  if (platform === "installed" || installed) {
    return dismissible ? null : (
      <Card>
        <h2 className="font-serif text-xl">📲 Home screen app</h2>
        <p className="mt-1 text-sm text-muted">You&rsquo;re using Acer Collector from your home screen. 🎉</p>
      </Card>
    );
  }

  async function nativeInstall() {
    if (!installEvent) return;
    await installEvent.prompt();
    const { outcome } = await installEvent.userChoice;
    if (outcome === "accepted") setInstalled(true);
  }

  return (
    <Card className={dismissible ? "border-maple/30 bg-maple/5" : ""}>
      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f6ead8] text-3xl shadow-sm">🍁</div>
        <div className="min-w-0 flex-1">
          <h2 className="font-serif text-xl">Install the app</h2>
          <p className="mt-0.5 text-sm text-muted">
            Add Acer Collector to your home screen. It opens full-screen like a normal app, and your trees are one tap away.
          </p>
        </div>
      </div>

      {!open ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {installEvent ? (
            <Button onClick={nativeInstall}>📲 Install now</Button>
          ) : (
            <Button onClick={() => setOpen(true)}>Show me how</Button>
          )}
          {dismissible && (
            <Button variant="ghost" onClick={() => setLocalFlag(DISMISS_KEY, "1")}>
              Not now
            </Button>
          )}
        </div>
      ) : (
        <div className="mt-4 rounded-lg bg-card p-3 ring-1 ring-line">
          <InstallSteps
            platform={platform}
            onDone={() => {
              setOpen(false);
              if (dismissible) setLocalFlag(DISMISS_KEY, "1");
            }}
          />
        </div>
      )}
    </Card>
  );
}
