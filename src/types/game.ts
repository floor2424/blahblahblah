export type CurriculumTrack = 'python' | 'rust' | 'cpp' | 'ai';

export type PetId = 'byte-owl' | 'ferris-crab' | 'cpp-dragon' | 'tensor-sprite';

export type EquipmentSlot = 'hat' | 'armor' | 'weapon' | 'shield';

export type IslandId =
  | 'harbor'
  | 'indentation-isle'
  | 'borrow-island'
  | 'cpp-fortress'
  | 'astral-nexus';

export interface WorldCoord {
  x: number;
  y: number;
}

export interface AvatarConfig {
  hairStyle: 'spiky' | 'braids' | 'mage-bob' | 'crown-curls';
  hairColor: string;
  skinTone: string;
  robeColor: string;
  petId: PetId;
}

export interface PetMetadata {
  id: PetId;
  name: string;
  title: string;
  favoriteTrack: CurriculumTrack;
  emoji: string;
  primaryColor: string;
  accentColor: string;
  description: string;
  idleTips: string[];
}

export interface TrackMetadata {
  id: CurriculumTrack;
  name: string;
  orderTitle: string;
  tagline: string;
  voiceOverIntro: string;
  badgeEmoji: string;
  primaryHex: string;
  secondaryHex: string;
  lightBgHex: string;
  skillsSummary: string[];
  recommendedPet: PetId;
}

export interface LessonSlide {
  title: string;
  storyText: string;
  codeExample: string;
  codeCaption: string;
  mentorTip: string;
}

export interface WarmupQuestion {
  id: string;
  type: 'multiple-choice' | 'fill-blank';
  prompt: string;
  codeSnippet?: string;
  options?: string[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  friendlyExplanation: string;
}

export interface CodeTestCase {
  id: string;
  description: string;
  inputPreview: string;
  expectedOutput: string;
  /** Used by our browser code runner to evaluate student code deterministically */
  validatorKey: string;
}

export interface PracticeChallenge {
  id: string;
  title: string;
  storyPrompt: string;
  goalBullet: string;
  starterCode: string;
  solutionCode: string;
  hints: string[];
  requiredTokens?: string[];
  testCases: CodeTestCase[];
}

export interface MonsterSpec {
  id: string;
  name: string;
  title: string;
  maxHp: number;
  attackPower: number;
  appearance:
    | 'slime'
    | 'goblin'
    | 'mimic'
    | 'beetle'
    | 'phantom'
    | 'wyvern'
    | 'golem'
    | 'wisp'
    | 'dragon'
    | 'bug-king';
  primaryColor: string;
  secondaryColor: string;
  taunt: string;
  defeatLine: string;
}

export interface MissionPair {
  id: string;
  track: CurriculumTrack;
  chapterIndex: number; // 1..4
  islandId: IslandId;
  learningTitle: string;
  practiceTitle: string;
  mentorName: string;
  mentorRole: string;
  mentorColor: string;
  mentorCoord: WorldCoord;
  practiceCoord: WorldCoord;
  conceptBadge: string;
  slides: LessonSlide[];
  warmups: WarmupQuestion[];
  challenges: PracticeChallenge[];
  monster: MonsterSpec;
  rewards: {
    xp: number;
    gold: number;
    unlockSpellId: string;
    unlockItemId: string;
  };
}

export interface MainQuestStep {
  id: string;
  chapter: number; // 1..5
  title: string;
  islandId: IslandId;
  descriptionByTrack: Record<CurriculumTrack, string>;
  phase: 'learn' | 'practice' | 'boss';
  getTargetCoord: (track: CurriculumTrack) => WorldCoord;
}

export interface SideQuest {
  id: string;
  title: string;
  npcName: string;
  npcRole: string;
  npcColor: string;
  islandId: IslandId;
  coord: WorldCoord;
  exclamationText: string;
  storyIntro: string;
  question: WarmupQuestion;
  codingMiniTask: PracticeChallenge;
  rewards: {
    gold: number;
    xp: number;
    rewardItemId: string;
  };
}

export interface Spell {
  id: string;
  name: string;
  track: CurriculumTrack | 'universal';
  element: 'arcane' | 'flame' | 'iron' | 'lightning' | 'starlight';
  powerBonus: number;
  description: string;
  incantationHint: string;
  colorHex: string;
}

export interface EquipmentItem {
  id: string;
  name: string;
  slot: EquipmentSlot;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  hpBonus: number;
  powerBonus: number;
  defenseBonus: number;
  priceGold: number; // 0 if quest-only or starter, >0 if also purchasable in shop
  visualColor: string;
  secondaryColor: string;
  description: string;
}

export interface IslandDefinition {
  id: IslandId;
  name: string;
  subtitle: string;
  chapterUnlock: number; // 1 = unlocked at start
  bounds: { x: number; y: number; w: number; h: number };
  spawnCoord: WorldCoord;
  themeColor: string;
  shoreColor: string;
  accentColor: string;
  description: string;
}

export interface PlayerProgressByTrack {
  completedLearningIds: string[];
  completedPracticeIds: string[];
}

export interface PlayerSaveState {
  username: string;
  isDemo: boolean;
  avatar: AvatarConfig;
  activeTrack: CurriculumTrack;
  level: number;
  xp: number;
  gold: number;
  position: WorldCoord;
  currentIsland: IslandId;
  trackProgress: Record<CurriculumTrack, PlayerProgressByTrack>;
  completedSideQuestIds: string[];
  defeatedBugKing: boolean;
  unlockedSpellIds: string[];
  selectedSpellId: string;
  unlockedItemIds: string[];
  equipped: Record<EquipmentSlot, string | null>;
}

export interface ValidationResult {
  passed: boolean;
  friendlyMessage: string;
  testResults: {
    description: string;
    inputPreview: string;
    expected: string;
    actual: string;
    passed: boolean;
  }[];
  compilerTip?: string;
}
