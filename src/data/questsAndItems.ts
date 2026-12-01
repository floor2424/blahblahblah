import type {
  EquipmentItem,
  IslandDefinition,
  PlayerSaveState,
  SideQuest,
  Spell,
  WorldCoord,
} from '../types/game';
import { getMissionsForTrack } from './curriculums';

export const ISLANDS: IslandDefinition[] = [
  {
    id: 'harbor',
    name: 'Syntaxia Harbor',
    subtitle: 'Sunlit Port of New Heroes',
    chapterUnlock: 1,
    bounds: { x: 110, y: 520, w: 480, h: 460 },
    spawnCoord: { x: 265, y: 760 },
    themeColor: '#65a30d',
    shoreColor: '#fde68a',
    accentColor: '#f59e0b',
    description: 'Bustling wooden docks, the Royal Armory Shop, Baker Pippin’s oven, and your Chapter 1 Mentor!',
  },
  {
    id: 'indentation-isle',
    name: 'Isle of Indentation',
    subtitle: 'Emerald Forest of Clean Loops',
    chapterUnlock: 2,
    bounds: { x: 690, y: 180, w: 470, h: 420 },
    spawnCoord: { x: 785, y: 420 },
    themeColor: '#16a34a',
    shoreColor: '#fef08a',
    accentColor: '#10b981',
    description: 'Ancient moss-covered rune circles where loops and safe borrows echo in harmony.',
  },
  {
    id: 'borrow-island',
    name: 'Borrow-Checker Island',
    subtitle: 'Amber Smithy & Volcano Cliffs',
    chapterUnlock: 3,
    bounds: { x: 1180, y: 690, w: 480, h: 450 },
    spawnCoord: { x: 1265, y: 860 },
    themeColor: '#ca8a04',
    shoreColor: '#fed7aa',
    accentColor: '#ea580c',
    description: 'Warm golden-stone anvils where lists, pattern matching, references, and vector compasses shine.',
  },
  {
    id: 'cpp-fortress',
    name: 'C++ Fortress',
    subtitle: 'Highland Granite Citadel',
    chapterUnlock: 4,
    bounds: { x: 1700, y: 170, w: 540, h: 430 },
    spawnCoord: { x: 1795, y: 410 },
    themeColor: '#475569',
    shoreColor: '#e2e8f0',
    accentColor: '#3b82f6',
    description: 'Towering battlements guarding master functions, vectors, classes, and structured AI scrolls.',
  },
  {
    id: 'astral-nexus',
    name: 'Astral Neural Nexus',
    subtitle: 'Sanctuary of Starlight & Throne of Glitches',
    chapterUnlock: 5,
    bounds: { x: 1810, y: 810, w: 480, h: 460 },
    spawnCoord: { x: 1940, y: 935 },
    themeColor: '#0d9488',
    shoreColor: '#fef9c3',
    accentColor: '#eab308',
    description: 'Golden celestial sanctuary where Malakor, The Bug King, guards the Crown of Syntaxia!',
  },
];

export const ARMOR_SHOP_COORD: WorldCoord = { x: 195, y: 615 };
export const BUG_KING_COORD: WorldCoord = { x: 2085, y: 1090 };

/** Bridges connecting adjacent islands so heroes can walk across water safely */
export interface BridgeSegment {
  id: string;
  from: WorldCoord;
  to: WorldCoord;
  width: number;
}

export const BRIDGES: BridgeSegment[] = [
  { id: 'bridge-1', from: { x: 565, y: 690 }, to: { x: 720, y: 465 }, width: 58 },
  { id: 'bridge-2', from: { x: 1135, y: 450 }, to: { x: 1225, y: 785 }, width: 58 },
  { id: 'bridge-3', from: { x: 1635, y: 815 }, to: { x: 1735, y: 455 }, width: 58 },
  { id: 'bridge-4', from: { x: 2045, y: 580 }, to: { x: 2045, y: 835 }, width: 62 },
];

/** Connected waypoint graph across all 5 islands & bridges for smooth pathfinding & golden breadcrumbs */
export interface WaypointNode {
  id: string;
  coord: WorldCoord;
  neighbors: string[];
}

