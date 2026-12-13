// Builds a care guide for a cultivar from its library details (group, habit,
// size, colours). Generic Japanese maple advice, tailored where it matters.

import { CULTIVARS, SIZE_GUIDE, cultivarSlug, type Cultivar } from "./cultivars";

const TENDER_GROUPS = ["Dissectum (lace-leaf)", "Variegated", "Shirasawanum (full moon)"];

export function isTender(c: Cultivar) {
  return TENDER_GROUPS.includes(c.group) || /yellow|gold|chartreuse|cream|white|pink/i.test(`${c.spring} ${c.summer}`.replace(/yellow-green/gi, ""));
}

const isRed = (c: Cultivar) => /red|purple|burgundy|maroon/i.test(c.summer);

export interface Section {
  title: string;
  icon: string;
  points: string[];
}

export function careGuide(c: Cultivar): Section[] {
  const tender = isTender(c);
  const pot = c.size === "Dwarf" || c.size === "Small";
  const dissectum = c.group === "Dissectum (lace-leaf)";

  const position: string[] = tender
    ? [
        "Morning sun and afternoon shade is ideal. Hot afternoon sun can scorch its leaves.",
        "Shelter it from strong and cold winds, which tear and brown the leaves.",
      ]
    : isRed(c)
      ? [
          "Takes more sun than most maples, and its red colour is deepest with a few hours of direct sun.",
          "In hot, dry spells give it some afternoon shade to avoid scorched leaf edges.",
        ]
      : [
          "Grows well in sun or part shade. Light afternoon shade keeps the leaves fresh through summer.",
          "Avoid very windy, exposed spots.",
        ];
  if (c.group === "Coloured bark") position.push("Plant it where you'll see the winter bark: it glows in low winter sun.");
  if (/gold|yellow|orange/i.test(c.spring)) position.push("Bright spring colour shows best in good light. In deep shade it turns greener.");

  const potting: string[] = pot
    ? [
        `An excellent choice for a container: it stays ${c.size === "Dwarf" ? "very compact" : "fairly small"} (${SIZE_GUIDE[c.size]} at maturity).`,
        "Use a free-draining mix, such as ericaceous compost with about a third bark and grit, in a pot with drainage holes.",
        "Repot every 2–3 years when young, in late winter or early spring as the buds swell.",
      ]
    : c.size === "Medium"
      ? [
          "Happy in a large container for many years, though it'll grow bigger and faster in the ground.",
          "In the ground, give it moist but well-drained, slightly acidic soil and room to spread.",
          "In a pot, use a free-draining ericaceous mix and repot every 2–3 years.",
        ]
      : [
          "Best planted in the ground, where it can reach its full size. It can live in a big pot for a few years while young.",
          "Give it moist but well-drained, slightly acidic soil, away from walls and other trees.",
        ];

  const water = [
    "Keep the soil evenly moist but never waterlogged. Maples hate wet feet as much as drought.",
    "Pots can dry out in a day in summer: check daily and water when the top 2–3 cm is dry.",
    "Use rainwater if your tap water is hard (limey).",
    "Feed lightly once in spring with a slow-release fertiliser. Maples need very little.",
  ];

  const pruning = dissectum
    ? [
        "Little pruning needed. Thin out crossing and dead inner twigs in late autumn or winter to show off its cascading shape.",
        "Remove any shoots from below the graft at the base: they're the plain rootstock.",
      ]
    : c.habit === "Weeping"
      ? [
          "Prune lightly in winter to shape the cascade. Stake the leader to the height you want it to weep from.",
          "Remove any shoots from below the graft.",
        ]
      : [
          "Needs very little. Remove dead, crossing or badly placed branches in late autumn or winter while it's dormant.",
          "Avoid heavy pruning in spring, when the sap is rising and cuts bleed.",
        ];
  if (c.group === "Variegated") pruning.push("Cut out any all-green shoots as soon as you see them, or they can take over.");

  const winter = [
    "Hardy in the ground across most of Ireland, the UK and similar climates.",
    "In pots, roots are less hardy than branches: in hard frosts below about −5°C, wrap the pot or move it against a sheltered wall.",
    "New spring leaves are tender. Cover the tree or move pots in when a late frost is forecast.",
  ];

  return [
    { title: "Where to grow it", icon: "☀️", points: position },
    { title: pot ? "Growing in a pot" : "Planting", icon: "🪴", points: potting },
    { title: "Watering & feeding", icon: "💧", points: water },
    { title: "Pruning", icon: "✂️", points: pruning },
    { title: "Winter & frost", icon: "❄️", points: winter },
  ];
}

/** Short answers to the questions people search for. */
export function faqs(c: Cultivar): { q: string; a: string }[] {
  const pot = c.size === "Dwarf" || c.size === "Small";
  return [
    {
      q: `How big does '${c.name}' get?`,
      a: `It's classed as ${c.size.toLowerCase()} (${SIZE_GUIDE[c.size]} at maturity), with ${/^[aeiou]/i.test(c.habit) ? "an" : "a"} ${c.habit.toLowerCase()} habit. Japanese maples grow slowly, so it takes many years to get there, and pots, pruning and climate keep it smaller.`,
    },
    {
      q: `Can '${c.name}' grow in a pot?`,
      a: pot
        ? "Yes. Its compact size makes it one of the best maples for containers. Use a free-draining ericaceous mix and a pot with drainage holes."
        : c.size === "Medium"
          ? "Yes, in a large pot for many years. It'll eventually do better in the ground."
          : "While young, yes, but it'll want to go in the ground to reach its full size.",
    },
    {
      q: `Does '${c.name}' like sun or shade?`,
      a: isTender(c)
        ? "Morning sun with afternoon shade. Its leaves can scorch in strong afternoon sun."
        : isRed(c)
          ? "Sun to part shade. A few hours of direct sun gives the best red colour."
          : "Sun or part shade. A little afternoon shade helps in hot summers.",
    },
    {
      q: `What colour is '${c.name}' in autumn?`,
      a: `${c.autumn}.${c.winter ? ` In winter: ${c.winter.toLowerCase()}.` : ""}`,
    },
  ];
}

/** Up to 4 related cultivars: same group first, then similar autumn colour or size. */
export function similar(c: Cultivar): Cultivar[] {
  const word = (s: string) => s.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 3);
  const autumn = new Set(word(c.autumn));
  return CULTIVARS.filter((x) => x.name !== c.name)
    .map((x) => ({
      x,
      score: (x.group === c.group ? 3 : 0) + (word(x.autumn).some((w) => autumn.has(w)) ? 1 : 0) + (x.size === c.size ? 1 : 0) + (x.habit === c.habit ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score || a.x.name.localeCompare(b.x.name))
    .slice(0, 4)
    .map(({ x }) => x);
}

export const cultivarPath = (c: Cultivar) => `/cultivars/${cultivarSlug(c.name)}/`;
