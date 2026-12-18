export interface SwapGift {
  id: string;
  name: string;
  category: 'christmas' | 'spring';
  accent: string;
  emoji: string;
}

export interface DiceRule {
  face: number;
  title: string;
  description: string;
  action: 'left1' | 'right1' | 'left2' | 'right2' | 'across' | 'shuffle';
}

export interface PoemLine {
  text: string;
  passes: Array<'LEFT' | 'RIGHT'>;
}

export interface SwapPoem {
  id: string;
  title: string;
  subtitle: string;
  lines: PoemLine[];
}

export interface HiddenEgg {
  id: string;
  type: 'hard-boiled' | 'foil-chocolate' | 'fillable-plastic';
  typeLabel: string;
  title: string;
  spot: string;
  clue: string;
  surprise: string;
  xPercent: number;
  yPercent: number;
  shellColor: string;
  accentColor: string;
}

export interface HeritagePillar {
  index: string;
  title: string;
  summary: string;
}

export interface OriginEra {
  id: string;
  era: string;
  region: string;
  title: string;
  detail: string;
}

export interface GardenDecoy {
  id: string;
  spot: string;
  emptyNote: string;
  xPercent: number;
  yPercent: number;
}

export const DEFAULT_PLAYERS = ['CH. SRAVANI', 'Clara', 'Julian', 'Sofia', 'Marcus', 'Elena'];

export const SWAP_GIFTS: SwapGift[] = [
  { id: 'g1', name: 'Velvet Keepsake Box', category: 'christmas', accent: '#9E1B32', emoji: '🎁' },
  { id: 'g2', name: 'Gilded Truffle Egg', category: 'spring', accent: '#D4AF37', emoji: '🥚' },
  { id: 'g3', name: 'Spiced Cedar Parcel', category: 'christmas', accent: '#1E6B45', emoji: '🎄' },
  { id: 'g4', name: 'Champagne Foil Bunny', category: 'spring', accent: '#E6C27A', emoji: '🍫' },
  { id: 'g5', name: 'Crystal Snow Globe', category: 'christmas', accent: '#7A9E9F', emoji: '❄️' },
  { id: 'g6', name: 'Porcelain Surprise Egg', category: 'spring', accent: '#C87D55', emoji: '✨' },
  { id: 'g7', name: 'Crimson Ribbon Tin', category: 'christmas', accent: '#B92B3E', emoji: '🎀' },
  { id: 'g8', name: 'Spring Blossom Basket', category: 'spring', accent: '#3D8C61', emoji: '🧺' },
];

export const DICE_RULES: DiceRule[] = [
  {
    face: 1,
    title: 'Pass One Left',
    description: 'Every player passes their current gift one seat clockwise to the LEFT.',
    action: 'left1',
  },
  {
    face: 2,
    title: 'Pass One Right',
    description: 'Every player passes their current gift one seat counter-clockwise to the RIGHT.',
    action: 'right1',
  },
  {
    face: 3,
    title: 'Double Leap Left',
    description: 'Gifts travel two seats clockwise to the LEFT around the circle.',
    action: 'left2',
  },
  {
    face: 4,
    title: 'Across the Table',
    description: 'The active roller trades gifts directly with the player opposite them.',
    action: 'across',
  },
  {
    face: 5,
    title: 'Double Leap Right',
    description: 'Gifts glide two seats counter-clockwise to the RIGHT.',
    action: 'right2',
  },
  {
    face: 6,
    title: 'Grand Carousel',
    description: 'No stealing needed—every parcel rotates one extra turn in festive harmony.',
    action: 'shuffle',
  },
];