export const WAYPOINT_GRAPH: WaypointNode[] = [
  // Harbor
  { id: 'h-center', coord: { x: 280, y: 750 }, neighbors: ['h-shop', 'h-baker', 'h-bounty', 'h-mentor'] },
  { id: 'h-shop', coord: { x: 205, y: 635 }, neighbors: ['h-center', 'h-bounty'] },
  { id: 'h-bounty', coord: { x: 350, y: 605 }, neighbors: ['h-shop', 'h-center', 'h-mentor'] },
  { id: 'h-baker', coord: { x: 230, y: 875 }, neighbors: ['h-center', 'h-mentor'] },
  { id: 'h-mentor', coord: { x: 390, y: 720 }, neighbors: ['h-center', 'h-bounty', 'h-baker', 'h-practice'] },
  { id: 'h-practice', coord: { x: 495, y: 720 }, neighbors: ['h-mentor', 'b1-start'] },
  { id: 'b1-start', coord: { x: 565, y: 690 }, neighbors: ['h-practice', 'b1-mid'] },
  { id: 'b1-mid', coord: { x: 642, y: 577 }, neighbors: ['b1-start', 'b1-end'] },
  { id: 'b1-end', coord: { x: 720, y: 465 }, neighbors: ['b1-mid', 'i2-entry'] },

  // Isle of Indentation
  { id: 'i2-entry', coord: { x: 785, y: 420 }, neighbors: ['b1-end', 'i2-side', 'i2-mentor'] },
  { id: 'i2-side', coord: { x: 830, y: 275 }, neighbors: ['i2-entry', 'i2-mentor'] },
  { id: 'i2-mentor', coord: { x: 920, y: 395 }, neighbors: ['i2-entry', 'i2-side', 'i2-practice'] },
  { id: 'i2-practice', coord: { x: 1045, y: 395 }, neighbors: ['i2-mentor', 'b2-start'] },
  { id: 'b2-start', coord: { x: 1135, y: 450 }, neighbors: ['i2-practice', 'b2-mid'] },
  { id: 'b2-mid', coord: { x: 1180, y: 617 }, neighbors: ['b2-start', 'b2-end'] },
  { id: 'b2-end', coord: { x: 1225, y: 785 }, neighbors: ['b2-mid', 'i3-entry'] },

  // Borrow-Checker Island
  { id: 'i3-entry', coord: { x: 1265, y: 860 }, neighbors: ['b2-end', 'i3-side', 'i3-mentor'] },
  { id: 'i3-side', coord: { x: 1320, y: 1040 }, neighbors: ['i3-entry', 'i3-mentor'] },
  { id: 'i3-mentor', coord: { x: 1410, y: 855 }, neighbors: ['i3-entry', 'i3-side', 'i3-practice'] },
  { id: 'i3-practice', coord: { x: 1540, y: 855 }, neighbors: ['i3-mentor', 'b3-start'] },
  { id: 'b3-start', coord: { x: 1635, y: 815 }, neighbors: ['i3-practice', 'b3-mid'] },
  { id: 'b3-mid', coord: { x: 1685, y: 635 }, neighbors: ['b3-start', 'b3-end'] },
  { id: 'b3-end', coord: { x: 1735, y: 455 }, neighbors: ['b3-mid', 'i4-entry'] },

  // C++ Fortress
  { id: 'i4-entry', coord: { x: 1795, y: 410 }, neighbors: ['b3-end', 'i4-side', 'i4-mentor'] },
  { id: 'i4-side', coord: { x: 1860, y: 260 }, neighbors: ['i4-entry', 'i4-mentor'] },
  { id: 'i4-mentor', coord: { x: 1965, y: 395 }, neighbors: ['i4-entry', 'i4-side', 'i4-practice', 'b4-start'] },
  { id: 'i4-practice', coord: { x: 2105, y: 395 }, neighbors: ['i4-mentor', 'b4-start'] },
  { id: 'b4-start', coord: { x: 2045, y: 580 }, neighbors: ['i4-mentor', 'i4-practice', 'b4-mid'] },
  { id: 'b4-mid', coord: { x: 2045, y: 708 }, neighbors: ['b4-start', 'b4-end'] },
  { id: 'b4-end', coord: { x: 2045, y: 835 }, neighbors: ['b4-mid', 'i5-entry'] },

  // Astral Neural Nexus
  { id: 'i5-entry', coord: { x: 1965, y: 935 }, neighbors: ['b4-end', 'i5-boss'] },
  { id: 'i5-boss', coord: { x: 2085, y: 1090 }, neighbors: ['i5-entry'] },
];

