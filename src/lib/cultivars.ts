// Reference library of popular Japanese maple cultivars.
// Sizes are rough mature-size classes; real size varies a lot with climate,
// rootstock, container culture and pruning. Treat this as a starting point.

export type Group =
  | "Palmatum (upright)"
  | "Dissectum (lace-leaf)"
  | "Dwarf"
  | "Linearilobum (strap-leaf)"
  | "Variegated"
  | "Coloured bark"
  | "Japonicum (full moon)"
  | "Shirasawanum (full moon)";

export type Habit = "Upright" | "Weeping" | "Mounding" | "Spreading";
export type Size = "Dwarf" | "Small" | "Medium" | "Large";

export const SIZE_GUIDE: Record<Size, string> = {
  Dwarf: "under ~1.5 m",
  Small: "~1.5–3 m",
  Medium: "~3–6 m",
  Large: "over ~6 m",
};

export interface Cultivar {
  name: string;
  species: string;
  group: Group;
  habit: Habit;
  size: Size;
  spring: string;
  summer: string;
  autumn: string;
  winter?: string;
  notes: string;
}

const P = "Acer palmatum";
const PD = "Acer palmatum (Dissectum group)";
const PL = "Acer palmatum (Linearilobum group)";
const J = "Acer japonicum";
const S = "Acer shirasawanum";

