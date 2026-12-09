"use client";

import { newId, put } from "./db";
import { addDays, today } from "./dates";
import type { Reminder } from "./types";

/** Mark a reminder done: log it in the care history and schedule the next one. */
export async function completeReminder(r: Reminder, notes?: string) {
  const date = today();
  await put("care", {
    id: newId(),
    treeId: r.treeId,
    type: r.type,
    date,
    notes: notes ?? r.notes,
    createdAt: new Date().toISOString(),
  });
  await put("reminders", { ...r, nextDue: addDays(date, r.everyDays) });
}

export async function snoozeReminder(r: Reminder, days = 1) {
  await put("reminders", { ...r, nextDue: addDays(today(), days) });
}