// ============================================================================
// 10 UNLOCKABLE SPELLS
// ============================================================================
export const SPELLS: Spell[] = [
  {
    id: 'apprentice-bolt',
    name: 'Apprentice Starbolt',
    track: 'universal',
    element: 'arcane',
    powerBonus: 10,
    description: 'Reliable golden bolt taught to every newly arrived hero at Syntaxia Harbor.',
    incantationHint: 'Clear values make bright bolts!',
    colorHex: '#f59e0b',
  },
  {
    id: 'spark-of-variables',
    name: 'Spark of Variables',
    track: 'python',
    element: 'flame',
    powerBonus: 18,
    description: 'Channels stored variable energy into a crackling emerald-gold fireball!',
    incantationHint: 'name = value fuels the flame!',
    colorHex: '#10b981',
  },
  {
    id: 'loop-tornado',
    name: 'Loop Tornado',
    track: 'universal',
    element: 'lightning',
    powerBonus: 24,
    description: 'Spins a multi-hit whirlwind that strikes stronger with every clean iteration!',
    incantationHint: 'Repeat with precision, never forever!',
    colorHex: '#06b6d4',
  },
  {
    id: 'serpents-fang',
    name: 'Serpent’s def Strike',
    track: 'python',
    element: 'arcane',
    powerBonus: 32,
    description: 'Summons the twin emerald serpents of reusable Python functions!',
    incantationHint: 'def + return strikes twice as hard!',
    colorHex: '#16a34a',
  },
  {
    id: 'iron-borrow-slam',
    name: 'Iron Borrow Slam',
    track: 'rust',
    element: 'iron',
    powerBonus: 20,
    description: 'Slams a molten anvil shield powered by Rust’s fearless `&` borrowing!',
    incantationHint: 'Lend with &, keep your strength!',
    colorHex: '#ea580c',
  },
  {
    id: 'pattern-match-prism',
    name: 'Pattern Match Prism',
    track: 'rust',
    element: 'starlight',
    powerBonus: 28,
    description: 'Splits light through every `match =>` branch so no monster can dodge!',
    incantationHint: 'Cover every case including _!',
    colorHex: '#f97316',
  },
  {
    id: 'pointer-pierce',
    name: 'Pointer & Reference Pierce',
    track: 'cpp',
    element: 'lightning',
    powerBonus: 22,
    description: 'Zero-copy sapphire lance that strikes straight at the monster’s memory address!',
    incantationHint: 'Seal with ; and strike with int&!',
    colorHex: '#2563eb',
  },
  {
    id: 'vector-volley',
    name: 'Dynamic Vector Volley',
    track: 'universal',
    element: 'iron',
    powerBonus: 30,
    description: 'Rains an entire array of enchanted arrows across the battlefield!',
    incantationHint: 'Lists, Vecs, and std::vectors unite!',
    colorHex: '#eab308',
  },
  {
    id: 'relu-sunburst',
    name: 'ReLU Sunburst',
    track: 'ai',
    element: 'flame',
    powerBonus: 24,
    description: 'Zeroes out all negative shadow energy and amplifies pure positive starlight!',
    incantationHint: 'max(0, x) banishes darkness!',
    colorHex: '#14b8a6',
  },
  {
    id: 'neural-nova',
    name: 'Astral Neural Nova',
    track: 'ai',
    element: 'starlight',
    powerBonus: 36,
    description: 'Aligns multi-layer tensor weights into a dazzling celestial supernova!',
    incantationHint: 'Aligned vectors shine as one!',
    colorHex: '#facc15',
  },
];

