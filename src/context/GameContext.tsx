import confetti from 'canvas-confetti';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { MISSION_PAIRS, PETS, TRACKS } from '../data/curriculums';
import {
  EQUIPMENT_ITEMS,
  ISLANDS,
  SIDE_QUESTS,
  SPELLS,
  resolveActiveMainQuest,
} from '../data/questsAndItems';
import type {
  AvatarConfig,
  CurriculumTrack,
  IslandId,
  MissionPair,
  PlayerSaveState,
  SideQuest,
  WorldCoord,
} from '../types/game';

interface StoredAccount {
  password: string;
  save: PlayerSaveState;
}

export interface RewardToastData {
  title: string;
  subtitle: string;
  xp: number;
  gold: number;
  unlockedSpellName?: string;
  unlockedItemName?: string;
}

interface GameContextValue {
  player: PlayerSaveState | null;
  menuSelectedTrack: CurriculumTrack;
  setMenuSelectedTrack: (track: CurriculumTrack) => void;
  quickPlayDemo: (track?: CurriculumTrack) => void;
  signUpHero: (username: string, password: string, avatar: AvatarConfig, track: CurriculumTrack) => { ok: boolean; error?: string };
  loginHero: (username: string, password: string, overrideTrack?: CurriculumTrack) => { ok: boolean; error?: string };
  logoutToMenu: () => void;
  switchTrack: (track: CurriculumTrack) => void;
  updatePosition: (pos: WorldCoord, island?: IslandId) => void;
  autoWalkTarget: WorldCoord | null;
  setAutoWalkTarget: (coord: WorldCoord | null) => void;
  guidePulseTick: number;
  triggerGuideMe: () => void;
  fastTravelTo: (coord: WorldCoord, islandId: IslandId, label?: string) => void;

  // Modals
  activeLearningMission: MissionPair | null;
  openLearningMission: (mission: MissionPair) => void;
  closeLearningMission: () => void;
  completeLearningMission: (missionId: string) => void;

  activePracticeMission: MissionPair | null;
  isBossBattleOpen: boolean;
  openPracticeMission: (mission: MissionPair) => void;
  openBossBattle: () => void;
  closeBattleArena: () => void;
  completePracticeMission: (missionId: string) => void;
  completeBossBattle: () => void;

  activeSideQuest: SideQuest | null;
  openSideQuest: (sq: SideQuest) => void;
  closeSideQuest: () => void;
  completeSideQuest: (sqId: string) => void;

  isArmoryOpen: boolean;
  setIsArmoryOpen: (open: boolean) => void;
  isWorldMapOpen: boolean;
  setIsWorldMapOpen: (open: boolean) => void;

  equipItem: (itemId: string) => void;
  buyShopItem: (itemId: string) => { ok: boolean; message: string };
  selectSpell: (spellId: string) => void;

  petSpeech: string;
  sayAsPet: (msg: string) => void;
  rewardToast: RewardToastData | null;
  dismissRewardToast: () => void;
}

const ACCOUNTS_KEY = 'syntaxia_accounts_v1';
const ACTIVE_SAVE_KEY = 'syntaxia_active_hero_v1';

const GameContext = createContext<GameContextValue | null>(null);

function createFreshSave(
  username: string,
  avatar: AvatarConfig,
  track: CurriculumTrack,
  isDemo: boolean
): PlayerSaveState {
  return {
    username,
    isDemo,
    avatar,
    activeTrack: track,
    level: 1,
    xp: 0,
    gold: 100,
    position: { x: 265, y: 760 },
    currentIsland: 'harbor',
    trackProgress: {
      python: { completedLearningIds: [], completedPracticeIds: [] },
      rust: { completedLearningIds: [], completedPracticeIds: [] },
      cpp: { completedLearningIds: [], completedPracticeIds: [] },
      ai: { completedLearningIds: [], completedPracticeIds: [] },
    },
    completedSideQuestIds: [],
    defeatedBugKing: false,
    unlockedSpellIds: ['apprentice-bolt'],
    selectedSpellId: 'apprentice-bolt',
    unlockedItemIds: ['oak-wand', 'traveler-tunic'],
    equipped: {
      hat: null,
      armor: 'traveler-tunic',
      weapon: 'oak-wand',
      shield: null,
    },
  };
}

