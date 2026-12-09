import { findCultivar } from "./cultivars";
import { seasonFor } from "./dates";
import type { Season, Tree } from "./types";
import { dayName, fmtRain, fmtTemp, fmtWind, type Forecast, type Units } from "./weather";

// Weather-driven care advice for Japanese maples.
// Thresholds are general rules of thumb, not guarantees: local conditions,
// tree age and exact cultivar all matter.

export type Level = "alert" | "warn" | "info" | "ok";

export interface Advice {
  /** Same id = same advice, so it can be grouped across trees. */
  id: string;
  level: Level;
  title: string;
  detail: string;
  /** Which trees this targets, shown when advice is grouped across the collection. */
  audience?: string;
}

const LEVEL_ORDER: Record<Level, number> = { alert: 0, warn: 1, info: 2, ok: 3 };

/** Lace-leaf, variegated, golden and pale cultivars scorch more easily. */
export function isScorchProne(tree: Tree): boolean {
  if (/dissectum/i.test(tree.species) || /shirasawanum/i.test(tree.species)) return true;
  const info = findCultivar(tree.cultivar);
  if (!info) return false;
  if (["Variegated", "Dissectum (lace-leaf)", "Shirasawanum (full moon)"].includes(info.group)) return true;
  return /yellow|gold|chartreuse|cream|white/i.test(`${info.spring} ${info.summer}`);
}

/** "Today" → "today", "Fri" → "on Fri". */
function when(day: string) {
  return day === "Today" || day === "Tomorrow" ? day.toLowerCase() : `on ${day}`;
}

interface Outlook {
  season: Season;
  minT: number; minDay: string;
  maxT: number; maxDay: string;
  rain3: number;
  wettest: number; wettestDay: string;
  gust: number; gustDay: string;
  uv: number;
}

/** Summarise the next 3 days (today, tomorrow, day after). */
export function outlook(f: Forecast, latitude: number): Outlook {
  const d = f.daily;
  const idx = [0, 1, 2].filter((i) => i < d.date.length);
  const pick = (arr: number[], better: (a: number, b: number) => boolean) =>
    idx.reduce((best, i) => (better(arr[i], arr[best]) ? i : best), idx[0]);
  const iMin = pick(d.tmin, (a, b) => a < b);
  const iMax = pick(d.tmax, (a, b) => a > b);
  const iWet = pick(d.rain, (a, b) => a > b);
  const iGust = pick(d.gust, (a, b) => a > b);
  return {
    season: seasonFor(d.date[0], latitude < 0 ? "south" : "north"),
    minT: d.tmin[iMin], minDay: dayName(d.date[iMin], iMin),
    maxT: d.tmax[iMax], maxDay: dayName(d.date[iMax], iMax),
    rain3: idx.reduce((s, i) => s + d.rain[i], 0),
    wettest: d.rain[iWet], wettestDay: dayName(d.date[iWet], iWet),
    gust: d.gust[iGust], gustDay: dayName(d.date[iGust], iGust),
    uv: Math.max(...idx.map((i) => d.uv[i])),
  };
}