// ============================================================================
// 10 UNLOCKABLE ARMOR & WEAPON ITEMS (Visibly Equip on Hero!)
// ============================================================================
export const EQUIPMENT_ITEMS: EquipmentItem[] = [
  {
    id: 'oak-wand',
    name: 'Apprentice Oak Wand',
    slot: 'weapon',
    rarity: 'common',
    hpBonus: 0,
    powerBonus: 6,
    defenseBonus: 0,
    priceGold: 0,
    visualColor: '#92400e',
    secondaryColor: '#fcd34d',
    description: 'Carved from Syntaxia Harbor driftwood with a warm amber tip.',
  },
  {
    id: 'traveler-tunic',
    name: 'Harbor Initiate Tunic',
    slot: 'armor',
    rarity: 'common',
    hpBonus: 15,
    powerBonus: 0,
    defenseBonus: 3,
    priceGold: 0,
    visualColor: '#1d4ed8',
    secondaryColor: '#f59e0b',
    description: 'Sturdy woven tunic worn by young mages setting sail across the islands.',
  },
  {
    id: 'cap-of-focus',
    name: 'Pointed Cap of Focus',
    slot: 'hat',
    rarity: 'rare',
    hpBonus: 20,
    powerBonus: 8,
    defenseBonus: 2,
    priceGold: 90,
    visualColor: '#0f766e',
    secondaryColor: '#fbbf24',
    description: 'Keeps stray bugs out of your hair and sharpens variable memory!',
  },
  {
    id: 'serpent-scale-hood',
    name: 'Serpent Scale Hood',
    slot: 'hat',
    rarity: 'epic',
    hpBonus: 30,
    powerBonus: 12,
    defenseBonus: 4,
    priceGold: 150,
    visualColor: '#15803d',
    secondaryColor: '#fde047',
    description: 'Woven with emerald Python scales that shimmer during loop incantations.',
  },
  {
    id: 'bakers-golden-crown',
    name: 'Baker Pippin’s Golden Toque',
    slot: 'hat',
    rarity: 'epic',
    hpBonus: 35,
    powerBonus: 10,
    defenseBonus: 5,
    priceGold: 0,
    visualColor: '#fef3c7',
    secondaryColor: '#f59e0b',
    description: 'Rare Side-Quest reward! Smells faintly of warm cinnamon pies and boosts morale.',
  },
  {
    id: 'iron-ownership-shield',
    name: 'Iron Ownership Shield',
    slot: 'shield',
    rarity: 'rare',
    hpBonus: 30,
    powerBonus: 5,
    defenseBonus: 8,
    priceGold: 110,
    visualColor: '#c2410c',
    secondaryColor: '#fed7aa',
    description: 'Forged in the Ironbound Smithy—blocks memory leaks and monster claws alike!',
  },
  {
    id: 'amulet-of-cosine',
    name: 'Starlight Cosine Buckler',
    slot: 'shield',
    rarity: 'epic',
    hpBonus: 35,
    powerBonus: 14,
    defenseBonus: 7,
    priceGold: 160,
    visualColor: '#0d9488',
    secondaryColor: '#fef08a',
    description: 'Floating celestial star-shield that aligns perfectly to deflect enemy attacks.',
  },
  {
    id: 'cpp-runeblade',
    name: 'C++ Sapphire Runeblade',
    slot: 'weapon',
    rarity: 'rare',
    hpBonus: 10,
    powerBonus: 18,
    defenseBonus: 3,
    priceGold: 130,
    visualColor: '#2563eb',
    secondaryColor: '#fde047',
    description: 'High-speed knightly broadsword etched with gleaming golden semicolons.',
  },
  {
    id: 'ferris-claws-staff',
    name: 'Crimson Forge Greatstaff',
    slot: 'weapon',
    rarity: 'epic',
    hpBonus: 20,
    powerBonus: 24,
    defenseBonus: 4,
    priceGold: 180,
    visualColor: '#ea580c',
    secondaryColor: '#fef08a',
    description: 'Topped with an unbreakable amber crystal forged by Smith Ferron.',
  },
  {
    id: 'astrolabe-robe',
    name: 'Astrolabe Starweaver Robe',
    slot: 'armor',
    rarity: 'rare',
    hpBonus: 40,
    powerBonus: 12,
    defenseBonus: 6,
    priceGold: 140,
    visualColor: '#0f766e',
    secondaryColor: '#fbbf24',
    description: 'Embroidered with golden neural constellations that hum with arcane wisdom.',
  },
  {
    id: 'dragonplate-cuirass',
    name: 'Royal Dragonplate Armor',
    slot: 'armor',
    rarity: 'legendary',
    hpBonus: 65,
    powerBonus: 20,
    defenseBonus: 12,
    priceGold: 240,
    visualColor: '#b45309',
    secondaryColor: '#fef08a',
    description: 'Burnished gold-and-steel plate awarded to champions of C++ Fortress!',
  },
  {
    id: 'crown-of-syntaxia',
    name: 'Royal Crown of Syntaxia',
    slot: 'hat',
    rarity: 'legendary',
    hpBonus: 60,
    powerBonus: 25,
    defenseBonus: 10,
    priceGold: 0,
    visualColor: '#f59e0b',
    secondaryColor: '#fef9c3',
    description: 'Legendary crown reclaimed from Malakor, The Bug King! Marks a Grand Archmage.',
  },
];

