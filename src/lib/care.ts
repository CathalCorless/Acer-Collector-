import type { CareType, Season } from "./types";

export const CARE_TYPES: CareType[] = [
  "Watering",
  "Fertilizing",
  "Pruning",
  "Repotting",
  "Pest / disease",
  "Spraying",
  "Grafting",
  "Protection",
  "Observation",
  "Other",
];

export const CARE_ICON: Record<CareType, string> = {
  Watering: "💧",
  Fertilizing: "🌱",
  Pruning: "✂️",
  Repotting: "🪴",
  "Pest / disease": "🐛",
  Spraying: "🧴",
  Grafting: "🔗",
  Protection: "🛡️",
  Observation: "👁️",
  Other: "📝",
};

/** General seasonal guidance for Japanese maples. Adjust for your own climate. */
export const SEASONAL_TIPS: Record<Season, string[]> = {
  Winter: [
    "Structural pruning is easiest while dormant, when you can see the branches clearly.",
    "Protect container roots from hard freezes: group pots, mulch, or move them into an unheated shelter.",
    "Late winter, as buds begin to swell, is the classic window for grafting and repotting.",
  ],
  Spring: [
    "Repot container trees at bud swell or early leaf-out, before the leaves fully harden.",
    "Watch frost forecasts. Tender new leaves burn easily, so cover trees or move pots inside on cold nights.",
    "Check new shoots for aphids.",
    "If you feed, use a light, balanced, slow-release fertilizer once the leaves have opened.",
  ],
  Summer: [
    "Keep containers evenly moist. Small pots can need water daily in heat.",
    "Give variegated, golden and lace-leaf cultivars afternoon shade to prevent leaf scorch.",
    "Light thinning and shaping cuts can be done once spring growth has hardened off.",
    "Stop fertilizing by midsummer so growth hardens off before winter.",
  ],
  Autumn: [
    "Photograph each tree at peak colour for your seasonal gallery.",
    "Autumn is a good time to plant in the ground while the soil is still warm.",
    "Clear fallen leaves from pots and beds to reduce overwintering disease.",
    "Avoid high-nitrogen feeding now. It pushes soft growth that frost will damage.",
  ],
};
