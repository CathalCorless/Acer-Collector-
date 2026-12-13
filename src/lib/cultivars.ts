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

  // More cultivars (added Dec 2026)
  { name: "Moonfire", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Deep purple-red", summer: "Purple-red, holds well", autumn: "Crimson", notes: "Rich, dark colour that lasts well into summer." },
  { name: "Nuresagi", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Medium", spring: "Black-purple", summer: "Dark purple", autumn: "Red", notes: "One of the darkest-leaved uprights; the name means 'wet heron'." },
  { name: "Oshio-beni", species: P, group: "Palmatum (upright)", habit: "Spreading", size: "Medium", spring: "Orange-red", summer: "Bronze-green", autumn: "Scarlet", notes: "An old cultivar with glowing orange-red spring growth." },
  { name: "Sherwood Flame", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Red-purple", summer: "Burgundy, holds well", autumn: "Red", notes: "Rounded red upright that keeps its colour in summer." },
  { name: "Twombly's Red Sentinel", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Red-purple", summer: "Red-purple", autumn: "Crimson", notes: "Narrow, columnar shape. Useful where space is tight." },
  { name: "Sumi-nagashi", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Medium", spring: "Purple-red", summer: "Dark purple-red", autumn: "Crimson", notes: "Vigorous dark red upright with long lobes." },
  { name: "Hessei", species: P, group: "Palmatum (upright)", habit: "Spreading", size: "Medium", spring: "Purple-red", summer: "Deep burgundy", autumn: "Crimson", notes: "Wide-spreading red maple with deeply cut leaves." },
  { name: "Oregon Sunset", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Bright red", summer: "Red to bronze", autumn: "Scarlet", notes: "Compact red upright, good for pots." },
  { name: "Nomura", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Medium", spring: "Purple-red", summer: "Purple", autumn: "Red", notes: "One of the oldest red Japanese maples in cultivation." },
  { name: "Shojo-nomura", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Medium", spring: "Orange-red", summer: "Red-purple", autumn: "Crimson", notes: "Bright spring colour that deepens through the season." },
  { name: "Yezo-nishiki", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Medium", spring: "Purple-red", summer: "Purple-red to bronze", autumn: "Crimson", notes: "Hardy, reliable red upright." },
  { name: "Yugure", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Medium", spring: "Purple-red", summer: "Bronze-purple", autumn: "Red", notes: "'Twilight': soft purple tones through summer." },
  { name: "Tsukushigata", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Medium", spring: "Purple-black", summer: "Deep purple", autumn: "Red", notes: "Very dark leaves with contrasting green seeds." },
  { name: "Inazuma", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Medium", spring: "Purple-red", summer: "Purple with green tinge", autumn: "Crimson", notes: "'Lightning': crinkled, deeply cut red leaves." },
  { name: "Burgundy Lace", species: P, group: "Palmatum (upright)", habit: "Spreading", size: "Small", spring: "Burgundy", summer: "Burgundy to bronze", autumn: "Red", notes: "Finely divided (but not lace-leaf) burgundy leaves on a wide shrub." },
  { name: "Purple Ghost", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Purple with dark veins", summer: "Purple-green", autumn: "Red", notes: "Reticulated leaves: paler blades with dark veins in spring." },
  { name: "Bonfire", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Bright red", summer: "Red to bronze-green", autumn: "Orange-red", notes: "Fiery spring growth on a compact upright." },
  { name: "Kurenai-jishi", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Dwarf", spring: "Red, crinkled", summer: "Bronze-green", autumn: "Red", notes: "Red 'lion's head': small curled leaves tufted along stiff stems." },
  { name: "Corallinum", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Shrimp-pink", summer: "Green", autumn: "Red-orange", notes: "Very slow, with some of the brightest pink spring leaves of all." },
  { name: "Chishio", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Bright red", summer: "Green", autumn: "Red", notes: "'Blood': vivid red spring flush, then green." },
  { name: "Seigai", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Bright red", summer: "Green", autumn: "Orange-red", notes: "Startling red new growth in spring." },
  { name: "Akane", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Orange-pink", summer: "Yellow-green", autumn: "Golden yellow", notes: "Glowing orange-pink spring leaves. Give it light shade." },
  { name: "Wilson's Pink Dwarf", species: P, group: "Dwarf", habit: "Mounding", size: "Dwarf", spring: "Pink-red", summer: "Green", autumn: "Orange-red", notes: "Small, bushy maple with pink new growth. Ideal for pots." },
  { name: "Beni-hime", species: P, group: "Dwarf", habit: "Mounding", size: "Dwarf", spring: "Bright red", summer: "Red-green", autumn: "Red", notes: "Tiny red leaves on a very slow, compact bush." },
  { name: "Jerre Schwartz", species: P, group: "Dwarf", habit: "Mounding", size: "Dwarf", spring: "Pink-red", summer: "Green, red edges", autumn: "Red-orange", notes: "Small, dense maple with bright spring growth." },
  { name: "Ruby Stars", species: P, group: "Dwarf", habit: "Upright", size: "Dwarf", spring: "Bright red", summer: "Green", autumn: "Red", notes: "Little star-shaped leaves that open bright red." },
  { name: "Amber Ghost", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Orange-amber with dark veins", summer: "Green, red-tinged", autumn: "Red-orange", notes: "Reticulated 'ghost' maple. Afternoon shade keeps it fresh." },
  { name: "Summer Gold", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Golden yellow", summer: "Yellow-green", autumn: "Golden orange", notes: "Bright golden foliage that holds well into summer. Give it light afternoon shade." },
  { name: "Mizuho-beni", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Yellow-green", summer: "Green", autumn: "Golden yellow", notes: "Fresh spring colour and clear yellow autumn tones." },
  { name: "Ukon", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Medium", spring: "Yellow-green", summer: "Lime green", autumn: "Golden yellow", winter: "Green stems", notes: "Bright lime leaves on green-barked branches." },
  { name: "Lemon Lime Lace", species: PD, group: "Dissectum (lace-leaf)", habit: "Weeping", size: "Small", spring: "Lime green", summer: "Lime green", autumn: "Golden yellow", notes: "Lace-leaf with bright lime-green foliage." },
  { name: "Moonrise", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Orange-red", summer: "Yellow", autumn: "Orange-red", notes: "New growth opens orange-red, then turns yellow." },
  { name: "Ichigyoji", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Medium", spring: "Green", summer: "Green", autumn: "Golden yellow to orange", notes: "Grown mainly for its glowing yellow-orange autumn colour." },
  { name: "Omurayama", species: P, group: "Palmatum (upright)", habit: "Weeping", size: "Medium", spring: "Green", summer: "Green", autumn: "Orange-red", notes: "Cascading green maple with fiery autumn colour." },
  { name: "Glowing Embers", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Medium", spring: "Green", summer: "Green", autumn: "Orange, red and yellow", notes: "Vigorous and tough, with a mix of autumn colours." },
  { name: "Fall Fiesta", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Medium", spring: "Green", summer: "Green", autumn: "Orange, red and yellow", notes: "Reliable multicoloured autumn display." },
  { name: "Okushimo", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Green, curled", summer: "Green", autumn: "Golden yellow", notes: "Stiff upright with small, cupped leaves." },
  { name: "Ryusei", species: P, group: "Palmatum (upright)", habit: "Weeping", size: "Small", spring: "Green", summer: "Green", autumn: "Yellow", notes: "Strongly weeping green maple; stake to the height you want." },
  { name: "Shishio", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Bright red", summer: "Green", autumn: "Orange-red", notes: "Bright red new growth on a compact shrub." },
  { name: "Tsuma-gaki", species: P, group: "Palmatum (upright)", habit: "Spreading", size: "Small", spring: "Yellow-green with red tips", summer: "Green", autumn: "Red-orange", notes: "Spring leaves look dipped in red at the tips." },
  { name: "Japanese Sunrise", species: P, group: "Coloured bark", habit: "Upright", size: "Small", spring: "Yellow-green", summer: "Green", autumn: "Golden yellow", winter: "Orange-red stems", notes: "Bright orange-red winter stems." },
  { name: "Winter Flame", species: P, group: "Coloured bark", habit: "Upright", size: "Small", spring: "Yellow-green", summer: "Green", autumn: "Golden yellow", winter: "Coral-red stems", notes: "Compact coral bark maple, good in pots." },
  { name: "Fjellheim", species: P, group: "Coloured bark", habit: "Upright", size: "Small", spring: "Yellow-green, red edges", summer: "Green", autumn: "Golden yellow", winter: "Coral-red stems", notes: "Compact sport of 'Sango-kaku'." },
  { name: "Eddisbury", species: P, group: "Coloured bark", habit: "Upright", size: "Medium", spring: "Yellow-green", summer: "Green", autumn: "Yellow", winter: "Coral-red stems", notes: "Coral bark maple with especially strong winter colour." },
  { name: "Nishiki-gawa", species: P, group: "Coloured bark", habit: "Upright", size: "Medium", spring: "Green", summer: "Green", autumn: "Yellow-orange", winter: "Rough, corky bark", notes: "'Pine bark maple': rough bark that develops with age. Popular for bonsai." },
  { name: "Ibo-nishiki", species: P, group: "Coloured bark", habit: "Upright", size: "Small", spring: "Green", summer: "Green", autumn: "Yellow-orange", winter: "Rough, corky bark", notes: "Rough-barked maple, slower than 'Arakawa'." },
  { name: "Seiun-kaku", species: P, group: "Coloured bark", habit: "Upright", size: "Dwarf", spring: "Yellow-green", summer: "Green", autumn: "Yellow", winter: "Coral-red stems", notes: "Very small coral bark maple." },
  { name: "Kiyohime", species: P, group: "Dwarf", habit: "Mounding", size: "Dwarf", spring: "Green, red edges", summer: "Green", autumn: "Yellow-orange", notes: "Classic dwarf with a flat-topped, spreading shape." },
  { name: "Kashima", species: P, group: "Dwarf", habit: "Mounding", size: "Dwarf", spring: "Green", summer: "Green", autumn: "Yellow", notes: "Dense little bush, good for pots and bonsai." },
  { name: "Sharp's Pygmy", species: P, group: "Dwarf", habit: "Mounding", size: "Dwarf", spring: "Green", summer: "Green", autumn: "Orange-red", notes: "Tiny leaves on a dense, rounded dwarf." },
  { name: "Murasaki-kiyohime", species: P, group: "Dwarf", habit: "Mounding", size: "Dwarf", spring: "Green with purple edges", summer: "Green", autumn: "Yellow-orange", notes: "Like 'Kiyohime' but with purple-edged spring leaves." },
  { name: "Mapi-no-machihime", species: P, group: "Dwarf", habit: "Mounding", size: "Dwarf", spring: "Green, red edges", summer: "Green", autumn: "Orange-red", notes: "Small, dense and colourful in spring." },
  { name: "Tsuchigumo", species: P, group: "Dwarf", habit: "Mounding", size: "Dwarf", spring: "Green, crinkled", summer: "Green", autumn: "Orange-red", notes: "Very compact with crinkled leaves." },
  { name: "Hime-tsuma-gaki", species: P, group: "Dwarf", habit: "Mounding", size: "Dwarf", spring: "Green with red tips", summer: "Green", autumn: "Orange", notes: "Dwarf 'Tsuma-gaki' with red-tipped spring leaves." },
  { name: "Skeeter's Broom", species: P, group: "Dwarf", habit: "Upright", size: "Dwarf", spring: "Red-purple", summer: "Red-purple", autumn: "Crimson", notes: "Dense, upright red dwarf from a witches' broom." },
  { name: "Pixie", species: P, group: "Dwarf", habit: "Mounding", size: "Dwarf", spring: "Red-purple", summer: "Burgundy", autumn: "Red", notes: "Compact red dwarf, ideal for small pots." },
  { name: "Rhode Island Red", species: P, group: "Dwarf", habit: "Upright", size: "Dwarf", spring: "Red", summer: "Red-purple", autumn: "Red", notes: "Slow, compact red maple." },
  { name: "Goshiki-kotohime", species: P, group: "Variegated", habit: "Mounding", size: "Dwarf", spring: "Pink, cream and green", summer: "Green with cream", autumn: "Yellow-orange", notes: "Tiny variegated leaves. Very slow; protect from hot sun." },
  { name: "Beni-schichihenge", species: P, group: "Variegated", habit: "Upright", size: "Small", spring: "Pink, orange and cream margins", summer: "Blue-green with white", autumn: "Orange", notes: "Striking pink-edged variegated leaves. Needs shelter from hot sun." },
  { name: "Taylor", species: P, group: "Variegated", habit: "Upright", size: "Small", spring: "Pink, cream and green", summer: "Cream and green", autumn: "Orange-red", notes: "Bright pink spring variegation." },
  { name: "Kagiri-nishiki", species: P, group: "Variegated", habit: "Upright", size: "Small", spring: "Pink-white margins", summer: "Green with cream edges", autumn: "Rose-red", notes: "Also sold as 'Roseomarginatum'. Leaves edged pink and cream." },
  { name: "Asahi-zuru", species: P, group: "Variegated", habit: "Spreading", size: "Medium", spring: "Green, white and pink", summer: "Green with white", autumn: "Orange-red", notes: "Vigorous variegated maple; leaves vary from all-green to mostly white." },
  { name: "Oridono-nishiki", species: P, group: "Variegated", habit: "Upright", size: "Medium", spring: "Pink, white and green", summer: "Green with cream", autumn: "Orange-red", notes: "Variable pink and cream variegation." },
  { name: "Shigitatsu-sawa", species: P, group: "Variegated", habit: "Upright", size: "Small", spring: "Pale green with dark veins (reticulated)", summer: "Green", autumn: "Red", notes: "Reticulated leaves: pale blades with darker green veins." },
  { name: "Aka Shigitatsu-sawa", species: P, group: "Variegated", habit: "Upright", size: "Small", spring: "Pink-red with green veins (reticulated)", summer: "Green", autumn: "Red", notes: "Spring leaves netted pink-red and green. Shade in the afternoon." },
  { name: "Kasagi-yama", species: P, group: "Variegated", habit: "Upright", size: "Small", spring: "Red with dark veins (reticulated)", summer: "Green-bronze", autumn: "Red", notes: "Unusual reticulated red spring leaves." },
  { name: "Toyama-nishiki", species: PD, group: "Variegated", habit: "Weeping", size: "Small", spring: "Purple with pink-white", summer: "Purple-green", autumn: "Red", notes: "Rare variegated lace-leaf." },
  { name: "Hana-matoi", species: PD, group: "Variegated", habit: "Weeping", size: "Small", spring: "Red with pink-white", summer: "Bronze with pink", autumn: "Red", notes: "Variegated lace-leaf with pink and white markings." },
  { name: "Ever Red", species: PD, group: "Dissectum (lace-leaf)", habit: "Weeping", size: "Small", spring: "Purple-red", summer: "Dark red", autumn: "Scarlet", notes: "Also called 'Dissectum Nigrum'. Silvery hairs on new leaves." },
  { name: "Red Filigree Lace", species: PD, group: "Dissectum (lace-leaf)", habit: "Weeping", size: "Small", spring: "Deep purple-red", summer: "Burgundy", autumn: "Crimson", notes: "Exceptionally fine, thread-like leaves. Slow." },
  { name: "Emerald Lace", species: PD, group: "Dissectum (lace-leaf)", habit: "Weeping", size: "Small", spring: "Green", summer: "Green", autumn: "Orange-red", notes: "Fresh green lace-leaf with good autumn colour." },
  { name: "Ornatum", species: PD, group: "Dissectum (lace-leaf)", habit: "Weeping", size: "Small", spring: "Bronze-red", summer: "Bronze-green", autumn: "Red-orange", notes: "Old, reliable red-bronze lace-leaf." },
  { name: "Baldsmith", species: PD, group: "Dissectum (lace-leaf)", habit: "Weeping", size: "Small", spring: "Orange-red", summer: "Green with orange edges", autumn: "Red-orange", notes: "Warm orange-red spring tones on a lace-leaf." },
  { name: "Sekimori", species: PD, group: "Dissectum (lace-leaf)", habit: "Weeping", size: "Small", spring: "Green", summer: "Green", autumn: "Golden yellow", winter: "Green stems with white stripes", notes: "Lace-leaf with striped green bark." },
  { name: "Velvet Viking", species: PD, group: "Dissectum (lace-leaf)", habit: "Weeping", size: "Small", spring: "Purple-black", summer: "Deep purple", autumn: "Red", notes: "One of the darkest lace-leaves." },
  { name: "Raraflora", species: PD, group: "Dissectum (lace-leaf)", habit: "Spreading", size: "Small", spring: "Red-green", summer: "Green with red edges", autumn: "Red-orange", notes: "Wide, layered lace-leaf with bold texture." },
  { name: "Kiri-nishiki", species: PD, group: "Dissectum (lace-leaf)", habit: "Weeping", size: "Small", spring: "Green", summer: "Green", autumn: "Orange-red", notes: "Strongly cascading green lace-leaf." },
  { name: "Stella Rossa", species: PD, group: "Dissectum (lace-leaf)", habit: "Weeping", size: "Small", spring: "Bright red", summer: "Red-purple", autumn: "Red", notes: "Red lace-leaf that holds its colour well." },
  { name: "Germaine's Gyration", species: PD, group: "Dissectum (lace-leaf)", habit: "Spreading", size: "Small", spring: "Green", summer: "Green", autumn: "Orange-yellow", notes: "Vigorous green lace-leaf with twisting branches." },
  { name: "Green Mist", species: PD, group: "Dissectum (lace-leaf)", habit: "Weeping", size: "Small", spring: "Green", summer: "Green", autumn: "Golden yellow", notes: "Soft, feathery green lace-leaf." },
  { name: "Beni-otake", species: PL, group: "Linearilobum (strap-leaf)", habit: "Upright", size: "Small", spring: "Red-purple", summer: "Bronze-red", autumn: "Crimson", notes: "'Red bamboo': long, narrow red lobes on an upright shrub." },
  { name: "Pung Kil", species: PL, group: "Linearilobum (strap-leaf)", habit: "Upright", size: "Small", spring: "Red", summer: "Red-bronze", autumn: "Red", notes: "Thin, strap-like red leaves." },
  { name: "Villa Taranto", species: PL, group: "Linearilobum (strap-leaf)", habit: "Spreading", size: "Small", spring: "Purple-red", summer: "Bronze-green", autumn: "Golden yellow", notes: "Graceful strap-leaf with soft colour changes." },
  { name: "Shinobuga-oka", species: PL, group: "Linearilobum (strap-leaf)", habit: "Upright", size: "Small", spring: "Green", summer: "Green", autumn: "Yellow", notes: "Green strap-leaf, light and airy." },
  { name: "Atrolineare", species: PL, group: "Linearilobum (strap-leaf)", habit: "Upright", size: "Small", spring: "Purple", summer: "Purple-bronze", autumn: "Red", notes: "Dark purple narrow lobes." },
  { name: "Green Cascade", species: J, group: "Japonicum (full moon)", habit: "Weeping", size: "Small", spring: "Green", summer: "Green", autumn: "Orange-red", notes: "Weeping full moon maple with fern-like leaves." },
  { name: "O-isami", species: J, group: "Japonicum (full moon)", habit: "Upright", size: "Medium", spring: "Green", summer: "Green", autumn: "Orange-red", notes: "Large, rounded leaves with strong autumn colour." },
  { name: "Palmatifolium", species: S, group: "Shirasawanum (full moon)", habit: "Upright", size: "Medium", spring: "Green", summer: "Green", autumn: "Golden orange", notes: "Green full moon type with deeply cut leaves." },
  { name: "Sazanami", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Medium", spring: "Orange-red", summer: "Green", autumn: "Golden yellow", notes: "'Ripples': crinkled leaves with bright spring growth." },
  { name: "Orido-nishiki", species: P, group: "Variegated", habit: "Upright", size: "Medium", spring: "Pink, white and green", summer: "Green with cream", autumn: "Orange-red", notes: "Colourful variegated upright." },
  { name: "Hupp's Dwarf", species: P, group: "Dwarf", habit: "Mounding", size: "Dwarf", spring: "Green", summer: "Green", autumn: "Yellow-orange", notes: "Very compact dwarf, popular for bonsai." },
  { name: "Iijima-sunago", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Medium", spring: "Red-purple", summer: "Purple-green with fine speckles", autumn: "Red-orange", notes: "Large tree with subtle speckled leaves and rich autumn colour." },
  { name: "Matsugae", species: P, group: "Variegated", habit: "Spreading", size: "Small", spring: "Pink-red and white", summer: "Green with white", autumn: "Red", notes: "Old variegated cultivar with irregular markings." },
  { name: "Beni-tsukasa", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Peach-pink", summer: "Green-bronze", autumn: "Orange-red", notes: "Soft peach-pink spring leaves. Best with afternoon shade." },
  { name: "Ki-hachijo", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Medium", spring: "Yellow-green", summer: "Green", autumn: "Golden yellow", notes: "Grown for its clear golden autumn colour." },
  { name: "Kinshi", species: PL, group: "Linearilobum (strap-leaf)", habit: "Spreading", size: "Small", spring: "Green, thread-like", summer: "Green", autumn: "Golden yellow", notes: "'Golden threads': very fine lobes and a golden autumn." },
  { name: "Hagoromo", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Green, feather-like", summer: "Green", autumn: "Orange-yellow", notes: "'Feathered robe': leaflets seem to sprout straight from the stems." },
  { name: "Beni-komachi", species: P, group: "Dwarf", habit: "Mounding", size: "Dwarf", spring: "Bright red", summer: "Green-bronze", autumn: "Red", notes: "'Red beauty': tiny, bright red spring leaves." },
  { name: "Sode-nishiki", species: P, group: "Dwarf", habit: "Mounding", size: "Dwarf", spring: "Yellow-green", summer: "Green", autumn: "Golden yellow", notes: "Dense little bush with neat leaves." },
  { name: "Peve Multicolor", species: P, group: "Variegated", habit: "Upright", size: "Small", spring: "Pink, white and green", summer: "Green with white", autumn: "Orange-red", notes: "Colourful variegation. Shelter from hot sun." },
  { name: "Hanami-nishiki", species: P, group: "Dwarf", habit: "Mounding", size: "Dwarf", spring: "Orange-red tips", summer: "Green", autumn: "Orange-red", notes: "Tiny dwarf with colourful leaf tips in spring." },
  { name: "Lionheart", species: PD, group: "Dissectum (lace-leaf)", habit: "Upright", size: "Small", spring: "Purple-red", summer: "Burgundy", autumn: "Crimson", notes: "Lace-leaf that grows upright before arching over." },
  { name: "Starfish", species: P, group: "Palmatum (upright)", habit: "Upright", size: "Small", spring: "Red-green", summer: "Green", autumn: "Orange-red", notes: "Narrow, star-like lobes on an upright shrub." },
  { name: "Ryuzu", species: P, group: "Dwarf", habit: "Mounding", size: "Dwarf", spring: "Green", summer: "Green", autumn: "Yellow", notes: "Very slow, dense dwarf for small pots and bonsai." },
];

export function findCultivar(name: string): Cultivar | undefined {
  const clean = (s: string) => s.trim().toLowerCase().replace(/['‘’"]/g, "").replace(/\s+/g, " ");
  const n = clean(name);
  return CULTIVARS.find((c) => clean(c.name) === n);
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