export const SWAP_POEMS: SwapPoem[] = [
  {
    id: 'midnight-sleigh',
    title: 'The Midnight Sleigh Delivery',
    subtitle: 'Pass your gift clockwise on LEFT and counter-clockwise on RIGHT',
    lines: [
      { text: 'Twas late Christmas Eve and the snow drifted light,', passes: [] },
      { text: 'While reindeer stood waiting just LEFT of the sleigh.', passes: ['LEFT'] },
      { text: 'Old Santa checked lists to be sure all was RIGHT,', passes: ['RIGHT'] },
      { text: 'Before he took off through the wintry night sky.', passes: [] },
      { text: 'He banked to the RIGHT past a steeple of gold,', passes: ['RIGHT'] },
      { text: 'Then banked to the LEFT where the pine forests grow.', passes: ['LEFT'] },
      { text: 'The elves on the LEFT held the ribbons up tight,', passes: ['LEFT'] },
      { text: 'While bells on the RIGHT rang a jubilant chime!', passes: ['RIGHT'] },
      { text: 'One quick swoop to the RIGHT down the chimney they flew,', passes: ['RIGHT'] },
      { text: 'And LEFT every parcel bright, gilded, and new!', passes: ['LEFT'] },
      { text: 'No stealing, no peeking—just laughter all night,', passes: [] },
      { text: 'Hold tight to the gift sitting RIGHT in your sight!', passes: ['RIGHT'] },
    ],
  },
  {
    id: 'spring-basket',
    title: 'The Great Spring Basket Chase',
    subtitle: 'A joyful spring-and-holiday swap poem with lively turns',
    lines: [
      { text: 'At dawn in the garden when dew sparkled bright,', passes: [] },
      { text: 'A basket of treasures sat LEFT of the gate.', passes: ['LEFT'] },
      { text: 'We tiptoed to the RIGHT past the hellebores white,', passes: ['RIGHT'] },
      { text: 'And spotted gold foil in the lantern’s soft light.', passes: [] },
      { text: 'Look LEFT by the fern! Look RIGHT by the stone!', passes: ['LEFT', 'RIGHT'] },
      { text: 'A chocolate egg shimmered RIGHT under the oak.', passes: ['RIGHT'] },
      { text: 'We passed baskets LEFT as the morning breeze blew,', passes: ['LEFT'] },
      { text: 'Then passed them back LEFT for a neighborly view.', passes: ['LEFT'] },
      { text: 'One final turn RIGHT as the church bells rang clear,', passes: ['RIGHT'] },
      { text: 'Your favorite surprise is now waiting right here!', passes: [] },
    ],
  },
];

