import {
  Award,
  Coins,
  Compass,
  Crown,
  LogOut,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  RefreshCw,
  Shield,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { PETS, TRACKS, getMissionsForTrack } from '../data/curriculums';
import {
  ARMOR_SHOP_COORD,
  BUG_KING_COORD,
  ISLANDS,
  SIDE_QUESTS,
  computeHeroStats,
  resolveActiveMainQuest,
} from '../data/questsAndItems';
import type { CurriculumTrack } from '../types/game';
import { isSfxEnabled, playSfx, toggleSfxEnabled } from '../utils/soundEffects';
import { HeroAvatarSvg } from './HeroAvatarSvg';

export const NavigationHUD: React.FC = () => {
  const {
    player,
    switchTrack,
    triggerGuideMe,
    fastTravelTo,
    isWorldMapOpen,
    setIsWorldMapOpen,
    setIsArmoryOpen,
    logoutToMenu,
    petSpeech,
    sayAsPet,
    rewardToast,
    dismissRewardToast,
  } = useGame();

  const [trackMenuOpen, setTrackMenuOpen] = useState(false);
  const [sfxOn, setSfxOn] = useState(() => isSfxEnabled());
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleToggleFullscreen = () => {
    playSfx('click');
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  if (!player) return null;

  const directive = resolveActiveMainQuest(player);
  const trackMeta = TRACKS[player.activeTrack];
  const pet = PETS[player.avatar.petId] || PETS['byte-owl'];
  const stats = computeHeroStats(player);
  const progressPct = Math.min(
    100,
    Math.round(((directive.stepNumber - (directive.targetType === 'victory' ? 0 : 1)) / directive.totalSteps) * 100)
  );
  const trackMissions = getMissionsForTrack(player.activeTrack);

  const cyclePetTip = () => {
    const nextTip =
      pet.idleTips[Math.floor(Math.random() * pet.idleTips.length)] ||
      `Follow the golden arrow toward ${directive.islandName}!`;
    sayAsPet(nextTip);
  };

  return (
    <>
      {/* TOP BAR: Hero Stats, Prominent Switch Track, Armory, World Map */}
      <header className="fixed top-0 left-0 right-0 z-30 px-3 py-2 pointer-events-none">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          {/* Hero Badge */}
          <div className="pointer-events-auto royal-wood-panel rounded-2xl px-3 py-1.5 flex items-center gap-3 text-amber-50">
            <div className="w-11 h-11 rounded-xl bg-sky-200/95 border-2 border-amber-400 flex items-center justify-center overflow-hidden shrink-0">
              <HeroAvatarSvg
                avatar={player.avatar}
                equipped={player.equipped}
                size={46}
                showPet={false}
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm sm:text-base leading-tight">
                  {player.username}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-400 text-amber-950 text-xs font-extrabold">
                  Lv.{player.level}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs font-bold text-amber-200 mt-0.5">
                <span className="inline-flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5 text-yellow-400" />
                  {player.gold} Gold
                </span>
                <span>❤️ {stats.maxHp} HP</span>
                <span>⚡ {stats.spellPower} Pwr</span>
              </div>
            </div>
          </div>

          {/* Right Action Buttons: Switch Track, Armory, World Map, Menu */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-2">
            {/* Prominent Switch Track Selector */}
            <div className="relative">
              <button
                id="btn-switch-track"
                type="button"
                onClick={() => setTrackMenuOpen((o) => !o)}
                className="px-3.5 py-2.5 rounded-2xl bg-[#fffbeb] hover:bg-white border-3 border-amber-600 shadow-lg flex items-center gap-2 text-slate-900 font-extrabold text-sm cursor-pointer transition"
              >
                <span className="text-lg leading-none">{trackMeta.badgeEmoji}</span>
                <span>Switch Track: {trackMeta.name}</span>
                <RefreshCw className="w-4 h-4 text-amber-700" />
              </button>

              {trackMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 parchment-panel rounded-2xl p-2.5 z-50 shadow-2xl">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-amber-900 px-2 py-1">
                    Switch Learning Path Anytime
                  </div>
                  {(Object.keys(TRACKS) as CurriculumTrack[]).map((tk) => {
                    const t = TRACKS[tk];
                    const active = tk === player.activeTrack;
                    const doneCount = player.trackProgress[tk].completedPracticeIds.length;
                    return (
                      <button
                        key={tk}
                        id={`hud-switch-track-${tk}`}
                        type="button"
                        onClick={() => {
                          switchTrack(tk);
                          setTrackMenuOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between gap-2 cursor-pointer transition mb-1 ${
                          active
                            ? 'bg-amber-400/90 text-amber-950 font-extrabold'
                            : 'hover:bg-amber-200/60 text-slate-800 font-bold'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span className="text-xl">{t.badgeEmoji}</span>
                          <span>
                            <span className="block text-sm leading-tight">{t.name}</span>
                            <span className="block text-[11px] opacity-80">{t.orderTitle}</span>
                          </span>
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-white/80 text-slate-800 font-extrabold">
                          {doneCount}/4
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Armory & Spells Button */}
            <button
              id="btn-open-armory"
              type="button"
              onClick={() => setIsArmoryOpen(true)}
              className="px-3.5 py-2.5 rounded-2xl bg-gradient-to-b from-sky-500 to-blue-700 hover:brightness-110 border-2 border-sky-200 text-white font-extrabold text-sm shadow-lg flex items-center gap-2 cursor-pointer transition"
            >
              <Shield className="w-4 h-4" />
              <span>Armory &amp; Spells</span>
            </button>

            {/* Huge Colorful World Map Button */}
            <button
              id="btn-open-world-map"
              type="button"
              onClick={() => setIsWorldMapOpen(true)}
              className="royal-gold-btn px-4 py-2.5 rounded-2xl font-extrabold text-sm sm:text-base flex items-center gap-2 cursor-pointer"
            >
              <MapIcon className="w-5 h-5" />
              <span>World Map</span>
            </button>

            {/* Sound Effects Toggle */}
            <button
              id="btn-toggle-sfx"
              type="button"
              onClick={() => setSfxOn(toggleSfxEnabled())}
              title={sfxOn ? 'Mute Game Sound Effects' : 'Enable Game Sound Effects'}
              className="p-2.5 rounded-2xl royal-wood-panel text-amber-200 hover:text-white cursor-pointer transition"
            >
              {sfxOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-rose-300" />}
            </button>

            {/* Fullscreen Web Game Toggle */}
            <button
              id="btn-toggle-fullscreen"
              type="button"
              onClick={handleToggleFullscreen}
              title="Toggle Fullscreen Web Game Mode"
              className="p-2.5 rounded-2xl royal-wood-panel text-amber-200 hover:text-white cursor-pointer transition"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {/* Main Menu / Switch Hero */}
            <button
              id="btn-main-menu"
              type="button"
              onClick={logoutToMenu}
              title="Back to Main Menu"
              className="p-2.5 rounded-2xl royal-wood-panel text-amber-200 hover:text-white cursor-pointer transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* ALWAYS-VISIBLE MAIN QUEST BANNER (PINNED TOP-LEFT) */}
      <aside
        aria-label="Active Main Quest Tracker"
        className="fixed top-[74px] left-3 z-20 max-w-md w-[calc(100vw-24px)] sm:w-[410px] parchment-panel rounded-3xl p-3.5 sm:p-4 pointer-events-auto"
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 border-2 border-amber-900 flex items-center justify-center shrink-0 shadow">
              <Star className="w-5 h-5 fill-amber-950 text-amber-950" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-900">
                  Main Quest • {directive.islandName}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#231206] leading-snug">
                {directive.headline}
              </h2>
              <p className="text-xs font-bold text-slate-700 mt-0.5 leading-snug">
                {directive.subInstruction}
              </p>
            </div>
          </div>
        </div>

        {/* Visual Progress Bar + Pulsing "Guide Me!" Button */}
        <div className="mt-3 flex items-center gap-3">
          <div className="flex-1">
            <div className="flex justify-between text-[11px] font-extrabold text-amber-950 mb-1">
              <span>Quest Progress</span>
              <span>
                Step {directive.stepNumber}/{directive.totalSteps} ({progressPct}%)
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-amber-950/15 overflow-hidden border border-amber-900/30">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-amber-500 transition-all duration-500 rounded-full"
                style={{ width: `${Math.max(10, progressPct)}%` }}
              />
            </div>
          </div>

          <button
            id="btn-guide-me"
            type="button"
            onClick={triggerGuideMe}
            className="royal-gold-btn px-4 py-2 rounded-2xl font-extrabold text-sm flex items-center gap-1.5 shrink-0 cursor-pointer animate-pulse-gentle"
          >
            <Compass className="w-4 h-4" />
            Guide Me!
          </button>
        </div>
      </aside>

      {/* FRIENDLY COMPANION PET GUIDANCE BUBBLE (BOTTOM-LEFT) */}
      <aside
        aria-label="Companion Pet Mentor Tip"
        className="fixed bottom-3 left-3 z-20 max-w-sm parchment-panel rounded-2xl px-3.5 py-2.5 flex items-center gap-3 pointer-events-auto"
      >
        <button
          id="btn-pet-tip"
          type="button"
          onClick={cyclePetTip}
          title="Click your pet for another helpful tip!"
          className="w-11 h-11 rounded-2xl border-2 border-amber-800 flex items-center justify-center text-2xl shrink-0 cursor-pointer shadow-inner transition hover:scale-105"
          style={{ backgroundColor: pet.accentColor }}
        >
          {pet.emoji}
        </button>
        <div className="min-w-0">
          <div className="text-[11px] font-extrabold text-amber-900 flex items-center gap-1">
            <span>{pet.name}</span>
            <span className="text-amber-700/75 font-bold">(Tap pet for tip!)</span>
          </div>
          <p className="text-xs sm:text-sm font-bold text-slate-800 leading-snug">
            “{petSpeech}”
          </p>
        </div>
      </aside>

      {/* CONTROLS HINT PILL (BOTTOM-RIGHT) */}
      <div className="hidden md:flex fixed bottom-3 right-3 z-20 royal-wood-panel rounded-2xl px-3.5 py-2 text-xs font-bold text-amber-100 items-center gap-3 pointer-events-none">
        <span>🖱️ Click Anywhere to Walk</span>
        <span>•</span>
        <span>⌨️ WASD / Arrows</span>
        <span>•</span>
        <span>✨ Click NPCs to Talk</span>
      </div>

      {/* EXCITING REWARD UNLOCK CELEBRATION BANNER */}
      {rewardToast && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-md w-full parchment-panel rounded-3xl p-6 text-center animate-bounce-in">
            <div className="w-16 h-16 mx-auto rounded-full bg-amber-400 border-3 border-amber-900 flex items-center justify-center mb-3 shadow-lg">
              <Award className="w-9 h-9 text-amber-950" />
            </div>
            <h3 className="text-2xl font-extrabold text-[#2b180a]">{rewardToast.title}</h3>
            <p className="text-sm font-bold text-emerald-800 mt-1">{rewardToast.subtitle}</p>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-amber-100 border-2 border-amber-500 p-2.5">
                <div className="text-xs font-bold text-amber-900">Bonus Gold</div>
                <div className="text-lg font-extrabold text-amber-950">+{rewardToast.gold} 🪙</div>
              </div>
              <div className="rounded-2xl bg-emerald-100 border-2 border-emerald-500 p-2.5">
                <div className="text-xs font-bold text-emerald-900">Hero XP</div>
                <div className="text-lg font-extrabold text-emerald-950">+{rewardToast.xp} ⭐</div>
              </div>
            </div>

            {(rewardToast.unlockedSpellName || rewardToast.unlockedItemName) && (
              <div className="mt-3 rounded-2xl bg-white border-2 border-amber-700/50 p-3 space-y-1.5 text-left">
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-800 text-center">
                  New Treasures Unlocked!
                </div>
                {rewardToast.unlockedSpellName && (
                  <div className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Spell: {rewardToast.unlockedSpellName}</span>
                  </div>
                )}
                {rewardToast.unlockedItemName && (
                  <div className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>Gear: {rewardToast.unlockedItemName} (Auto-Equipped!)</span>
                  </div>
                )}
              </div>
            )}

            <button
              id="btn-claim-rewards"
              type="button"
              onClick={dismissRewardToast}
              className="royal-gold-btn mt-5 w-full py-3 rounded-2xl font-extrabold text-base cursor-pointer"
            >
              Awesome! Continue Adventure →
            </button>
          </div>
        </div>
      )}

      {/* INTERACTIVE CRYSTAL-CLEAR ARCHIPELAGO WORLD MAP MODAL */}
      {isWorldMapOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
          <div className="max-w-4xl w-full parchment-panel rounded-3xl p-5 sm:p-6 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2b180a] flex items-center gap-2">
                  <MapIcon className="w-7 h-7 text-amber-700" />
                  Archipelago World Map (One-Click Fast Travel!)
                </h2>
                <p className="text-sm font-bold text-slate-700">
                  Tap any Island, Quest Star ⭐, Side Quest ❗, or Armor Shop 🛡️ to teleport right there!
                </p>
              </div>
              <button
                id="btn-close-world-map"
                type="button"
                onClick={() => setIsWorldMapOpen(false)}
                className="p-2 rounded-xl bg-amber-900/10 hover:bg-amber-900/20 text-amber-950 cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Illustrated Ocean & 5 Islands Fast-Travel Grid */}
            <div className="rounded-2xl bg-gradient-to-b from-[#0e3a5c] to-[#0b2942] border-3 border-amber-700 p-4 sm:p-5 text-white">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {ISLANDS.map((isl) => {
                  const isHere = player.currentIsland === isl.id;
                  const isMainQuestHere = directive.islandId === isl.id;
                  const missionHere = trackMissions.find((m) => m.islandId === isl.id);
                  const sideQuestsHere = SIDE_QUESTS.filter((sq) => sq.islandId === isl.id);

                  return (
                    <div
                      key={isl.id}
                      className={`rounded-2xl p-4 border-2 flex flex-col justify-between transition ${
                        isMainQuestHere
                          ? 'bg-[#17496d] border-amber-400 ring-2 ring-amber-300/60'
                          : 'bg-[#133b59] border-sky-300/30'
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 mb-2">
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-white"
                            style={{ backgroundColor: isl.themeColor }}
                          />
                          <h3 className="font-extrabold text-base text-amber-100">{isl.name}</h3>
                        </div>

                        {/* Clear Kid-Friendly Status Badges */}
                        <div className="flex flex-wrap gap-1.5 mb-2.5">
                          {isHere && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-xs font-extrabold">
                              🧭 You Are Here
                            </span>
                          )}
                          {isMainQuestHere && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-400 text-amber-950 text-xs font-extrabold">
                              ⭐ Next Main Quest
                            </span>
                          )}
                          {isl.id === 'harbor' && (
                            <span className="px-2 py-0.5 rounded-full bg-sky-300 text-slate-950 text-xs font-extrabold">
                              🛡️ Armor Shop
                            </span>
                          )}
                          {isl.id === 'astral-nexus' && (
                            <span className="px-2 py-0.5 rounded-full bg-rose-400 text-slate-950 text-xs font-extrabold">
                              👑 Final Boss
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-sky-100/90 font-semibold mb-3">
                          {isl.description}
                        </p>
                      </div>

                      {/* Quick Teleport Buttons for Everything on This Island */}
                      <div className="space-y-1.5 pt-2 border-t border-white/10">
                        <button
                          type="button"
                          onClick={() => fastTravelTo(isl.spawnCoord, isl.id, isl.name)}
                          className="w-full py-1.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-extrabold text-xs cursor-pointer transition"
                        >
                          ⛵ Teleport to {isl.name}
                        </button>

                        {missionHere && (
                          <button
                            type="button"
                            onClick={() =>
                              fastTravelTo(
                                { x: missionHere.mentorCoord.x, y: missionHere.mentorCoord.y + 42 },
                                isl.id,
                                missionHere.mentorName
                              )
                            }
                            className="w-full py-1.5 px-3 rounded-xl bg-emerald-500/90 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs cursor-pointer transition"
                          >
                            ⭐ Mentor: {missionHere.mentorName}
                          </button>
                        )}

                        {isl.id === 'harbor' && (
                          <button
                            type="button"
                            onClick={() =>
                              fastTravelTo(
                                { x: ARMOR_SHOP_COORD.x, y: ARMOR_SHOP_COORD.y + 45 },
                                'harbor',
                                'Royal Armor Shop'
                              )
                            }
                            className="w-full py-1.5 px-3 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-extrabold text-xs cursor-pointer transition"
                          >
                            🛡️ Visit Armor Shop
                          </button>
                        )}

                        {sideQuestsHere.map((sq) => {
                          const done = player.completedSideQuestIds.includes(sq.id);
                          return (
                            <button
                              key={sq.id}
                              type="button"
                              onClick={() =>
                                fastTravelTo(
                                  { x: sq.coord.x, y: sq.coord.y - 38 },
                                  isl.id,
                                  sq.npcName
                                )
                              }
                              className="w-full py-1.5 px-3 rounded-xl bg-sky-200 hover:bg-white text-slate-900 font-extrabold text-xs cursor-pointer transition flex items-center justify-between"
                            >
                              <span>❗ Side Quest: {sq.npcName}</span>
                              <span>{done ? '✅' : '🪙'}</span>
                            </button>
                          );
                        })}

                        {isl.id === 'astral-nexus' && (
                          <button
                            type="button"
                            onClick={() =>
                              fastTravelTo(
                                { x: BUG_KING_COORD.x - 60, y: BUG_KING_COORD.y - 30 },
                                'astral-nexus',
                                'Throne of The Bug King'
                              )
                            }
                            className="w-full py-1.5 px-3 rounded-xl bg-amber-300 hover:bg-yellow-200 text-slate-950 font-extrabold text-xs cursor-pointer transition flex items-center justify-center gap-1"
                          >
                            <Crown className="w-3.5 h-3.5" />
                            Teleport to Bug King Arena
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