export function adviceForTree(tree: Tree, o: Outlook, u: Units): Advice[] {
  const out: Advice[] = [];
  const potted = tree.planting === "Container" || tree.planting === "Bonsai";
  const bonsai = tree.planting === "Bonsai";
  const inLeaf = o.season !== "Winter";
  const tender = isScorchProne(tree);
  const low = `${fmtTemp(o.minT, u)} ${when(o.minDay)}`;
  const high = `${fmtTemp(o.maxT, u)} ${when(o.maxDay)}`;
  const where = potted ? "Potted trees" : "Trees in the ground";

  // --- Cold ---
  if (o.season === "Spring" && o.minT <= 1) {
    out.push({
      id: `frost-leaf-${potted ? "pot" : "ground"}`,
      audience: where,
      level: "alert",
      title: `Frost risk to new leaves (low of ${low})`,
      detail: potted
        ? "Fresh spring leaves blacken in frost. Move the pot into a shed, garage or porch overnight, then bring it back out in the morning."
        : "Fresh spring leaves blacken in frost. Drape horticultural fleece or an old sheet over the tree at dusk, and keep plastic off the leaves. Remove it in the morning.",
    });
  } else if (bonsai && o.minT <= -2) {
    out.push({
      id: "freeze-bonsai",
      audience: "Bonsai",
      level: o.minT <= -5 ? "alert" : "warn",
      title: `Freezing night ahead (low of ${low})`,
      detail: "Shallow bonsai pots freeze through quickly. Move the tree into an unheated shed, garage or cold frame, or bury the pot in mulch. Keep it out of a heated house.",
    });
  } else if (tree.planting === "Container" && o.minT <= -5) {
    out.push({
      id: "freeze-pot",
      audience: "Trees in containers",
      level: o.minT <= -10 ? "alert" : "warn",
      title: `Hard frost: protect the roots (low of ${low})`,
      detail: "Roots in pots are far less hardy than the branches. Group pots together against a house wall, wrap them in hessian or bubble wrap, or move them into an unheated shelter.",
    });
  } else if (tree.planting === "In ground" && o.minT <= -15) {
    out.push({
      id: "freeze-ground",
      level: "warn",
      title: `Severe cold (low of ${low})`,
      detail: "Established trees usually cope. Mulch the root zone, and give young or newly planted trees extra protection such as a fleece wrap.",
    });
  } else if (inLeaf && o.season === "Autumn" && o.minT <= 0) {
    out.push({
      id: "first-frost",
      level: "info",
      title: `First frosts arriving (low of ${low})`,
      detail: "A few cold nights help autumn colour develop. Bring in only tender or very young potted trees.",
    });
  }

  // --- Heat & sun ---
  if (inLeaf && o.maxT >= 30) {
    out.push({
      id: `heat-${tender ? "tender" : "std"}-${potted ? "pot" : "ground"}`,
      audience: `${tender ? "Sun-sensitive cultivars" : "Other cultivars"}, ${potted ? "in pots" : "in the ground"}`,
      level: tender || o.maxT >= 35 ? "alert" : "warn",
      title: `Heat: up to ${high}`,
      detail: [
        tender ? "This cultivar scorches easily. Give it afternoon shade with shade cloth, a parasol, or by moving the pot." : "Leaf edges may crisp in strong afternoon sun. Some shade helps.",
        potted
          ? "Water thoroughly in the early morning and check again in the evening. Small pots may need water twice a day."
          : "Give a slow, deep soak at the roots early in the day, and mulch to keep the soil cool.",
      ].join(" "),
    });
  } else if (inLeaf && tender && o.maxT >= 26 && o.uv >= 7) {
    out.push({
      id: "sun-scorch",
      audience: "Sun-sensitive cultivars",
      level: "warn",
      title: `Strong sun (UV ${Math.round(o.uv)}, up to ${high})`,
      detail: "Pale, variegated and lace-leaf cultivars can scorch on bright days. Afternoon shade is best.",
    });
  }

  // --- Water ---
  if (inLeaf && potted && o.rain3 < 2 && o.maxT >= 20 && o.maxT < 30) {
    out.push({
      id: "dry-pot",
      level: "info",
      title: "Dry days ahead",
      detail: "Little rain is forecast. Check the compost daily and water when the top 2–3 cm feels dry.",
    });
  }
  if (potted && o.wettest >= 20) {
    out.push({
      id: "heavy-rain-pot",
      level: "info",
      title: `Heavy rain ${when(o.wettestDay)} (${fmtRain(o.wettest, u)})`,
      detail: "Make sure the pot drains freely. Raise it on pot feet so it doesn't sit in water. You can skip watering.",
    });
  } else if (inLeaf && potted && o.rain3 >= 10 && o.maxT < 30) {
    out.push({
      id: "rain-skip-water",
      level: "info",
      title: `Rain on the way (${fmtRain(o.rain3, u)} over 3 days)`,
      detail: "Hold off watering unless the compost is dry. Trees sheltered under eaves may still need it.",
    });
  }

  // --- Wind ---
  if (o.gust >= 60) {
    out.push({
      id: `wind-${potted ? "pot" : "ground"}`,
      level: o.gust >= 80 ? "alert" : "warn",
      title: `Strong gusts ${when(o.gustDay)} (up to ${fmtWind(o.gust, u)})`,
      audience: where,
      detail: potted
        ? `Move the pot somewhere sheltered, or lay tall pots on their side so they can't blow over.${inLeaf ? " Wind can also tear and dry out leaves." : ""}`
        : `Check stakes and ties on young trees.${inLeaf ? " Lace-leaf types can suffer wind-burned leaves, so temporary windbreaks help." : ""}`,
    });
  }

  if (!out.length) {
    out.push({ id: "ok", level: "ok", title: "No weather concerns", detail: "Nothing in the next three days needs action." });
  }
  return out.sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]);
}

/** Group advice across the collection: each piece of advice with the trees it applies to. */
export function adviceForCollection(trees: Tree[], o: Outlook, u: Units) {
  const groups = new Map<string, { advice: Advice; trees: Tree[] }>();
  for (const t of trees) {
    for (const a of adviceForTree(t, o, u)) {
      if (a.level === "ok") continue;
      const g = groups.get(a.id) ?? { advice: a, trees: [] };
      g.trees.push(t);
      groups.set(a.id, g);
    }
  }
  return [...groups.values()].sort((a, b) => LEVEL_ORDER[a.advice.level] - LEVEL_ORDER[b.advice.level]);
}