export const HIDDEN_EGGS: HiddenEgg[] = [
  {
    id: 'egg-1',
    type: 'hard-boiled',
    typeLabel: 'Painted Hard-Boiled Egg',
    title: 'Botanical Emerald Shell',
    spot: 'Beside the Mossy Stone Lantern',
    clue: 'Not among the white blooms below, nor atop the stone roof—inspect the lantern’s carved mid-pedestal on the left path.',
    surprise: 'Dyed with spinach leaves & gold leaf—a classic symbol of spring renewal.',
    xPercent: 38,
    yPercent: 56,
    shellColor: '#1E6B45',
    accentColor: '#E6C27A',
  },
  {
    id: 'egg-2',
    type: 'foil-chocolate',
    typeLabel: 'Foil-Wrapped Chocolate',
    title: 'Champagne Hazelnut Truffle',
    spot: 'Tucked in the White Hellebores',
    clue: 'Ignore the dry ferns to the east; look low in the foreground-left where pale winter roses cluster beneath the lantern.',
    surprise: 'Rich dark praline wrapped in crinkled champagne-gold foil.',
    xPercent: 25,
    yPercent: 78,
    shellColor: '#D4AF37',
    accentColor: '#FFF4D8',
  },
  {
    id: 'egg-3',
    type: 'fillable-plastic',
    typeLabel: 'Fillable Surprise Egg',
    title: 'Burgundy Riddle Capsule',
    spot: 'Crown of the Hedge Archway',
    clue: 'Neither at ground level nor on the western wall—search high along the eastern stone archway framed by mist.',
    surprise: 'Inside: a golden ribbon scroll reading “Good fortune blooms this season!”',
    xPercent: 71,
    yPercent: 42,
    shellColor: '#8E182B',
    accentColor: '#F7E7CE',
  },
  {
    id: 'egg-4',
    type: 'hard-boiled',
    typeLabel: 'Painted Hard-Boiled Egg',
    title: 'Indigo & Gold Speckled Egg',
    spot: 'Along the Flagstone Walk',
    clue: 'Bypass the grass borders; check the lowest central stone slab where evening dampness catches the twilight glow.',
    surprise: 'Hand-marbled with natural blueberry dye and delicate gold flecks.',
    xPercent: 54,
    yPercent: 83,
    shellColor: '#2D4F6C',
    accentColor: '#E6C27A',
  },
  {
    id: 'egg-5',
    type: 'foil-chocolate',
    typeLabel: 'Foil-Wrapped Chocolate',
    title: 'Crimson Velvet Chocolate Egg',
    spot: 'Deep in the Left Boxwood Hedge',
    clue: 'Look midway up the far-left terraced hedge—higher than the flower bed, yet well below the stone wall.',
    surprise: 'Salted caramel chocolate hidden by attentive party hosts.',
    xPercent: 14,
    yPercent: 48,
    shellColor: '#9E1B32',
    accentColor: '#E6C27A',
  },
  {
    id: 'egg-6',
    type: 'fillable-plastic',
    typeLabel: 'Fillable Surprise Egg',
    title: 'Ivory Confetti Egg',
    spot: 'Beneath the Pink Magnolia Canopy',
    clue: 'Do not look down—the capsule rests in the upper-right blossoms near the manor’s pale boughs.',
    surprise: 'Filled with brass star tokens and a clue for the next backyard round.',
    xPercent: 86,
    yPercent: 27,
    shellColor: '#EAE0CC',
    accentColor: '#9E1B32',
  },
  {
    id: 'egg-7',
    type: 'hard-boiled',
    typeLabel: 'Painted Hard-Boiled Egg',
    title: 'Saffron Botanical Egg',
    spot: 'Tucked in the Right Hedge Border',
    clue: 'Skip the archway and the ground-corner ferns; inspect the middle-right evergreen hedge line.',
    surprise: 'Warm turmeric-dyed shell stamped with a pressed fern silhouette.',
    xPercent: 82,
    yPercent: 62,
    shellColor: '#C58B2B',
    accentColor: '#FFF4D8',
  },
  {
    id: 'egg-8',
    type: 'foil-chocolate',
    typeLabel: 'Foil-Wrapped Chocolate',
    title: 'Espresso Gold Foil Egg',
    spot: 'Resting on the Mossy Stone Wall',
    clue: 'The far upper-left holds two masonry ledges—only the outermost upper wall corner hides dark chocolate.',
    surprise: 'Silky roasted-espresso milk chocolate wrapped in gleaming foil.',
    xPercent: 8,
    yPercent: 24,
    shellColor: '#6A4E16',
    accentColor: '#FFF2CC',
  },
  {
    id: 'egg-9',
    type: 'fillable-plastic',
    typeLabel: 'Fillable Surprise Egg',
    title: 'Forest-Mint Keepsake Egg',
    spot: 'Center Meadow Hedge Curve',
    clue: 'Stand dead-center in the misty garden between the stone lantern and the distant archway.',
    surprise: 'Contains a miniature brass bell and a skip-one-chore voucher.',
    xPercent: 56,
    yPercent: 47,
    shellColor: '#2B7A56',
    accentColor: '#FFF4D8',
  },
  {
    id: 'egg-10',
    type: 'foil-chocolate',
    typeLabel: 'Foil-Wrapped Chocolate',
    title: 'Rose-Gold Praline Egg',
    spot: 'By the Lower Right Ferns',
    clue: 'The southernmost right corner has two fern clusters; only the farthest edge near the frame hides praline.',
    surprise: 'Smooth hazelnut gianduja wrapped in rose-champagne foil.',
    xPercent: 90,
    yPercent: 84,
    shellColor: '#B86B6B',
    accentColor: '#FFF4D8',
  },
  {
    id: 'egg-11',
    type: 'hard-boiled',
    typeLabel: 'Painted Hard-Boiled Egg',
    title: 'Terracotta Onion-Skin Egg',
    spot: 'Hidden Behind the Lantern Base',
    clue: 'Just below and slightly east of the lantern pillar—close enough to touch its cold stone shadow.',
    surprise: 'Traditional European onion-skin marbled amber shell.',
    xPercent: 44,
    yPercent: 68,
    shellColor: '#9C4227',
    accentColor: '#F7E7CE',
  },
  {
    id: 'egg-12',
    type: 'fillable-plastic',
    typeLabel: 'Fillable Surprise Egg',
    title: 'Grand Golden Egg',
    spot: 'Crown of the Stone Path Bend',
    clue: 'Neither on the central lawn nor on the far-right hedge—check where the curved flagstone bends right of center.',
    surprise: 'You found the Golden Egg! Winner of the Grand Spring Basket.',
    xPercent: 63,
    yPercent: 64,
    shellColor: '#E6C27A',
    accentColor: '#FFFFFF',
  },
];

