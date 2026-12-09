import { CULTIVARS, type Cultivar } from "./cultivars";
import type { Season } from "./types";

// "Acer Finder": rank library cultivars against what the user can see.
// Traits are derived from the cultivar library so new cultivars work automatically.

export type LeafShape = "palmate" | "lace" | "strap" | "fullmoon";
export type TreeShape = "upright" | "weeping" | "dwarf";
export type Colour = "red" | "green" | "gold" | "variegated";
export type Bark = "red" | "yellow" | "green" | "rough" | "plain";

export interface Answers {
  leaf?: LeafShape;
  shape?: TreeShape;
  season: Season;
  colour?: Colour; // leaf colour now (ignored in winter)
  bark?: Bark;
}

export interface Traits {
  leaf: LeafShape;
  shape: TreeShape[];
  colours: Record<Exclude<Season, "Winter">, Colour[]>;
  bark: Bark;
}

function coloursIn(text: string, variegatedCultivar: boolean): Colour[] {
  const t = text.toLowerCase();
  const out = new Set<Colour>();
  if (/variegat|speckl|fleck|cream|white|reticulat|pink, |multi/.test(t) || (variegatedCultivar && /pink|cream|white/.test(t))) out.add("variegated");
  if (/red|purple|burgundy|maroon|crimson|scarlet|garnet|bronze|pink/.test(t)) out.add("red");
  if (/green|lime/.test(t)) out.add("green");
  if (/yellow|gold|chartreuse|orange|pumpkin/.test(t)) out.add("gold");
  return [...out];
}

export function traitsOf(c: Cultivar): Traits {
  const variegated = c.group === "Variegated";
  const leaf: LeafShape =
    c.group === "Dissectum (lace-leaf)" ? "lace"
      : c.group === "Linearilobum (strap-leaf)" ? "strap"
        : c.group === "Japonicum (full moon)" || c.group === "Shirasawanum (full moon)" ? "fullmoon"
          : "palmate";
  const shape: TreeShape[] = [];
  if (c.habit === "Weeping") shape.push("weeping");
  if (c.habit === "Upright" || c.habit === "Spreading") shape.push("upright");
  if (c.size === "Dwarf" || c.habit === "Mounding") shape.push("dwarf");
  const w = (c.winter ?? "").toLowerCase();
  const bark: Bark = /coral|red|salmon/.test(w) ? "red"
    : /yellow|orange|gold/.test(w) ? "yellow"
      : /green/.test(w) ? "green"
        : /rough|cork/.test(w) ? "rough"
          : "plain";
  return {
    leaf,
    shape,
    bark,
    colours: {
      Spring: coloursIn(c.spring, variegated),
      Summer: coloursIn(c.summer, variegated),
      Autumn: coloursIn(c.autumn, variegated),
    },
  };
}

export const LEAF_LABEL: Record<LeafShape, string> = {
  palmate: "classic hand-shaped leaves",
  lace: "lace-leaf (finely cut)",
  strap: "thin strap-like lobes",
  fullmoon: "round 'full moon' leaves",
};
export const SHAPE_LABEL: Record<TreeShape, string> = {
  upright: "upright",
  weeping: "weeping / cascading",
  dwarf: "dwarf or mounding",
};
export const COLOUR_LABEL: Record<Colour, string> = {
  red: "red / purple",
  green: "green",
  gold: "yellow, gold or orange",
  variegated: "variegated",
};
export const BARK_LABEL: Record<Bark, string> = {
  red: "coral-red stems",
  yellow: "yellow-orange stems",
  green: "green stems",
  rough: "rough, corky bark",
  plain: "ordinary bark",
};

export interface Match {
  cultivar: Cultivar;
  score: number; // 0–100
  why: string[];
  against: string[];
}

/** Score every cultivar; returns best first. Unanswered questions don't count. */
export function rank(a: Answers): Match[] {
  const results: Match[] = [];
  for (const c of CULTIVARS) {
    const t = traitsOf(c);
    let got = 0;
    let possible = 0;
    const why: string[] = [];
    const against: string[] = [];
    const check = (weight: number, ok: boolean, label: string) => {
      possible += weight;
      if (ok) {
        got += weight;
        why.push(label);
      } else against.push(label);
    };

    if (a.leaf) check(4, t.leaf === a.leaf, LEAF_LABEL[t.leaf]);
    if (a.shape) check(2, t.shape.includes(a.shape), t.shape.map((s) => SHAPE_LABEL[s]).join(", "));
    if (a.colour && a.season !== "Winter") {
      const now = t.colours[a.season];
      check(3, now.includes(a.colour), `${a.season.toLowerCase()}: ${c[a.season.toLowerCase() as "spring" | "summer" | "autumn"].toLowerCase()}`);
    }
    if (a.bark) {
      // Ordinary bark is weak evidence (many cultivars), coloured bark is strong.
      const weight = a.bark === "plain" ? 1 : 4;
      check(weight, t.bark === a.bark, BARK_LABEL[t.bark]);
    }
    results.push({ cultivar: c, score: possible ? Math.round((got / possible) * 100) : 0, why, against });
  }
  return results.sort((x, y) => y.score - x.score || x.cultivar.name.localeCompare(y.cultivar.name));
}