export const CULTIVARS: Cultivar[] = [
  // Red / purple uprights
  { name: "Bloodgood", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Medium", spring: "Red-purple", summer: "Deep burgundy", autumn: "Crimson", notes: "A dependable classic that holds its dark colour well through summer." },
  { name: "Emperor I", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Medium", spring: "Red-purple", summer: "Deep red-purple", autumn: "Scarlet", notes: "Leafs out later than most, which helps it dodge late spring frosts." },
  { name: "Fireglow", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Bright red", summer: "Red, holds well", autumn: "Crimson", notes: "Compact red upright with good sun tolerance." },
  { name: "Trompenburg", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Medium", spring: "Deep purple-red", summer: "Purple, greening slightly", autumn: "Red", notes: "Distinctive lobes whose edges roll under, giving a finger-like look." },
  { name: "Atropurpureum", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Large", spring: "Purple-red", summer: "Bronze-purple to green", autumn: "Red", notes: "A name covering many red seedlings, so colour and vigour vary." },
  { name: "Shaina", species: P, group: "Dwarf", habit: "Mounding", size: "Dwarf", spring: "Bright red new growth", summer: "Maroon", autumn: "Red", notes: "Dense witches'-broom selection, excellent for containers." },

  // Green uprights famous for autumn colour
  { name: "Osakazuki", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Medium", spring: "Green, bronze tints", summer: "Green", autumn: "Intense scarlet", notes: "Often cited as one of the finest autumn reds of all." },
  { name: "Hogyoku", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Medium", spring: "Green", summer: "Green", autumn: "Pumpkin orange", notes: "Vigorous, heat-tolerant green maple with orange autumn colour." },
  { name: "Shishigashira", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Green", summer: "Dark green, crinkled", autumn: "Gold to orange-red", notes: "'Lion's head': small curled leaves tufted on stiff branches. A bonsai favourite." },
  { name: "Seiryu", species: PD, group: "Dissectum (lace-leaf)", habit: "Upright", size: "Medium", spring: "Bright green, red tips", summer: "Green", autumn: "Gold to crimson", notes: "Rare upright-growing dissectum with fine lacy leaves." },

  // Bright spring colour
  { name: "Katsura", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Orange-yellow", summer: "Green", autumn: "Orange-yellow", notes: "Small leaves and a glowing spring flush." },
  { name: "Orange Dream", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Yellow-orange", summer: "Chartreuse", autumn: "Gold-orange", notes: "Bright foliage; may scorch in strong afternoon sun." },
  { name: "Beni-maiko", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Fiery red", summer: "Pink-green to green", autumn: "Red", notes: "'Red-haired dancing girl': one of the brightest spring reds." },
  { name: "Deshojo", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Brilliant red", summer: "Green", autumn: "Orange-red", notes: "Classic spring-red maple, widely used for bonsai." },
  { name: "Shin-deshojo", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Brilliant scarlet", summer: "Green", autumn: "Orange-red", notes: "Selected for an even stronger spring red than 'Deshojo'." },

  // Variegated
  { name: "Ukigumo", species: P, group: "Variegated", habit: "Upright", size: "Small", spring: "Pink, white and green", summer: "White-speckled green", autumn: "Yellow-orange", notes: "'Floating clouds'. Needs shelter and afternoon shade." },
  { name: "Butterfly", species: P, group: "Variegated", habit: "Upright", size: "Small", spring: "Green with cream edges, pink tints", summer: "Grey-green with cream", autumn: "Pink to red margins", notes: "Small twisted leaves, dense twiggy habit." },
  { name: "Shirazz", species: P, group: "Variegated", habit: "Upright", size: "Small", spring: "Pink, cream and green", summer: "Green and cream", autumn: "Pink-red", notes: "Colourful variegated selection from New Zealand." },
  { name: "Geisha Gone Wild", species: P, group: "Variegated", habit: "Upright", size: "Small", spring: "Purple, pink and cream", summer: "Green-purple with cream", autumn: "Pink-orange", notes: "Bold multi-coloured variegation; best in light shade." },
  { name: "Peaches and Cream", species: P, group: "Variegated", habit: "Upright", size: "Small", spring: "Cream with green veins, red edges", summer: "Green", autumn: "Orange-red", notes: "Reticulated (vein-patterned) spring foliage." },
  { name: "Higasayama", species: P, group: "Variegated", habit: "Upright", size: "Small", spring: "Cream-pink unfurling leaves", summer: "Green with cream", autumn: "Yellow-orange", notes: "Buds open like little flowers before the leaves expand." },
  { name: "Filigree", species: PD, group: "Dissectum (lace-leaf)", habit: "Weeping", size: "Small", spring: "Pale green, cream flecks", summer: "Pale green with flecks", autumn: "Gold", notes: "Very fine lace leaves speckled cream. Protect from hot sun." },

  // Coloured bark
  { name: "Sango-kaku", species: P, group: "Coloured bark", habit: "Upright", size: "Medium", spring: "Yellow-green, red edges", summer: "Green", autumn: "Golden yellow", winter: "Coral-red stems", notes: "The 'coral bark maple'. Young stems glow red in winter." },
  { name: "Bihou", species: P, group: "Coloured bark", habit: "Upright", size: "Small", spring: "Yellow-green", summer: "Green", autumn: "Yellow", winter: "Yellow-orange stems", notes: "Golden winter bark, more compact than 'Sango-kaku'." },
  { name: "Beni-kawa", species: P, group: "Coloured bark", habit: "Upright", size: "Medium", spring: "Green", summer: "Green", autumn: "Gold", winter: "Salmon-red stems", notes: "Red-barked maple, often rated hardier than 'Sango-kaku'." },
  { name: "Aoyagi", species: P, group: "Coloured bark", habit: "Upright", size: "Medium", spring: "Bright green", summer: "Green", autumn: "Yellow", winter: "Pea-green stems", notes: "Green-barked counterpart to the coral bark maples." },
  { name: "Arakawa", species: P, group: "Coloured bark", habit: "Upright", size: "Medium", spring: "Green", summer: "Green", autumn: "Yellow-orange", winter: "Rough, corky bark", notes: "'Rough bark maple'. Bark textures with age, prized for bonsai." },

  // Dwarfs
  { name: "Mikawa-yatsubusa", species: P, group: "Dwarf", habit: "Mounding", size: "Dwarf", spring: "Green, red tints", summer: "Green", autumn: "Yellow-orange-red", notes: "Leaves stack in tight overlapping layers. Classic for bonsai." },
  { name: "Kamagata", species: P, group: "Dwarf", habit: "Upright", size: "Dwarf", spring: "Green, red edges", summer: "Green", autumn: "Orange, yellow and red", notes: "Small-leaved bushy dwarf, good in pots." },
  { name: "Coonara Pygmy", species: P, group: "Dwarf", habit: "Mounding", size: "Dwarf", spring: "Green, pink tints", summer: "Green", autumn: "Orange", notes: "Dense rounded dwarf from Australia." },
  { name: "Kotohime", species: P, group: "Dwarf", habit: "Upright", size: "Dwarf", spring: "Green, red-edged", summer: "Green", autumn: "Yellow-orange", notes: "Tiny leaves on an upright frame, ideal for small bonsai." },
  { name: "Little Princess", species: P, group: "Dwarf", habit: "Mounding", size: "Dwarf", spring: "Green with orange-red edges", summer: "Green", autumn: "Orange-yellow", notes: "Also sold as 'Mapi-no-machihime'." },

  // Dissectums
  { name: "Crimson Queen", species: PD, group: "Dissectum (lace-leaf)", habit: "Weeping", size: "Small", spring: "Red-purple", summer: "Red-purple, holds well", autumn: "Scarlet", notes: "Popular weeping red lace-leaf with good colour retention." },
  { name: "Tamukeyama", species: PD, group: "Dissectum (lace-leaf)", habit: "Weeping", size: "Small", spring: "Crimson", summer: "Deep purple-red", autumn: "Scarlet", notes: "Among the more sun-tolerant red dissectums." },
  { name: "Inaba-shidare", species: PD, group: "Dissectum (lace-leaf)", habit: "Weeping", size: "Small", spring: "Purple-red", summer: "Deep red", autumn: "Crimson", notes: "Vigorous red dissectum with slightly bolder leaves." },
  { name: "Red Dragon", species: PD, group: "Dissectum (lace-leaf)", habit: "Weeping", size: "Small", spring: "Burgundy", summer: "Deep red-purple", autumn: "Crimson", notes: "Selected for colour that holds without bronzing." },
  { name: "Garnet", species: PD, group: "Dissectum (lace-leaf)", habit: "Weeping", size: "Small", spring: "Orange-red", summer: "Garnet red", autumn: "Red-orange", notes: "Vigorous, slightly coarser lace leaf." },
  { name: "Orangeola", species: PD, group: "Dissectum (lace-leaf)", habit: "Weeping", size: "Small", spring: "Orange-red", summer: "Red-green", autumn: "Orange-red", notes: "Semi-upright dissectum that flushes orange with each growth spurt." },
  { name: "Waterfall", species: PD, group: "Dissectum (lace-leaf)", habit: "Weeping", size: "Small", spring: "Bright green", summer: "Green", autumn: "Gold, orange tints", notes: "Cascading green lace-leaf." },
  { name: "Viridis", species: PD, group: "Dissectum (lace-leaf)", habit: "Weeping", size: "Small", spring: "Light green", summer: "Green", autumn: "Gold to red", notes: "General name for green dissectums; seedlings vary." },

  // Weeping non-dissected / strap-leaf
  { name: "Ryusen", species: P, group: "Palmatum (upright)", habit: "Weeping", size: "Small", spring: "Green", summer: "Green", autumn: "Yellow-orange", notes: "Cascades straight down. Stake to the height you want it to fall from." },
  { name: "Koto-no-ito", species: PL, group: "Linearilobum (strap-leaf)", habit: "Upright", size: "Small", spring: "Green, red tinge", summer: "Green", autumn: "Yellow", notes: "'Harp strings': thin thread-like lobes." },
  { name: "Red Pygmy", species: PL, group: "Linearilobum (strap-leaf)", habit: "Upright", size: "Small", spring: "Red", summer: "Red to bronze-green", autumn: "Gold-orange", notes: "Narrow strap-like red leaves." },

  // Full moon maples
  { name: "Aconitifolium", species: J, group: "Japonicum (full moon)", habit: "Upright", size: "Medium", spring: "Green", summer: "Green, deeply cut", autumn: "Red, orange and purple", notes: "'Fernleaf full moon'. A spectacular autumn performer." },
  { name: "Vitifolium", species: J, group: "Japonicum (full moon)", habit: "Upright", size: "Medium", spring: "Green", summer: "Green, broad", autumn: "Brilliant red-orange", notes: "Large grape-like leaves." },
  { name: "Aureum", species: S, group: "Shirasawanum (full moon)", habit: "Upright", size: "Small", spring: "Golden yellow", summer: "Yellow-lime", autumn: "Orange-red", notes: "'Golden full moon'. Give it afternoon shade to avoid scorch." },
  { name: "Jordan", species: S, group: "Shirasawanum (full moon)", habit: "Upright", size: "Small", spring: "Yellow, red-tinged", summer: "Bright yellow", autumn: "Orange", notes: "Brighter, sun-tolerant golden full moon." },
  { name: "Autumn Moon", species: S, group: "Shirasawanum (full moon)", habit: "Upright", size: "Small", spring: "Orange-gold", summer: "Gold with orange tints", autumn: "Orange-red", notes: "Warm orange cast on golden leaves all season." },
];

export function findCultivar(name: string): Cultivar | undefined {
  const n = name.trim().toLowerCase().replace(/['‘’"]/g, "");
  return CULTIVARS.find((c) => c.name.toLowerCase() === n);
}

/** URL-friendly name: "Mikawa-yatsubusa" → "mikawa-yatsubusa", "Emperor I" → "emperor-i". */
export function cultivarSlug(name: string) {
  return name.toLowerCase().replace(/['‘’"]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function findBySlug(slug: string): Cultivar | undefined {
  return CULTIVARS.find((c) => cultivarSlug(c.name) === slug);
}

export const GROUPS: Group[] = [
  "Palmatum (upright)",
  "Dissectum (lace-leaf)",
  "Dwarf",
  "Variegated",
  "Coloured bark",
  "Linearilobum (strap-leaf)",
  "Japonicum (full moon)",
  "Shirasawanum (full moon)",
];

export const SPECIES_OPTIONS = [
  "Acer palmatum",
  "Acer palmatum (Dissectum group)",
  "Acer palmatum (Linearilobum group)",
  "Acer japonicum",
  "Acer shirasawanum",
  "Acer sieboldianum",
  "Acer pseudosieboldianum",
  "Acer circinatum",
  "Acer buergerianum",
  "Other",
];