// ============================================================================
// 5 SIDE QUESTS (Marked with Bright Blue `!` Bubbles on Villagers & Bounty Board!)
// ============================================================================
export const SIDE_QUESTS: SideQuest[] = [
  {
    id: 'sq-baker-pies',
    title: 'Baker Pippin’s Pie Counter',
    npcName: 'Baker Pippin',
    npcRole: 'Harbor Royal Pastry Chef',
    npcColor: '#d97706',
    islandId: 'harbor',
    coord: { x: 220, y: 880 },
    exclamationText: 'Count Pies!',
    storyIntro:
      'Oh crumbs! I baked 3 trays with 8 berry pies on each tray for the Harbor Festival, plus 6 extra apple tarts! Help me calculate the total!',
    question: {
      id: 'sq-1-q',
      type: 'multiple-choice',
      prompt: 'How many pies are on 3 trays of 8 pies, plus 6 extra tarts (`3 * 8 + 6`)?',
      options: ['30', '17', '24'],
      correctAnswer: '30',
      friendlyExplanation: 'Yum! `3 * 8` is `24`, plus `6` tarts equals `30` delicious pastries!',
    },
    codingMiniTask: {
      id: 'sq-1-code',
      title: 'Bake-Off Total Formula',
      storyPrompt: 'Set `pies = 3 * 8 + 6` (works in any language—add `;` if you like!) so Pippin’s chalkboard reads `30`.',
      goalBullet: 'Assign `30` (`3 * 8 + 6`) to `pies`.',
      starterCode: `pies = 3 * 8 + `,
      solutionCode: `pies = 3 * 8 + 6`,
      hints: ['Add `6` at the end so `3 * 8 + 6` equals `30`!'],
      testCases: [
        {
          id: 'sq-1-t1',
          description: 'pies equals 30',
          inputPreview: '3 trays × 8 + 6',
          expectedOutput: '30',
          validatorKey: 'sq_pies_30',
        },
      ],
    },
    rewards: {
      gold: 75,
      xp: 90,
      rewardItemId: 'bakers-golden-crown',
    },
  },
  {
    id: 'sq-harbor-bounty',
    title: 'Harbor Bounty: Lighthouse Signal',
    npcName: 'Harbor Bounty Board',
    npcRole: 'Town Requests & Rewards',
    npcColor: '#0284c7',
    islandId: 'harbor',
    coord: { x: 350, y: 585 },
    exclamationText: 'Bounty!',
    storyIntro:
      'NOTICE FROM ADMIRAL CORAL: The Harbor Lighthouse needs 4 mirror crystals shining at brightness 15 each (`60` lumens) so sky-ships can dock!',
    question: {
      id: 'sq-5-q',
      type: 'multiple-choice',
      prompt: 'Which expression calculates 4 mirrors multiplied by 15 brightness?',
      options: ['4 * 15', '4 + 15', '15 - 4'],
      correctAnswer: '4 * 15',
      friendlyExplanation: 'Aye aye! Multiplication `*` gives `60` bright lumens!',
    },
    codingMiniTask: {
      id: 'sq-5-code',
      title: 'Ignite the Harbor Beacon',
      storyPrompt: 'Set `lumens = 4 * 15` to light up the Harbor Lighthouse!',
      goalBullet: 'Set `lumens = 4 * 15` (`60`).',
      starterCode: `lumens = 4 * `,
      solutionCode: `lumens = 4 * 15`,
      hints: ['Type `15` after `4 * ` so `lumens` equals `60`!'],
      testCases: [
        {
          id: 'sq-5-t1',
          description: 'Beacon shines at 60 lumens',
          inputPreview: '4 * 15',
          expectedOutput: '60',
          validatorKey: 'sq_lumens_60',
        },
      ],
    },
    rewards: {
      gold: 65,
      xp: 80,
      rewardItemId: 'cap-of-focus',
    },
  },
  {
    id: 'sq-librarian-scrolls',
    title: 'Librarian Mira’s Scroll Sorter',
    npcName: 'Librarian Mira',
    npcRole: 'Keeper of Forest Lore',
    npcColor: '#0284c7',
    islandId: 'indentation-isle',
    coord: { x: 830, y: 265 },
    exclamationText: 'Lost Scrolls!',
    storyIntro:
      'Tree sprites mixed up my shelves! Shelf `[12, 18, 20]` holds 3 bundles of scrolls. Help me grab the total (`50`)!',
    question: {
      id: 'sq-2-q',
      type: 'multiple-choice',
      prompt: 'In `shelves = [12, 18, 20]`, what number sits at `shelves[1]` (the middle spot)?',
      options: ['18', '12', '20'],
      correctAnswer: '18',
      friendlyExplanation: 'Wonderful! Index `0` is `12`, so index `1` is `18`!',
    },
    codingMiniTask: {
      id: 'sq-2-code',
      title: 'Tally the Forest Shelves',
      storyPrompt: 'Add `12 + 18 + 20` inside `scrolls` so Mira’s catalog equals `50`!',
      goalBullet: 'Set `scrolls = 12 + 18 + 20`.',
      starterCode: `scrolls = 12 + 18 + `,
      solutionCode: `scrolls = 12 + 18 + 20`,
      hints: ['Finish the sum with `20` so `scrolls` equals `50`!'],
      testCases: [
        {
          id: 'sq-2-t1',
          description: 'scrolls equals 50',
          inputPreview: '12 + 18 + 20',
          expectedOutput: '50',
          validatorKey: 'sq_scrolls_50',
        },
      ],
    },
    rewards: {
      gold: 95,
      xp: 110,
      rewardItemId: 'serpent-scale-hood',
    },
  },
  {
    id: 'sq-greta-shields',
    title: 'Blacksmith Greta’s Shield Alloy',
    npcName: 'Blacksmith Greta',
    npcRole: 'Master Armorer',
    npcColor: '#ea580c',
    islandId: 'borrow-island',
    coord: { x: 1320, y: 1045 },
    exclamationText: 'Forge Help!',
    storyIntro:
      'Hail, hero! To temper an unbreakable shield, my furnace must clamp negative drafts to `0` and boost heat `45` by `2` (`90` degrees)!',
    question: {
      id: 'sq-3-q',
      type: 'multiple-choice',
      prompt: 'If `heat = 45`, what does `heat * 2` produce?',
      options: ['90', '47', '452'],
      correctAnswer: '90',
      friendlyExplanation: 'Clang-clang! `45 * 2` gives `90` blazing forge degrees!',
    },
    codingMiniTask: {
      id: 'sq-3-code',
      title: 'Temper the Shield Alloy',
      storyPrompt: 'Set `alloy = 45 * 2` so Greta’s anvil rings at `90`!',
      goalBullet: 'Compute `alloy = 45 * 2`.',
      starterCode: `alloy = 45 * `,
      solutionCode: `alloy = 45 * 2`,
      hints: ['Write `2` after `45 * `!'],
      testCases: [
        {
          id: 'sq-3-t1',
          description: 'alloy equals 90',
          inputPreview: '45 * 2',
          expectedOutput: '90',
          validatorKey: 'sq_alloy_90',
        },
      ],
    },
    rewards: {
      gold: 115,
      xp: 130,
      rewardItemId: 'iron-ownership-shield',
    },
  },
  {
    id: 'sq-captain-vance',
    title: 'Captain Vance’s Drawbridge Gear',
    npcName: 'Captain Vance',
    npcRole: 'Fortress Watchman',
    npcColor: '#2563eb',
    islandId: 'cpp-fortress',
    coord: { x: 1860, y: 255 },
    exclamationText: 'Stuck Gear!',
    storyIntro:
      'The Sky-Bridge gears need exact torque! Multiply `gears = 7` by `torque = 12` (`84`) so pilgrims can cross toward the Astral Nexus!',
    question: {
      id: 'sq-4-q',
      type: 'multiple-choice',
      prompt: 'What is `7 * 12`?',
      options: ['84', '72', '96'],
      correctAnswer: '84',
      friendlyExplanation: 'Spot on, Knight! `7 * 12` is `84`!',
    },
    codingMiniTask: {
      id: 'sq-4-code',
      title: 'Calibrate the Sky-Bridge Torque',
      storyPrompt: 'Set `bridge_power = 7 * 12` (`84`)!',
      goalBullet: 'Set `bridge_power = 7 * 12`.',
      starterCode: `bridge_power = 7 * `,
      solutionCode: `bridge_power = 7 * 12`,
      hints: ['Complete the line as `bridge_power = 7 * 12`!'],
      testCases: [
        {
          id: 'sq-4-t1',
          description: 'bridge_power equals 84',
          inputPreview: '7 * 12',
          expectedOutput: '84',
          validatorKey: 'sq_bridge_84',
        },
      ],
    },
    rewards: {
      gold: 135,
      xp: 150,
      rewardItemId: 'ferris-claws-staff',
    },
  },
];

