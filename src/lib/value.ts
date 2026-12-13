import { findCultivar, type Cultivar, type Group } from "@/lib/cultivars";
import { setLocalFlag, useLocalFlag } from "@/lib/localFlag";
import type { Planting } from "@/lib/types";

// A rough guide to what a Japanese maple would cost to buy, and what it might
// fetch second-hand. Based on typical Irish/UK garden-centre and nursery
// prices for container-grown trees (2025–26). Real prices vary a lot by
// nursery, region, pot size, shape and health, so everything is a range.

export type Condition = "Excellent" | "Good" | "Fair" | "Poor";
export const CONDITIONS: Condition[] = ["Excellent", "Good", "Fair", "Poor"];
const CONDITION_FACTOR: Record<Condition, number> = { Excellent: 1.15, Good: 1, Fair: 0.75, Poor: 0.45 };

// Typical retail price (EUR) of a healthy, ordinary upright palmatum by height.
const RETAIL_BY_HEIGHT: [number, number][] = [
  [15, 12], [30, 22], [45, 30], [60, 38], [80, 50], [100, 65], [125, 90],
  [150, 125], [175, 160], [200, 210], [250, 310], [300, 430], [400, 700], [500, 1000],
];
// Trained bonsai: value depends mostly on trunk, age and styling, not height.
const BONSAI_BY_HEIGHT: [number, number][] = [[10, 35], [20, 55], [30, 85], [45, 140], [60, 210], [90, 330], [120, 450]];

const GROUP_FACTOR: Record<Group, number> = {
  "Palmatum (upright)": 1,
  "Dissectum (lace-leaf)": 1.3, // grafted, slow, sold by spread as much as height
  Dwarf: 1.6, // slow-growing, so every centimetre took longer
  "Linearilobum (strap-leaf)": 1.1,
  Variegated: 1.3,
  "Coloured bark": 1.05,
  "Japonicum (full moon)": 1.4,
  "Shirasawanum (full moon)": 1.3,
};

// Widely mass-produced, so they sell for less at the same size.
const COMMON = new Set(["bloodgood", "atropurpureum", "garnet", "fireglow", "crimson queen", "katsura", "sango-kaku", "orange dream", "viridis"]);
// Sought after or hard to find.
const SOUGHT = new Set([
  "osakazuki", "shishigashira", "seiryu", "ukigumo", "shirazz", "geisha gone wild", "higasayama", "mikawa-yatsubusa",
  "kotohime", "ryusen", "koto-no-ito", "aconitifolium", "vitifolium", "jordan", "autumn moon", "bihou", "arakawa", "shin-deshojo",
  "corallinum", "red filigree lace", "kurenai-jishi", "goshiki-kotohime", "beni-schichihenge", "aka shigitatsu-sawa", "kasagi-yama",
  "toyama-nishiki", "hana-matoi", "nishiki-gawa", "ibo-nishiki", "seiun-kaku", "kiyohime", "murasaki-kiyohime", "tsuchigumo",
  "amber ghost", "purple ghost", "mapi-no-machihime", "ruby stars", "beni-hime", "beni-komachi", "kinshi", "hagoromo",
]);

export interface ValueInput {
  cultivar: string;
  heightCm?: number;
  planting: Planting;
  condition?: Condition;
}

export interface Estimate {
  retail: [number, number];
  resale: [number, number];
  confidence: "rough" | "fair";
  notes: string[];
  cultivar?: Cultivar;
}

function interpolate(table: [number, number][], x: number) {
  if (x <= table[0][0]) return table[0][1] * Math.max(x, 5) / table[0][0];
  for (let i = 1; i < table.length; i++) {
    const [x1, y1] = table[i];
    const [x0, y0] = table[i - 1];
    if (x <= x1) return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
  }
  const [xl, yl] = table[table.length - 1];
  return yl * (x / xl);
}

const round = (n: number) => (n < 50 ? Math.round(n / 5) * 5 : n < 200 ? Math.round(n / 10) * 10 : Math.round(n / 25) * 25);

/** Returns null when there's no height to go on. */
export function estimateValue(input: ValueInput): Estimate | null {
  const h = input.heightCm;
  if (!h || h <= 0) return null;
  const c = findCultivar(input.cultivar);
  const key = input.cultivar.trim().toLowerCase().replace(/['‘’"]/g, "");
  const notes: string[] = [];
  const bonsai = input.planting === "Bonsai";

  let base = interpolate(bonsai ? BONSAI_BY_HEIGHT : RETAIL_BY_HEIGHT, Math.min(h, bonsai ? 150 : 800));
  let factor = c ? GROUP_FACTOR[c.group] : 1;
  if (COMMON.has(key)) factor *= 0.9;
  if (SOUGHT.has(key)) factor *= 1.25;
  if (/seedling|unknown|no label|unnamed/.test(key)) {
    factor *= 0.6;
    notes.push("Unnamed seedlings sell for less than named cultivars.");
  } else if (!c) {
    notes.push("This cultivar isn't in our library, so the estimate uses a typical named maple.");
  }
  base *= factor * CONDITION_FACTOR[input.condition ?? "Good"];

  const spread: [number, number] = bonsai ? [0.6, 2.2] : [0.8, 1.3];
  const retail: [number, number] = [round(base * spread[0]), round(base * spread[1])];
  const resale: [number, number] = [round(retail[0] * 0.45), round(retail[1] * 0.6)];

  if (bonsai) notes.push("Bonsai value depends mostly on trunk thickness, age and styling. A specialist can give a far better figure.");
  if (input.planting === "In ground") notes.push("Trees in the ground are costly to lift and move, so second-hand buyers pay less. Mature trees add value to a garden.");
  if (!bonsai && h >= 200) notes.push("Large specimens vary a lot in price. Shape and trunk matter as much as height.");
  if (c?.group === "Dissectum (lace-leaf)") notes.push("For lace-leaf maples, a wide, well-shaped canopy is worth as much as height.");

  return { retail, resale, confidence: c ? "fair" : "rough", notes, cultivar: c };
}

// ---- Currency -------------------------------------------------------------

export type Currency = "EUR" | "GBP" | "USD";
export const CURRENCIES: Currency[] = ["EUR", "GBP", "USD"];
// Plant prices in pounds and dollars run roughly at these ratios to euro prices.
const RATE: Record<Currency, number> = { EUR: 1, GBP: 0.87, USD: 1.15 };
const CURRENCY_KEY = "acer-currency";

function defaultCurrency(): Currency {
  const lang = typeof navigator === "undefined" ? "" : navigator.language;
  if (/-GB$/i.test(lang)) return "GBP";
  if (/-(US|CA)$/i.test(lang)) return "USD";
  return "EUR";
}

export function useCurrency(): Currency {
  const v = useLocalFlag(CURRENCY_KEY);
  return CURRENCIES.includes(v as Currency) ? (v as Currency) : v === "ssr" ? "EUR" : defaultCurrency();
}

export function setCurrency(c: Currency) {
  setLocalFlag(CURRENCY_KEY, c);
}

export function money(eur: number, currency: Currency) {
  const n = currency === "EUR" ? eur : round(eur * RATE[currency]);
  return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0 }).format(n);
}

export const range = ([lo, hi]: [number, number], c: Currency) => `${money(lo, c)}–${money(hi, c)}`;
