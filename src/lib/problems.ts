// Problem checker: common Japanese maple problems, the signs that point to
// each, and what to do. General guidance for gardeners, not a lab diagnosis.

import type { Planting, Season } from "./types";

export type Area = "Leaves" | "Branches & trunk" | "Pot & soil";

export interface Symptom {
  id: string;
  area: Area;
  label: string;
  containerOnly?: boolean;
}

export const SYMPTOMS: Symptom[] = [
  // Leaves
  { id: "brown-edges", area: "Leaves", label: "Brown, crispy edges or tips" },
  { id: "leaves-dry", area: "Leaves", label: "Whole leaves brown and dry" },
  { id: "black-new", area: "Leaves", label: "New leaves blackened or limp overnight" },
  { id: "wilting", area: "Leaves", label: "Leaves drooping or wilting" },
  { id: "yellow", area: "Leaves", label: "Leaves turning yellow" },
  { id: "yellow-veins", area: "Leaves", label: "Yellow leaves with green veins" },
  { id: "spots", area: "Leaves", label: "Brown or black spots or blotches" },
  { id: "powder", area: "Leaves", label: "White powdery coating" },
  { id: "sticky", area: "Leaves", label: "Sticky leaves or a black sooty film" },
  { id: "curled", area: "Leaves", label: "New leaves curled or crinkled" },
  { id: "insects", area: "Leaves", label: "Tiny insects under leaves or on shoots" },
  { id: "notches", area: "Leaves", label: "Notches bitten out of leaf edges" },
  { id: "holes", area: "Leaves", label: "Holes in leaves, or leaves webbed together" },
  { id: "torn", area: "Leaves", label: "Torn or shredded leaves" },
  { id: "red-to-green", area: "Leaves", label: "Red or purple leaves turning green" },
  { id: "early-colour", area: "Leaves", label: "Leaves colouring or falling early (in summer)" },
  { id: "small-leaves", area: "Leaves", label: "Leaves smaller than usual, weak growth" },
  { id: "seeds", area: "Leaves", label: "Pairs of winged seeds hanging from branches" },
  // Branches & trunk
  { id: "dieback", area: "Branches & trunk", label: "Branch tips dying back" },
  { id: "one-side", area: "Branches & trunk", label: "One branch or one side suddenly died" },
  { id: "no-buds", area: "Branches & trunk", label: "Buds not opening in spring" },
  { id: "bark-split", area: "Branches & trunk", label: "Cracked or split bark" },
  { id: "bumps", area: "Branches & trunk", label: "Brown bumps stuck to stems" },
  { id: "pink-dots", area: "Branches & trunk", label: "Tiny pink or orange dots on dead twigs" },
  { id: "bark-chewed", area: "Branches & trunk", label: "Bark chewed or stripped" },
  { id: "odd-shoots", area: "Branches & trunk", label: "Different-looking shoots near the base" },
  // Pot & soil
  { id: "soil-wet", area: "Pot & soil", label: "Soil stays wet, pot feels heavy" },
  { id: "soil-dry", area: "Pot & soil", label: "Soil dry, pot feels light" },
  { id: "roots-out", area: "Pot & soil", label: "Water runs straight through, or roots poke out", containerOnly: true },
  { id: "crust", area: "Pot & soil", label: "White crust on the soil or pot" },
  { id: "grubs", area: "Pot & soil", label: "White C-shaped grubs in the compost" },
  { id: "collapse", area: "Pot & soil", label: "Whole tree wilted suddenly" },
  { id: "fed", area: "Pot & soil", label: "I fed it recently" },
];

export const AREAS: Area[] = ["Leaves", "Branches & trunk", "Pot & soil"];

export interface Problem {
  id: string;
  name: string;
  icon: string;
  kind: "Weather" | "Watering" | "Pest" | "Disease" | "Growing" | "Normal";
  signs: Record<string, number>; // symptom id → how strongly it points here
  seasons?: Partial<Record<Season, number>>; // multiplier, default 1
  containers?: number; // multiplier for trees in pots
  summary: string;
  doNow: string[];
  prevent: string[];
  serious?: string;
  tenderBoost?: boolean; // more likely on lace-leaf, golden and variegated maples
}

