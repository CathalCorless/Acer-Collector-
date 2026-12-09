import type { Season } from "./types";

/** Today's date as YYYY-MM-DD in local time. */
export function today(): string {
  return toISODate(new Date());
}

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseDate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function addDays(s: string, days: number): string {
  const d = parseDate(s);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

/** Whole days from today until `s` (negative = in the past). */
export function daysUntil(s: string): number {
  const ms = parseDate(s).getTime() - parseDate(today()).getTime();
  return Math.round(ms / 86_400_000);
}

export function formatDate(s?: string): string {
  if (!s) return "";
  return parseDate(s).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export function relativeDue(s: string): string {
  const n = daysUntil(s);
  if (n === 0) return "due today";
  if (n === 1) return "due tomorrow";
  if (n > 1) return `in ${n} days`;
  if (n === -1) return "1 day overdue";
  return `${-n} days overdue`;
}

export const SEASONS: Season[] = ["Spring", "Summer", "Autumn", "Winter"];

/** Meteorological season for a date. */
export function seasonFor(s: string, hemisphere: "north" | "south" = "north"): Season {
  const month = parseDate(s).getMonth(); // 0-11
  const north: Season[] = [
    "Winter", "Winter", "Spring", "Spring", "Spring", "Summer",
    "Summer", "Summer", "Autumn", "Autumn", "Autumn", "Winter",
  ];
  const season = north[month];
  if (hemisphere === "north") return season;
  return { Spring: "Autumn", Summer: "Winter", Autumn: "Spring", Winter: "Summer" }[season] as Season;
}
