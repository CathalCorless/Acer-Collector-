"use client";

import Link from "next/link";
import { CARE_ICON } from "@/lib/care";
import { daysUntil, relativeDue } from "@/lib/dates";
import { remove } from "@/lib/db";
import { completeReminder, snoozeReminder } from "@/lib/reminders";
import type { Reminder, Tree } from "@/lib/types";
import { Badge, Button } from "./ui";

export function treeLabel(t?: Tree) {
  if (!t) return "Whole collection";
  return t.nickname ? `${t.cultivar} (${t.nickname})` : t.cultivar;
}

export function ReminderList({
  reminders,
  trees,
  showTree = true,
  allowDelete = false,
}: {
  reminders: Reminder[];
  trees: Tree[];
  showTree?: boolean;
  allowDelete?: boolean;
}) {
  const byId = new Map(trees.map((t) => [t.id, t]));
  const sorted = [...reminders].sort((a, b) => a.nextDue.localeCompare(b.nextDue));
  return (
    <ul className="divide-y divide-line">
      {sorted.map((r) => {
        const d = daysUntil(r.nextDue);
        const tone = d < 0 ? "red" : d <= 3 ? "amber" : "neutral";
        const tree = r.treeId ? byId.get(r.treeId) : undefined;
        return (
          <li key={r.id} className="flex flex-wrap items-center gap-3 py-3">
            <span className="text-xl" aria-hidden>{CARE_ICON[r.type]}</span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-ink">
                {r.type}
                {showTree && (
                  <>
                    {" · "}
                    {tree ? (
                      <Link className="text-maple hover:underline" href={`/tree/?id=${tree.id}`}>{treeLabel(tree)}</Link>
                    ) : (
                      <span className="text-muted">{treeLabel(undefined)}</span>
                    )}
                  </>
                )}
              </p>
              <p className="text-xs text-muted">
                Every {r.everyDays} days{r.notes ? ` · ${r.notes}` : ""}
              </p>
            </div>
            <Badge tone={tone}>{relativeDue(r.nextDue)}</Badge>
            <div className="flex gap-1">
              <Button className="px-2.5 py-1 text-xs" onClick={() => completeReminder(r)}>Done</Button>
              <Button className="px-2.5 py-1 text-xs" variant="secondary" onClick={() => snoozeReminder(r, 1)}>Snooze 1 day</Button>
              {allowDelete && (
                <Button
                  className="px-2.5 py-1 text-xs"
                  variant="ghost"
                  onClick={() => confirm("Delete this reminder?") && remove("reminders", r.id)}
                >
                  Delete
                </Button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