export const PROBLEMS: Problem[] = [
  {
    id: "scorch", name: "Leaf scorch", icon: "☀️", kind: "Weather",
    signs: { "brown-edges": 5, "leaves-dry": 2, "early-colour": 1, "soil-dry": 1, wilting: 1 },
    seasons: { Summer: 1.6, Spring: 0.8, Autumn: 0.7, Winter: 0.1 }, tenderBoost: true,
    summary: "Hot sun, drying wind or a dry spell makes leaves lose water faster than the roots can replace it, so edges and tips burn. Often worst on the sunny or windy side.",
    doNow: ["Water deeply in the morning, until it runs from the pot's drainage holes.", "Give afternoon shade, or move pots out of the midday sun and wind.", "Leave the brown leaves on. The tree still uses the green parts, and new leaves come next spring.", "Don't feed a stressed tree."],
    prevent: ["Morning sun and afternoon shade suit most maples, especially lace-leaf, golden and variegated ones.", "Mulch to keep roots cool and moist.", "Shelter from strong wind."],
  },
  {
    id: "drought", name: "Too dry", icon: "🏜️", kind: "Watering",
    signs: { wilting: 3, "soil-dry": 5, "leaves-dry": 2, "brown-edges": 2, collapse: 2, "early-colour": 2 },
    seasons: { Summer: 1.5, Spring: 1, Autumn: 0.8, Winter: 0.3 }, containers: 1.3,
    summary: "The roots have run out of water. Pots dry out fast in sun and wind, sometimes within a day in summer.",
    doNow: ["Soak the pot thoroughly. If the compost has shrunk from the sides, stand the pot in a bucket of water for 30 minutes.", "Move it into light shade until it perks up.", "Check again tomorrow: lift the pot, as a light pot means dry."],
    prevent: ["In summer, check pots every day. Water when the top 2–3 cm of compost is dry.", "A layer of mulch or grit on top slows drying.", "Bigger pots dry out more slowly."],
  },
  {
    id: "waterlogged", name: "Too wet / root rot", icon: "💧", kind: "Watering",
    signs: { "soil-wet": 5, yellow: 3, wilting: 2, collapse: 1, "small-leaves": 1, dieback: 1 },
    seasons: { Winter: 1.3, Autumn: 1.2, Spring: 1, Summer: 0.8 }, containers: 1.3,
    summary: "Maples hate sitting in wet soil. Roots without air start to rot, and then can't take up water, so the tree wilts even though the soil is wet.",
    doNow: ["Check the drainage holes aren't blocked, and remove any saucer underneath.", "Raise the pot on pot feet or bricks.", "Let the top of the compost dry before watering again.", "If roots are brown, soft and smell sour, repot into fresh, free-draining mix and trim off the rotten roots."],
    prevent: ["Use a gritty, free-draining mix (e.g. ericaceous compost with bark and grit).", "Always use pots with drainage holes.", "In the ground, avoid heavy clay that puddles in winter."],
    serious: "Root rot can kill a tree. If it keeps getting worse, ask a local nursery to look at the roots.",
  },
  {
    id: "frost", name: "Late frost damage", icon: "🥶", kind: "Weather",
    signs: { "black-new": 6, "leaves-dry": 1, curled: 1, dieback: 1 },
    seasons: { Spring: 2, Winter: 0.6, Autumn: 0.3, Summer: 0.1 },
    summary: "A frost after the new leaves open kills the soft growth overnight. Leaves turn black or brown and hang limp. It looks dramatic but healthy trees usually recover.",
    doNow: ["Don't panic and don't prune yet. Most trees push out a second set of leaves within 3–6 weeks.", "Once new growth appears, snip off the dead shoots.", "Keep watering as normal, but don't feed until it re-leafs."],
    prevent: ["Watch the forecast in spring and cover trees with fleece on frosty nights.", "Move pots into a shed, porch or against the house.", "Our weather advice warns you about frost."],
  },
  {
    id: "winter", name: "Winter cold damage", icon: "❄️", kind: "Weather",
    signs: { "no-buds": 5, dieback: 3, "bark-split": 2 },
    seasons: { Spring: 1.6, Winter: 1.2, Summer: 0.6, Autumn: 0.3 }, containers: 1.4,
    summary: "Hard freezes can kill roots in pots (they're less hardy than the branches) or kill branch tips. Buds then fail to open in spring.",
    doNow: ["Do the scratch test: gently scrape a twig with your nail. Green underneath = alive, brown and dry = dead.", "Be patient. Some trees leaf out late. Wait until early summer before removing branches.", "Cut dead wood back to green, living wood."],
    prevent: ["In hard frosts, wrap pots in bubble wrap or hessian, or group them together against a wall.", "Raise pots off frozen ground.", "Don't let pots sit in water over winter."],
  },
  {
    id: "aphids", name: "Aphids (greenfly/blackfly)", icon: "🐛", kind: "Pest",
    signs: { insects: 5, sticky: 4, curled: 4 },
    seasons: { Spring: 1.6, Summer: 1.3, Autumn: 0.7, Winter: 0.1 },
    summary: "Small sap-sucking insects that cluster on new shoots and under leaves. They make leaves curl and drip sticky honeydew, which can grow black sooty mould. Ants on the tree are a giveaway.",
    doNow: ["Squash small groups with your fingers, or blast them off with a jet of water.", "For bad cases, spray with an insecticidal soap, following the label. Spray in the evening, not in hot sun.", "Wipe off sooty mould with a damp cloth. It's harmless once the aphids are gone."],
    prevent: ["Ladybirds, lacewings and birds eat aphids, so avoid broad-spectrum sprays.", "Check new shoots weekly in spring."],
  },
  {
    id: "scale", name: "Scale insects", icon: "🐞", kind: "Pest",
    signs: { bumps: 6, sticky: 3, "small-leaves": 1, dieback: 1 },
    seasons: { Summer: 1.2, Spring: 1.1, Autumn: 1, Winter: 1 },
    summary: "Tiny insects hidden under brown, shell-like bumps on stems and the undersides of leaves. They suck sap and produce sticky honeydew.",
    doNow: ["Scrape them off with a fingernail or soft toothbrush.", "Prune out badly covered twigs.", "In winter, a plant-oil winter wash on dormant branches helps (follow the label)."],
    prevent: ["Check new trees from nurseries before adding them to your collection.", "Inspect stems a few times a year."],
  },
  {
    id: "vine-weevil", name: "Vine weevil", icon: "🪲", kind: "Pest",
    signs: { grubs: 7, notches: 4, collapse: 3, wilting: 2, "small-leaves": 1 },
    seasons: { Spring: 1.2, Summer: 1, Autumn: 1.2, Winter: 0.8 }, containers: 2,
    summary: "Adult beetles bite neat notches from leaf edges at night. Their white C-shaped grubs live in pot compost and eat the roots, so a potted tree can suddenly collapse.",
    doNow: ["Tip the tree out of its pot and look for grubs. Pick out every one you find.", "Repot into fresh compost.", "Water in vine weevil nematodes (a natural biological control) when the compost is above 5°C: spring and late summer are best."],
    prevent: ["Apply nematodes to pots each spring and late summer.", "Check the leaf edges for notches: they're the first warning."],
    serious: "Vine weevil grubs can kill potted trees. Act quickly if you find them.",
  },
  {
    id: "verticillium", name: "Verticillium wilt", icon: "🦠", kind: "Disease",
    signs: { "one-side": 7, wilting: 2, "leaves-dry": 2, dieback: 2 },
    seasons: { Summer: 1.5, Spring: 1, Autumn: 0.8, Winter: 0.3 },
    summary: "A soil-borne fungus that blocks the tree's water pipes. A branch, or one side of the tree, suddenly wilts and dies in summer, with dead leaves staying attached. Cut a dying branch: dark olive or brown streaks in the wood are a strong sign.",
    doNow: ["Prune dead branches back to healthy wood, cleaning your secateurs with disinfectant between cuts.", "Keep the tree well watered and lightly fed. Healthy trees often fight it off.", "Bin or burn the prunings. Don't compost them."],
    prevent: ["If a tree dies of it, don't plant another maple in the same soil.", "Use fresh compost when potting.", "Always clean tools between trees."],
    serious: "There's no cure. Mild cases can be lived with, but it can kill trees. If it spreads, ask a tree specialist.",
  },
  {
    id: "leaf-spot", name: "Fungal leaf spot / anthracnose", icon: "🍂", kind: "Disease",
    signs: { spots: 6, "early-colour": 1, curled: 1 },
    seasons: { Spring: 1.4, Summer: 1.2, Autumn: 0.8, Winter: 0.1 },
    summary: "Brown or black blotches, often along the veins, after a cool wet spring. Usually only cosmetic on maples.",
    doNow: ["Pick off the worst leaves.", "Rake up and bin fallen leaves so spores don't overwinter.", "Water the soil, not the leaves."],
    prevent: ["Give space for air to move around the tree.", "Thin crowded inner branches in winter."],
  },
  {
    id: "mildew", name: "Powdery mildew", icon: "🌫️", kind: "Disease",
    signs: { powder: 7, curled: 1 },
    seasons: { Summer: 1.5, Autumn: 1.2, Spring: 0.7, Winter: 0.1 },
    summary: "A white, flour-like coating on leaves, usually in late summer when days are warm, nights cool and the roots dry. Cosmetic in most cases.",
    doNow: ["Remove the worst-affected leaves.", "Water regularly at the roots, as dry trees get it more.", "Improve air flow around the tree."],
    prevent: ["Avoid crowding pots together in summer.", "Don't over-feed: soft, leafy growth is more prone to it."],
  },
  {
    id: "coral-spot", name: "Coral spot", icon: "🔴", kind: "Disease",
    signs: { "pink-dots": 7, dieback: 3 },
    seasons: { Autumn: 1.2, Winter: 1.2, Spring: 1, Summer: 0.8 },
    summary: "A fungus that grows on dead or damaged wood as clusters of tiny pink-orange dots. It can spread into living wood on stressed trees.",
    doNow: ["Cut out affected twigs back to healthy wood, a few centimetres below any staining.", "Bin or burn the prunings.", "Clean your secateurs afterwards."],
    prevent: ["Remove dead wood regularly.", "Prune in late autumn to winter, cutting cleanly just above a bud."],
  },
  {
    id: "chlorosis", name: "Chlorosis (wrong soil or water)", icon: "🟡", kind: "Growing",
    signs: { "yellow-veins": 7, yellow: 3, "small-leaves": 1 },
    seasons: { Summer: 1.2, Spring: 1.1, Autumn: 0.8, Winter: 0.2 },
    summary: "Yellow leaves with green veins mean the tree can't take up iron, usually because the soil or tap water is too alkaline (limey).",
    doNow: ["Water with rainwater instead of hard tap water.", "Feed with a sequestered (chelated) iron tonic.", "For pots, repot into ericaceous (lime-free) compost in early spring."],
    prevent: ["Use ericaceous compost in pots.", "Collect rainwater for your maples."],
  },
  {
    id: "overfed", name: "Too much feed", icon: "🧪", kind: "Growing",
    signs: { fed: 4, crust: 5, "brown-edges": 2, wilting: 1 },
    seasons: { Spring: 1.1, Summer: 1.2, Autumn: 1, Winter: 1 },
    summary: "Strong fertiliser can burn roots, causing brown leaf edges and a white crust of salts on the soil.",
    doNow: ["Flush the pot: water slowly and heavily so lots of water runs through and washes the salts out.", "Stop feeding for the rest of the season."],
    prevent: ["Maples need little feed: one light, slow-release feed in spring is plenty.", "Never feed a dry or stressed tree."],
  },
  {
    id: "potbound", name: "Pot-bound", icon: "🪴", kind: "Growing",
    signs: { "roots-out": 6, "small-leaves": 3, "soil-dry": 1, "early-colour": 1 },
    containers: 2,
    summary: "The roots have filled the pot. Water runs straight through, the tree dries out fast, and growth slows with smaller leaves.",
    doNow: ["Repot in late winter or early spring, just as buds swell.", "Tease out circling roots and trim the thickest by up to a third.", "Move to a pot a few centimetres wider, with fresh free-draining mix."],
    prevent: ["Repot young trees every 2–3 years, older ones every 3–5."],
  },
  {
    id: "wind", name: "Wind damage", icon: "🌬️", kind: "Weather",
    signs: { torn: 6, "brown-edges": 2, "leaves-dry": 1 },
    seasons: { Spring: 1.2, Autumn: 1.2, Winter: 1, Summer: 1 },
    summary: "Strong or cold winds tear soft maple leaves and dry them out, often worst on the windward side.",
    doNow: ["Move pots somewhere sheltered.", "Water well, as wind dries leaves out.", "Leave damaged leaves on. New ones will replace them."],
    prevent: ["Plant or place maples out of exposed, windy spots: a hedge or fence makes a big difference."],
  },
  {
    id: "caterpillars", name: "Caterpillars", icon: "🐛", kind: "Pest",
    signs: { holes: 6, notches: 1 },
    seasons: { Spring: 1.4, Summer: 1.2, Autumn: 0.8, Winter: 0.1 },
    summary: "Holes chewed in leaves, or leaves rolled and webbed together with silk, often by tortrix moth caterpillars.",
    doNow: ["Pick off caterpillars, or squeeze rolled leaves to squash them.", "Damage is usually cosmetic, so sprays are rarely needed."],
    prevent: ["Birds love them, so a bird-friendly garden helps."],
  },
  {
    id: "animals", name: "Animal damage", icon: "🐿️", kind: "Pest",
    signs: { "bark-chewed": 7, dieback: 1 },
    summary: "Squirrels, rabbits and deer strip bark from maples, especially young trees. If the bark is stripped all the way round, the branch above will die.",
    doNow: ["Leave the wound alone: don't paint or seal it.", "Protect the trunk with a tree guard or wire mesh."],
    prevent: ["Use a spiral tree guard on young trees in the ground.", "Netting over small trees keeps deer and rabbits off."],
  },
  {
    id: "bark-crack", name: "Split bark (sun or frost)", icon: "🪵", kind: "Weather",
    signs: { "bark-split": 6, dieback: 1 },
    seasons: { Winter: 1.3, Spring: 1.2, Summer: 1, Autumn: 0.8 },
    summary: "Long cracks in the bark caused by bright winter sun warming the trunk, then a hard frost, or by strong summer sun on thin young bark.",
    doNow: ["Leave it alone. Don't seal or paint the wound, as trees heal better on their own.", "Cut any dead branches above the split back to living wood."],
    prevent: ["Shade the trunk of young trees, or wrap it in winter in exposed spots."],
  },
  {
    id: "rootstock", name: "Rootstock shoots / reversion", icon: "🌿", kind: "Growing",
    signs: { "odd-shoots": 7, "red-to-green": 1 },
    summary: "Most named maples are grafted onto a plain green maple. Shoots from below the graft (or plain green shoots on a variegated tree) grow faster and can take over.",
    doNow: ["Find where the shoot starts. If it's below the graft (a bump low on the trunk), cut it off flush.", "On variegated trees, cut all-green shoots back to where the variegated growth starts."],
    prevent: ["Check the base of grafted trees each spring and summer."],
  },
  {
    id: "bronzing", name: "Normal summer greening", icon: "✅", kind: "Normal",
    signs: { "red-to-green": 6 },
    seasons: { Summer: 1.5, Autumn: 1, Spring: 0.6, Winter: 0.1 },
    summary: "Many red maples (e.g. 'Atropurpureum', 'Shaina', and young leaves of many uprights) naturally fade to bronze-green in summer, especially in shade or heat. Not a sign of a problem.",
    doNow: ["Nothing to worry about. The colour usually returns in autumn."],
    prevent: ["More morning sun gives a deeper red, though too much afternoon sun risks scorch.", "Cultivars like 'Bloodgood' hold their red better through summer."],
  },
  {
    id: "seeds", name: "Seeds (samaras)", icon: "✅", kind: "Normal",
    signs: { seeds: 7 },
    seasons: { Summer: 1.3, Autumn: 1.3, Spring: 0.8, Winter: 0.4 },
    summary: "Pairs of winged seeds ('helicopters') are completely normal. They often start red and turn brown.",
    doNow: ["Nothing needed. You can snip them off for tidiness, or sow them for fun, though seedlings won't match the parent cultivar."],
    prevent: [],
  },
  {
    id: "autumn", name: "Normal autumn colour and leaf drop", icon: "✅", kind: "Normal",
    signs: { "early-colour": 3, "leaves-dry": 1, yellow: 1 },
    seasons: { Autumn: 3, Winter: 2, Summer: 0.1, Spring: 0.05 },
    summary: "Japanese maples change colour and drop their leaves every autumn. That's the show!",
    doNow: ["Enjoy it, and take photos for your gallery.", "Rake fallen leaves to stop diseases overwintering."],
    prevent: [],
  },
];