import { playSfx } from '../utils/soundEffects';

function fireVictoryConfetti() {
  playSfx('victory');
  try {
    confetti({
      particleCount: 85,
      spread: 75,
      origin: { y: 0.6 },
      colors: ['#fbbf24', '#10b981', '#38bdf8', '#f97316', '#fde047'],
    });
  } catch {
    // Ignore in headless environments without canvas support
  }
}

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [menuSelectedTrack, setMenuSelectedTrack] = useState<CurriculumTrack>('python');
  const [player, setPlayer] = useState<PlayerSaveState | null>(() => {
    try {
      const raw = localStorage.getItem(ACTIVE_SAVE_KEY);
      if (raw) return JSON.parse(raw) as PlayerSaveState;
    } catch {
      // ignore corrupted storage
    }
    return null;
  });

  const [autoWalkTarget, setAutoWalkTarget] = useState<WorldCoord | null>(null);
  const [guidePulseTick, setGuidePulseTick] = useState<number>(0);

  const [activeLearningMission, setActiveLearningMission] = useState<MissionPair | null>(null);
  const [activePracticeMission, setActivePracticeMission] = useState<MissionPair | null>(null);
  const [isBossBattleOpen, setIsBossBattleOpen] = useState(false);
  const [activeSideQuest, setActiveSideQuest] = useState<SideQuest | null>(null);
  const [isArmoryOpen, setIsArmoryOpen] = useState(false);
  const [isWorldMapOpen, setIsWorldMapOpen] = useState(false);

  const [petSpeech, setPetSpeech] = useState<string>(
    'Welcome to Syntaxia Harbor! Click "Guide Me!" or follow the golden arrow at your feet!'
  );
  const [rewardToast, setRewardToast] = useState<RewardToastData | null>(null);

  // Persist active save & sync named accounts in localStorage
  useEffect(() => {
    if (!player) return;
    try {
      localStorage.setItem(ACTIVE_SAVE_KEY, JSON.stringify(player));
      if (!player.isDemo) {
        const rawAcc = localStorage.getItem(ACCOUNTS_KEY);
        const accounts: Record<string, StoredAccount> = rawAcc ? JSON.parse(rawAcc) : {};
        const key = player.username.toLowerCase();
        if (accounts[key]) {
          accounts[key].save = player;
          localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
        }
      }
    } catch {
      // ignore quota errors
    }
  }, [player]);

  // Friendly idle mentor guidance if player pauses for 18s without modals open
  useEffect(() => {
    if (
      !player ||
      activeLearningMission ||
      activePracticeMission ||
      isBossBattleOpen ||
      activeSideQuest ||
      isArmoryOpen ||
      isWorldMapOpen
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      const pet = PETS[player.avatar.petId] || PETS['byte-owl'];
      const directive = resolveActiveMainQuest(player);
      const tips = [
        ...pet.idleTips,
        `Next up: ${directive.headline}! Tap "Guide Me!" to walk right there!`,
      ];
      const randomTip = tips[Math.floor(Math.random() * tips.length)];
      setPetSpeech(randomTip);
    }, 18000);

    return () => window.clearInterval(timer);
  }, [
    player,
    activeLearningMission,
    activePracticeMission,
    isBossBattleOpen,
    activeSideQuest,
    isArmoryOpen,
    isWorldMapOpen,
  ]);

  const sayAsPet = useCallback((msg: string) => {
    setPetSpeech(msg);
  }, []);

  const quickPlayDemo = useCallback(
    (trackOverride?: CurriculumTrack) => {
      const chosenTrack = trackOverride || menuSelectedTrack;
      const trackMeta = TRACKS[chosenTrack];
      const demoSave = createFreshSave(
        'Demo Hero',
        {
          hairStyle: 'spiky',
          hairColor: '#92400e',
          skinTone: '#fed7aa',
          robeColor: trackMeta.primaryHex,
          petId: trackMeta.recommendedPet,
        },
        chosenTrack,
        true
      );
      setPlayer(demoSave);
      setAutoWalkTarget(null);
      setPetSpeech(
        `Hooray! Welcome to the ${trackMeta.orderTitle}! Follow the golden footprints to your first mentor!`
      );
    },
    [menuSelectedTrack]
  );

  const signUpHero = useCallback(
    (username: string, password: string, avatar: AvatarConfig, track: CurriculumTrack) => {
      const cleanName = username.trim();
      if (cleanName.length < 2) {
        return { ok: false, error: 'Pick a hero name with at least 2 letters!' };
      }
      if (password.length < 3) {
        return { ok: false, error: 'Pick a secret password with at least 3 characters!' };
      }
      const rawAcc = localStorage.getItem(ACCOUNTS_KEY);
      const accounts: Record<string, StoredAccount> = rawAcc ? JSON.parse(rawAcc) : {};
      const key = cleanName.toLowerCase();
      if (accounts[key]) {
        return { ok: false, error: 'That hero name is already registered—try the Login tab!' };
      }

      const newSave = createFreshSave(cleanName, avatar, track, false);
      accounts[key] = { password, save: newSave };
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
      setPlayer(newSave);
      setPetSpeech(`Greetings, ${cleanName}! Let’s begin your ${TRACKS[track].name} quest!`);
      return { ok: true };
    },
    []
  );

  const loginHero = useCallback(
    (username: string, password: string, overrideTrack?: CurriculumTrack) => {
      const key = username.trim().toLowerCase();
      const rawAcc = localStorage.getItem(ACCOUNTS_KEY);
      const accounts: Record<string, StoredAccount> = rawAcc ? JSON.parse(rawAcc) : {};
      const entry = accounts[key];
      if (!entry || entry.password !== password) {
        return { ok: false, error: 'Hmm, hero name or secret password didn’t match! Or click Quick Play!' };
      }
      const loaded: PlayerSaveState = overrideTrack
        ? { ...entry.save, activeTrack: overrideTrack }
        : entry.save;
      setPlayer(loaded);
      setPetSpeech(`Welcome back, ${loaded.username}! Ready for your next ${TRACKS[loaded.activeTrack].name} adventure?`);
      return { ok: true };
    },
    []
  );

  const logoutToMenu = useCallback(() => {
    if (player) setMenuSelectedTrack(player.activeTrack);
    localStorage.removeItem(ACTIVE_SAVE_KEY);
    setPlayer(null);
    setAutoWalkTarget(null);
  }, [player]);

  const switchTrack = useCallback((track: CurriculumTrack) => {
    setPlayer((prev) => {
      if (!prev) return prev;
      const nextState = { ...prev, activeTrack: track };
      const directive = resolveActiveMainQuest(nextState);
      setPetSpeech(
        `Switched to ${TRACKS[track].name} (${TRACKS[track].orderTitle})! ${directive.headline}`
      );
      return nextState;
    });
    setAutoWalkTarget(null);
    setGuidePulseTick((t) => t + 1);
  }, []);

  const updatePosition = useCallback((pos: WorldCoord, island?: IslandId) => {
    setPlayer((prev) => {
      if (!prev) return prev;
      let detectedIsland = island || prev.currentIsland;
      for (const isl of ISLANDS) {
        if (
          pos.x >= isl.bounds.x &&
          pos.x <= isl.bounds.x + isl.bounds.w &&
          pos.y >= isl.bounds.y &&
          pos.y <= isl.bounds.y + isl.bounds.h
        ) {
          detectedIsland = isl.id;
          break;
        }
      }
      return { ...prev, position: pos, currentIsland: detectedIsland };
    });
  }, []);

  const triggerGuideMe = useCallback(() => {
    if (!player) return;
    const directive = resolveActiveMainQuest(player);
    setGuidePulseTick((t) => t + 1);
    setAutoWalkTarget(directive.targetCoord);
    setPetSpeech(`Follow the sparkling golden footprints! Auto-walking to ${directive.islandName}!`);
  }, [player]);

  const fastTravelTo = useCallback((coord: WorldCoord, islandId: IslandId, label?: string) => {
    setAutoWalkTarget(null);
    setPlayer((prev) => (prev ? { ...prev, position: coord, currentIsland: islandId } : prev));
    setIsWorldMapOpen(false);
    setGuidePulseTick((t) => t + 1);
    if (label) {
      setPetSpeech(`Whoosh! Teleported straight to ${label}!`);
    }
  }, []);

  const openLearningMission = useCallback((mission: MissionPair) => {
    setAutoWalkTarget(null);
    setActiveLearningMission(mission);
  }, []);

  const closeLearningMission = useCallback(() => {
    setActiveLearningMission(null);
  }, []);

  const completeLearningMission = useCallback((missionId: string) => {
    const mission = MISSION_PAIRS.find((m) => m.id === missionId);
    if (!mission) return;

    fireVictoryConfetti();
    setPlayer((prev) => {
      if (!prev) return prev;
      const trackProg = prev.trackProgress[mission.track];
      if (trackProg.completedLearningIds.includes(missionId)) return prev;

      const newXp = prev.xp + 50;
      const newLevel = Math.floor(newXp / 150) + 1;
      return {
        ...prev,
        xp: newXp,
        level: newLevel,
        gold: prev.gold + 30,
        trackProgress: {
          ...prev.trackProgress,
          [mission.track]: {
            ...trackProg,
            completedLearningIds: [...trackProg.completedLearningIds, missionId],
          },
        },
      };
    });

    setActiveLearningMission(null);
    setGuidePulseTick((t) => t + 1);
    setPetSpeech(
      `Awesome reading! Now tap the glowing Practice Pillar right next to ${mission.mentorName} to battle ${mission.monster.name}!`
    );
  }, []);

  const openPracticeMission = useCallback(
    (mission: MissionPair) => {
      if (!player) return;
      const learned = player.trackProgress[mission.track].completedLearningIds.includes(mission.id);
      if (!learned) {
        setPetSpeech(
          `Hold up, hero! Talk to ${mission.mentorName} right beside this pillar first to unlock the Learning Scroll!`
        );
        setAutoWalkTarget(mission.mentorCoord);
        return;
      }
      setAutoWalkTarget(null);
      setIsBossBattleOpen(false);
      setActivePracticeMission(mission);
    },
    [player]
  );

  const openBossBattle = useCallback(() => {
    if (!player) return;
    setAutoWalkTarget(null);
    setActivePracticeMission(null);
    setIsBossBattleOpen(true);
  }, [player]);

  const closeBattleArena = useCallback(() => {
    setActivePracticeMission(null);
    setIsBossBattleOpen(false);
  }, []);

  const completePracticeMission = useCallback((missionId: string) => {
    const mission = MISSION_PAIRS.find((m) => m.id === missionId);
    if (!mission) return;

    fireVictoryConfetti();
    const spell = SPELLS.find((s) => s.id === mission.rewards.unlockSpellId);
    const item = EQUIPMENT_ITEMS.find((i) => i.id === mission.rewards.unlockItemId);

    setPlayer((prev) => {
      if (!prev) return prev;
      const trackProg = prev.trackProgress[mission.track];
      const alreadyDone = trackProg.completedPracticeIds.includes(missionId);

      const addedXp = alreadyDone ? 40 : mission.rewards.xp;
      const addedGold = alreadyDone ? 25 : mission.rewards.gold;
      const newXp = prev.xp + addedXp;
      const newLevel = Math.floor(newXp / 150) + 1;

      const unlockedSpells = prev.unlockedSpellIds.includes(mission.rewards.unlockSpellId)
        ? prev.unlockedSpellIds
        : [...prev.unlockedSpellIds, mission.rewards.unlockSpellId];

      const unlockedItems = prev.unlockedItemIds.includes(mission.rewards.unlockItemId)
        ? prev.unlockedItemIds
        : [...prev.unlockedItemIds, mission.rewards.unlockItemId];

      // Auto-equip newly unlocked armor/weapon if that slot is empty or starter!
      const nextEquipped = { ...prev.equipped };
      if (item && (!nextEquipped[item.slot] || nextEquipped[item.slot] === 'oak-wand' || nextEquipped[item.slot] === 'traveler-tunic')) {
        nextEquipped[item.slot] = item.id;
      }

      return {
        ...prev,
        xp: newXp,
        level: newLevel,
        gold: prev.gold + addedGold,
        unlockedSpellIds: unlockedSpells,
        selectedSpellId: spell ? spell.id : prev.selectedSpellId,
        unlockedItemIds: unlockedItems,
        equipped: nextEquipped,
        trackProgress: {
          ...prev.trackProgress,
          [mission.track]: {
            ...trackProg,
            completedPracticeIds: alreadyDone
              ? trackProg.completedPracticeIds
              : [...trackProg.completedPracticeIds, missionId],
          },
        },
      };
    });

    setRewardToast({
      title: `Victory over ${mission.monster.name}!`,
      subtitle: `Next Main Quest Chapter Unlocked!`,
      xp: mission.rewards.xp,
      gold: mission.rewards.gold,
      unlockedSpellName: spell?.name,
      unlockedItemName: item?.name,
    });

    setActivePracticeMission(null);
    setGuidePulseTick((t) => t + 1);
    setPetSpeech(
      `SPECTACULAR! You unlocked ${spell?.name || 'a new spell'} & ${item?.name || 'royal gear'}! Click "Guide Me!" to sail to your next chapter!`
    );
  }, []);

  const completeBossBattle = useCallback(() => {
    fireVictoryConfetti();
    setPlayer((prev) => {
      if (!prev) return prev;
      const newXp = prev.xp + 350;
      const newLevel = Math.floor(newXp / 150) + 1;
      const unlockedItems = prev.unlockedItemIds.includes('crown-of-syntaxia')
        ? prev.unlockedItemIds
        : [...prev.unlockedItemIds, 'crown-of-syntaxia'];
      const unlockedSpells = prev.unlockedSpellIds.includes('neural-nova')
        ? prev.unlockedSpellIds
        : [...prev.unlockedSpellIds, 'neural-nova'];

      return {
        ...prev,
        defeatedBugKing: true,
        xp: newXp,
        level: newLevel,
        gold: prev.gold + 300,
        unlockedItemIds: unlockedItems,
        unlockedSpellIds: unlockedSpells,
        equipped: {
          ...prev.equipped,
          hat: 'crown-of-syntaxia',
        },
      };
    });

    setRewardToast({
      title: 'THE BUG KING IS BANISHED!',
      subtitle: 'You reclaimed the Legendary Crown of Syntaxia!',
      xp: 350,
      gold: 300,
      unlockedSpellName: 'Astral Neural Nova',
      unlockedItemName: 'Royal Crown of Syntaxia',
    });
    setIsBossBattleOpen(false);
    setPetSpeech(
      'ALL HAIL THE GRAND ARCHMAGE! Try switching tracks in the top bar to master all 4 schools of magic!'
    );
  }, []);

  const openSideQuest = useCallback((sq: SideQuest) => {
    setAutoWalkTarget(null);
    setActiveSideQuest(sq);
  }, []);

  const closeSideQuest = useCallback(() => {
    setActiveSideQuest(null);
  }, []);

  const completeSideQuest = useCallback((sqId: string) => {
    const sq = SIDE_QUESTS.find((q) => q.id === sqId);
    if (!sq) return;

    fireVictoryConfetti();
    const rewardItem = EQUIPMENT_ITEMS.find((i) => i.id === sq.rewards.rewardItemId);

    setPlayer((prev) => {
      if (!prev) return prev;
      const already = prev.completedSideQuestIds.includes(sqId);
      const newXp = prev.xp + (already ? 25 : sq.rewards.xp);
      const newLevel = Math.floor(newXp / 150) + 1;
      const unlockedItems = prev.unlockedItemIds.includes(sq.rewards.rewardItemId)
        ? prev.unlockedItemIds
        : [...prev.unlockedItemIds, sq.rewards.rewardItemId];

      const nextEquipped = { ...prev.equipped };
      if (rewardItem && !nextEquipped[rewardItem.slot]) {
        nextEquipped[rewardItem.slot] = rewardItem.id;
      }

      return {
        ...prev,
        xp: newXp,
        level: newLevel,
        gold: prev.gold + (already ? 20 : sq.rewards.gold),
        unlockedItemIds: unlockedItems,
        equipped: nextEquipped,
        completedSideQuestIds: already
          ? prev.completedSideQuestIds
          : [...prev.completedSideQuestIds, sqId],
      };
    });

    setRewardToast({
      title: `Side Quest Complete: ${sq.title}!`,
      subtitle: `${sq.npcName} cheers for your kindness!`,
      xp: sq.rewards.xp,
      gold: sq.rewards.gold,
      unlockedItemName: rewardItem?.name,
    });
    setActiveSideQuest(null);
    setPetSpeech(`Woohoo! ${sq.npcName} gifted you ${rewardItem?.name || 'bonus gold'}!`);
  }, []);

  const equipItem = useCallback((itemId: string) => {
    const item = EQUIPMENT_ITEMS.find((i) => i.id === itemId);
    if (!item) return;
    setPlayer((prev) => {
      if (!prev || !prev.unlockedItemIds.includes(itemId)) return prev;
      const isAlreadyEquipped = prev.equipped[item.slot] === itemId;
      return {
        ...prev,
        equipped: {
          ...prev.equipped,
          [item.slot]: isAlreadyEquipped ? null : itemId,
        },
      };
    });
  }, []);

  const buyShopItem = useCallback(
    (itemId: string): { ok: boolean; message: string } => {
      const item = EQUIPMENT_ITEMS.find((i) => i.id === itemId);
      if (!item || !player) return { ok: false, message: 'Item not found!' };
      if (player.unlockedItemIds.includes(itemId)) {
        return { ok: false, message: 'You already own this treasure!' };
      }
      if (player.gold < item.priceGold) {
        return {
          ok: false,
          message: `Need ${item.priceGold - player.gold} more Gold! Complete Quests or Side Quests!`,
        };
      }

      setPlayer((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          gold: prev.gold - item.priceGold,
          unlockedItemIds: [...prev.unlockedItemIds, itemId],
          equipped: {
            ...prev.equipped,
            [item.slot]: itemId,
          },
        };
      });
      fireVictoryConfetti();
      return { ok: true, message: `Purchased and equipped ${item.name}!` };
    },
    [player]
  );

  const selectSpell = useCallback((spellId: string) => {
    setPlayer((prev) => {
      if (!prev || !prev.unlockedSpellIds.includes(spellId)) return prev;
      return { ...prev, selectedSpellId: spellId };
    });
  }, []);

  const dismissRewardToast = useCallback(() => setRewardToast(null), []);

  return (
    <GameContext.Provider
      value={{
        player,
        menuSelectedTrack,
        setMenuSelectedTrack,
        quickPlayDemo,
        signUpHero,
        loginHero,
        logoutToMenu,
        switchTrack,
        updatePosition,
        autoWalkTarget,
        setAutoWalkTarget,
        guidePulseTick,
        triggerGuideMe,
        fastTravelTo,
        activeLearningMission,
        openLearningMission,
        closeLearningMission,
        completeLearningMission,
        activePracticeMission,
        isBossBattleOpen,
        openPracticeMission,
        openBossBattle,
        closeBattleArena,
        completePracticeMission,
        completeBossBattle,
        activeSideQuest,
        openSideQuest,
        closeSideQuest,
        completeSideQuest,
        isArmoryOpen,
        setIsArmoryOpen,
        isWorldMapOpen,
        setIsWorldMapOpen,
        equipItem,
        buyShopItem,
        selectSpell,
        petSpeech,
        sayAsPet,
        rewardToast,
        dismissRewardToast,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