// ============================================================================
// DYNAMIC MAIN QUESTLINE ENGINE ("Impossible-to-Get-Lost" Active Target Resolver!)
// ============================================================================
export interface ActiveQuestDirective {
  stepNumber: number;
  totalSteps: number;
  chapterNumber: number;
  headline: string;
  subInstruction: string;
  islandId: IslandDefinition['id'];
  islandName: string;
  targetCoord: WorldCoord;
  targetType: 'learn' | 'practice' | 'boss' | 'victory';
  missionPairId?: string;
}

export function resolveActiveMainQuest(state: PlayerSaveState): ActiveQuestDirective {
  const track = state.activeTrack;
  const missions = getMissionsForTrack(track);
  const progress = state.trackProgress[track];
  const totalSteps = missions.length * 2 + 1; // 4 Learn + 4 Practice + 1 Final Boss = 9 clear steps!

  for (let i = 0; i < missions.length; i++) {
    const m = missions[i];
    const island = ISLANDS.find((isl) => isl.id === m.islandId) || ISLANDS[0];

    if (!progress.completedLearningIds.includes(m.id)) {
      return {
        stepNumber: i * 2 + 1,
        totalSteps,
        chapterNumber: m.chapterIndex,
        headline: `Step ${i * 2 + 1}: Talk to ${m.mentorName} to learn ${m.conceptBadge.split('• ')[1]}`,
        subInstruction: `Visit ${island.name} and read the "${m.learningTitle}" scroll!`,
        islandId: m.islandId,
        islandName: island.name,
        targetCoord: m.mentorCoord,
        targetType: 'learn',
        missionPairId: m.id,
      };
    }

    if (!progress.completedPracticeIds.includes(m.id)) {
      return {
        stepNumber: i * 2 + 2,
        totalSteps,
        chapterNumber: m.chapterIndex,
        headline: `Step ${i * 2 + 2}: Complete "${m.practiceTitle}" vs ${m.monster.name}!`,
        subInstruction: `Tap the glowing Practice Pillar right next to ${m.mentorName} on ${island.name}!`,
        islandId: m.islandId,
        islandName: island.name,
        targetCoord: m.practiceCoord,
        targetType: 'practice',
        missionPairId: m.id,
      };
    }
  }

  if (!state.defeatedBugKing) {
    return {
      stepNumber: totalSteps,
      totalSteps,
      chapterNumber: 5,
      headline: `Final Step: Defeat Malakor, The Bug King at Astral Neural Nexus!`,
      subInstruction: `Cross the Sky-Bridge south to Astral Neural Nexus and reclaim the Crown of Syntaxia!`,
      islandId: 'astral-nexus',
      islandName: 'Astral Neural Nexus',
      targetCoord: BUG_KING_COORD,
      targetType: 'boss',
    };
  }

  return {
    stepNumber: totalSteps,
    totalSteps,
    chapterNumber: 5,
    headline: `Grand Champion! Try another Track or complete Villager Side Quests!`,
    subInstruction: `Click "Switch Track" in the top bar to master Python, Rust, C++, and AI!`,
    islandId: 'harbor',
    islandName: 'Syntaxia Harbor',
    targetCoord: ARMOR_SHOP_COORD,
    targetType: 'victory',
  };
}