export interface Context {
  season: Season;
  planting?: Planting;
  tender?: boolean;
}

export interface Match {
  problem: Problem;
  score: number;
  matched: string[];
  confidence: "Most likely" | "Possible" | "Less likely";
}

export function diagnose(symptoms: string[], ctx: Context): Match[] {
  const chosen = new Set(symptoms);
  const results: Match[] = [];
  for (const p of PROBLEMS) {
    const matched = Object.keys(p.signs).filter((s) => chosen.has(s));
    if (!matched.length) continue;
    let score = matched.reduce((sum, s) => sum + p.signs[s], 0);
    // Symptoms that point elsewhere make this one a little less likely.
    const unexplained = symptoms.filter((s) => !(s in p.signs) && s !== "fed").length;
    score -= unexplained * 0.5;
    score *= p.seasons?.[ctx.season] ?? 1;
    if (ctx.planting === "Container" || ctx.planting === "Bonsai") score *= p.containers ?? 1;
    else if (ctx.planting === "In ground" && p.containers && p.containers > 1.5) score *= 0.4;
    if (p.tenderBoost && ctx.tender) score *= 1.3;
    if (score > 0.5) results.push({ problem: p, score, matched, confidence: "Possible" });
  }
  results.sort((a, b) => b.score - a.score);
  const top = results[0]?.score ?? 0;
  for (const r of results) {
    r.confidence = r.score >= top * 0.75 ? "Most likely" : r.score >= top * 0.4 ? "Possible" : "Less likely";
  }
  return results.slice(0, 4);
}

export const symptomLabel = (id: string) => SYMPTOMS.find((s) => s.id === id)?.label ?? id;
