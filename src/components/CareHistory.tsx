"use client";

import Link from "next/link";
import { CARE_ICON } from "@/lib/care";
import { formatDate } from "@/lib/dates";
import { remove } from "@/lib/db";
import type { CareEvent, Tree } from "@/lib/types";
import { treeLabel } from "./ReminderList";

export function CareHistory({ events, trees, showTree = true }: { events: CareEvent[]; trees: Tree[]; showTree?: boolean }) {
  const byId = new Map(trees.map((t) => [t.id, t]));
  const sorted = [...events].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  if (!sorted.length) return <p className="py-4 text-sm text-muted">No care logged yet.</p>;
  return (
    <ul className="divide-y divide-line">
      {sorted.map((e) => {
        const tree = e.treeId ? byId.get(e.treeId) : undefined;
        return (
          <li key={e.id} className="group flex items-start gap-3 py-2.5 text-sm">
            <span aria-hidden>{CARE_ICON[e.type]}</span>
            <div className="min-w-0 flex-1">
              <span className="font-medium">{e.type}</span>
              {showTree && (
                <span className="text-muted">
                  {" · "}
                  {tree ? <Link href={`/tree/?id=${tree.id}`} className="text-maple hover:underline">{treeLabel(tree)}</Link> : "Whole collection"}
                </span>
              )}
              {e.notes && <p className="text-muted">{e.notes}</p>}
            </div>
            <span className="shrink-0 text-xs text-muted">{formatDate(e.date)}</span>
            <button
              className="shrink-0 text-xs text-muted opacity-0 hover:text-red-700 group-hover:opacity-100 focus:opacity-100"
              onClick={() => confirm("Delete this entry?") && remove("care", e.id)}
              aria-label="Delete entry"
            >
              ✕
            </button>
          </li>
        );
      })}
    </ul>
  );
}