/** Shortest-path A* / BFS over WAYPOINT_GRAPH so Golden Breadcrumbs & Click-to-Walk follow safe bridges! */
export function computeSafeWaypointPath(start: WorldCoord, goal: WorldCoord): WorldCoord[] {
  const dist = (a: WorldCoord, b: WorldCoord) => Math.hypot(a.x - b.x, a.y - b.y);

  // If very close on the same island, go straight there!
  if (dist(start, goal) <= 185) {
    return [start, goal];
  }

  // Find nearest start & goal graph nodes
  let startNode = WAYPOINT_GRAPH[0];
  let goalNode = WAYPOINT_GRAPH[0];
  let minStartD = Infinity;
  let minGoalD = Infinity;

  for (const node of WAYPOINT_GRAPH) {
    const ds = dist(start, node.coord);
    if (ds < minStartD) {
      minStartD = ds;
      startNode = node;
    }
    const dg = dist(goal, node.coord);
    if (dg < minGoalD) {
      minGoalD = dg;
      goalNode = node;
    }
  }

  if (startNode.id === goalNode.id) {
    return [start, startNode.coord, goal];
  }

  // Dijkstra shortest path over WAYPOINT_GRAPH
  const nodeMap = new Map(WAYPOINT_GRAPH.map((n) => [n.id, n]));
  const bestCost = new Map<string, number>();
  const parent = new Map<string, string | null>();
  const visited = new Set<string>();

  for (const n of WAYPOINT_GRAPH) {
    bestCost.set(n.id, Infinity);
  }
  bestCost.set(startNode.id, 0);
  parent.set(startNode.id, null);

  while (visited.size < WAYPOINT_GRAPH.length) {
    let currId: string | null = null;
    let currDist = Infinity;
    for (const [id, d] of bestCost.entries()) {
      if (!visited.has(id) && d < currDist) {
        currDist = d;
        currId = id;
      }
    }
    if (!currId || currId === goalNode.id) break;
    visited.add(currId);

    const curr = nodeMap.get(currId)!;
    for (const nextId of curr.neighbors) {
      if (visited.has(nextId)) continue;
      const next = nodeMap.get(nextId);
      if (!next) continue;
      const alt = currDist + dist(curr.coord, next.coord);
      if (alt < (bestCost.get(nextId) ?? Infinity)) {
        bestCost.set(nextId, alt);
        parent.set(nextId, currId);
      }
    }
  }

  const chain: WorldCoord[] = [];
  let cursor: string | null = goalNode.id;
  while (cursor) {
    const n = nodeMap.get(cursor);
    if (n) chain.unshift(n.coord);
    cursor = parent.get(cursor) ?? null;
  }

  return [start, ...chain, goal];
}