export const DECOY_SPOTS: GardenDecoy[] = [
  {
    id: 'decoy-1',
    spot: 'Empty Robin’s Nest',
    emptyNote: 'Just woven moss and two blue feathers—no egg hidden here!',
    xPercent: 24,
    yPercent: 34,
  },
  {
    id: 'decoy-2',
    spot: 'Lantern Cap Roof',
    emptyNote: 'Only cold dew on the carved granite cap—check lower down.',
    xPercent: 37,
    yPercent: 42,
  },
  {
    id: 'decoy-3',
    spot: 'Weathered Clay Shard',
    emptyNote: 'A hollow shard of terracotta pretending to be an amber egg!',
    xPercent: 12,
    yPercent: 72,
  },
  {
    id: 'decoy-4',
    spot: 'Snail Shell Under Fern',
    emptyNote: 'False alarm—just a spiral garden snail resting in the shade.',
    xPercent: 76,
    yPercent: 78,
  },
  {
    id: 'decoy-5',
    spot: 'Fallen Magnolia Petal',
    emptyNote: 'Looks ivory from afar, but it is only a curled blossom petal.',
    xPercent: 74,
    yPercent: 24,
  },
  {
    id: 'decoy-6',
    spot: 'Dew-Spotted Toadstool',
    emptyNote: 'A pale woodland mushroom cap—clever camouflage, zero chocolate!',
    xPercent: 48,
    yPercent: 35,
  },
  {
    id: 'decoy-7',
    spot: 'Mossy Garden Pebble',
    emptyNote: 'Round and smooth, yet solid river stone all the way through.',
    xPercent: 34,
    yPercent: 86,
  },
  {
    id: 'decoy-8',
    spot: 'Ivy Wall Crevice',
    emptyNote: 'Nothing tucked inside this shadowy stone seam.',
    xPercent: 20,
    yPercent: 18,
  },
  {
    id: 'decoy-9',
    spot: 'Wrought-Iron Hedge Post',
    emptyNote: 'Only wet cobwebs catching the twilight mist.',
    xPercent: 92,
    yPercent: 46,
  },
  {
    id: 'decoy-10',
    spot: 'Center Lawn Clover Patch',
    emptyNote: 'Four-leaf clover luck, perhaps—but no hidden egg in this grass!',
    xPercent: 52,
    yPercent: 60,
  },
];

export const HERITAGE_PILLARS: HeritagePillar[] = [
  {
    index: '01',
    title: 'The Game',
    summary:
      'Adults hide real hard-boiled eggs, foil-wrapped chocolates, or fillable plastic eggs indoors or in a yard, and kids (or adults) hunt for them.',
  },
  {
    index: '02',
    title: 'Symbolism',
    summary:
      'Eggs represent new life, rebirth, and—in Christian tradition—the resurrection and the empty tomb, tying into the end of Lent.',
  },
  {
    index: '03',
    title: 'Origins',
    summary:
      'Historians trace organized hunts back to 16th-century Germany, with German immigrants spreading the tradition in North America and royal/Victorian-era customs helping popularize it in Britain.',
  },
  {
    index: '04',
    title: 'Current Popularity',
    summary:
      'People still run them every spring, from backyard games to community park events and clue-based hunts.',
  },
];

export const ORIGIN_ERAS: OriginEra[] = [
  {
    id: 'germany-16c',
    era: '16th Century',
    region: 'Germany',
    title: 'The Earliest Organized Hunts',
    detail:
      'Historians trace organized Easter egg hunts to 16th-century Germany, where Protestant families tucked painted eggs into gardens for children to discover at dawn—symbolizing rebirth and the joy following the end of Lent.',
  },
  {
    id: 'north-america',
    era: '18th – 19th Century',
    region: 'North America',
    title: 'German Immigrants Carry the Custom West',
    detail:
      'German settlers arriving in Pennsylvania and across North America brought along tales of the egg-laying hare and backyard hunts, blending folk storytelling with festive spring gatherings.',
  },
  {
    id: 'victorian-britain',
    era: 'Victorian Era',
    region: 'Britain',
    title: 'Royal & Victorian Popularization',
    detail:
      'In Britain, royal household traditions—including Queen Victoria’s own childhood hunts at Kensington—helped transform local spring egg customs into beloved family and estate celebrations.',
  },
  {
    id: 'modern-spring',
    era: 'Today',
    region: 'Worldwide',
    title: 'Backyards, Community Parks & Clue Hunts',
    detail:
      'Every spring, families and neighborhoods hide hard-boiled eggs, foil-wrapped chocolates, and fillable plastic capsules for playful hunts ranging from cozy living rooms to park-wide riddle trails.',
  },
];