/** Checks whether a world coordinate `(x, y)` lies on walkable island land or a wooden bridge */
export function isWalkableWorldPoint(pt: WorldCoord): boolean {
  for (const isl of ISLANDS) {
    const pad = 22;
    if (
      pt.x >= isl.bounds.x + pad &&
      pt.x <= isl.bounds.x + isl.bounds.w - pad &&
      pt.y >= isl.bounds.y + pad &&
      pt.y <= isl.bounds.y + isl.bounds.h - pad
    ) {
      return true;
    }
  }
  // Check distance to bridge line segments
  for (const br of BRIDGES) {
    const dx = br.to.x - br.from.x;
    const dy = br.to.y - br.from.y;
    const lenSq = dx * dx + dy * dy;
    const t = Math.max(0, Math.min(1, ((pt.x - br.from.x) * dx + (pt.y - br.from.y) * dy) / lenSq));
    const projX = br.from.x + t * dx;
    const projY = br.from.y + t * dy;
    if (Math.hypot(pt.x - projX, pt.y - projY) <= br.width * 0.58) {
      return true;
    }
  }
  return false;
}

export function computeHeroStats(state: PlayerSaveState) {
  let maxHp = 100 + (state.level - 1) * 15;
  let spellPower = 22 + (state.level - 1) * 4;
  let defense = 4 + (state.level - 1) * 2;

  Object.values(state.equipped).forEach((itemId) => {
    if (!itemId) return;
    const item = EQUIPMENT_ITEMS.find((it) => it.id === itemId);
    if (item) {
      maxHp += item.hpBonus;
      spellPower += item.powerBonus;
      defense += item.defenseBonus;
    }
  });

  const activeSpell = SPELLS.find((s) => s.id === state.selectedSpellId) || SPELLS[0];
  spellPower += activeSpell.powerBonus;

  return { maxHp, spellPower, defense, activeSpell };
}
