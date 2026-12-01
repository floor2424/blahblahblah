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
      document.documentElement
        .requestFullscreen?.()
        .then(() => setIsFullscreen(true))
        .catch(() => {});
    } else {
      document
        .exitFullscreen?.()
        .then(() => setIsFullscreen(false))
        .catch(() => {});
    }
  };

  if (!player) return null;

  const directive = resolveActiveMainQuest(player);
  const trackMeta = TRACKS[player.activeTrack];
  const pet = PETS[player.avatar.petId] || PETS['byte-owl'];
  const stats = computeHeroStats(player);
  const progressPct = Math.min(
    100,
    Math.round(
      ((directive.stepNumber - (directive.targetType === 'victory' ? 0 : 1)) /
        directive.totalSteps) *
        100
    )
  );
  const trackMissions = getMissionsForTrack(player.activeTrack);

  const cyclePetTip = () => {
    playSfx('click');
    const nextTip =
      pet.idleTips[Math.floor(Math.random() * pet.idleTips.length)] ||
      `Follow the golden arrow toward ${directive.islandName}!`;
    sayAsPet(nextTip);
  };

  return (
    <>
      {/* TOP MEDIEVAL TAVERN OAK & BRASS BANNER */}
      <header className="fixed top-0 left-0 right-0 z-30 px-2.5 py-2 pointer-events-none">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          {/* Hero Crest Plaque */}
          <div className="pointer-events-auto royal-wood-panel px-3 py-1.5 flex items-center gap-3 text-amber-50">
            <div className="w-11 h-11 rounded bg-[#1c1611] border-2 border-[#d49b35] flex items-center justify-center overflow-hidden shrink-0">
              <HeroAvatarSvg
                avatar={player.avatar}
                equipped={player.equipped}
                size={46}
                showPet={false}
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-extrabold text-sm sm:text-base text-amber-100 leading-tight">
                  {player.username}
                </span>
                <span className="px-2 py-0.5 rounded wax-seal text-[11px] font-display font-bold">
                  Rank {player.level}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs font-bold text-amber-300/95 mt-0.5">
                <span className="inline-flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5 text-amber-400" />
                  {player.gold} Gold
                </span>
                <span>❤️ {stats.maxHp}</span>
                <span>⚔️ {stats.spellPower}</span>
              </div>
            </div>
          </div>

          {/* Right Heraldic Buttons: Switch Guild, Armory, Sea Chart Map, Audio, Fullscreen, Exit */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-2">
            {/* Prominent Switch Guild Charter Button */}
            <div className="relative">
              <button
                id="btn-switch-track"
                type="button"
                onClick={() => {
                  playSfx('click');
                  setTrackMenuOpen((o) => !o);
                }}
                className="px-3.5 py-2.5 rounded royal-wood-panel hover:brightness-110 flex items-center gap-2 text-amber-100 font-display font-bold text-xs sm:text-sm cursor-pointer transition"
              >
                <span className="text-base leading-none">{trackMeta.badgeEmoji}</span>
                <span>Guild: {trackMeta.name}</span>
                <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
              </button>

              {trackMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 parchment-panel p-2.5 z-50">
                  <div className="text-xs font-display font-extrabold uppercase tracking-wider text-[#7c2d12] px-2 py-1 border-b border-[#8c6230]/40 mb-1">
                    Switch Coding Guild Anytime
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
                          playSfx('scroll');
                          switchTrack(tk);
                          setTrackMenuOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded flex items-center justify-between gap-2 cursor-pointer transition mb-1 ${
                          active
                            ? 'bg-[#3f2411] text-amber-200 border border-[#d49b35] font-bold'
                            : 'hover:bg-[#ead3a3] text-[#241407] font-semibold'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span className="text-xl">{t.badgeEmoji}</span>
                          <span>
                            <span className="block font-display text-xs sm:text-sm leading-tight">
                              {t.name}
                            </span>
                            <span className="block text-[11px] opacity-80">{t.orderTitle}</span>
                          </span>
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded bg-black/15 font-display font-bold">
                          {doneCount}/4
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Royal Armory & Grimoire Button */}
            <button
              id="btn-open-armory"
              type="button"
              onClick={() => {
                playSfx('click');
                setIsArmoryOpen(true);
              }}
              className="crimson-banner-btn px-3.5 py-2.5 font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer hover:brightness-110 transition"
            >
              <Shield className="w-4 h-4" />
              <span>Armory &amp; Spells</span>
            </button>

            {/* Royal Sea Chart (World Map) Button */}
            <button
              id="btn-open-world-map"
              type="button"
              onClick={() => {
                playSfx('scroll');
                setIsWorldMapOpen(true);
              }}
              className="royal-gold-btn px-4 py-2.5 font-extrabold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <MapIcon className="w-4 h-4" />
              <span>Realm Map</span>
            </button>

            {/* Sound Effects Toggle */}
            <button
              id="btn-toggle-sfx"
              type="button"
              onClick={() => setSfxOn(toggleSfxEnabled())}
              title={sfxOn ? 'Mute Sound Effects' : 'Enable Sound Effects'}
              className="p-2.5 rounded royal-wood-panel text-amber-200 hover:text-white cursor-pointer transition"
            >
              {sfxOn ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4 text-rose-400" />
              )}
            </button>

            {/* Fullscreen Web Game Toggle */}
            <button
              id="btn-toggle-fullscreen"
              type="button"
              onClick={handleToggleFullscreen}
              title="Fullscreen Mode"
              className="p-2.5 rounded royal-wood-panel text-amber-200 hover:text-white cursor-pointer transition"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>

            {/* Castle Gate / Main Menu */}
            <button
              id="btn-main-menu"
              type="button"
              onClick={logoutToMenu}
              title="Return to Castle Gate (Main Menu)"
              className="p-2.5 rounded royal-wood-panel text-amber-200 hover:text-white cursor-pointer transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* ALWAYS-VISIBLE ROYAL QUEST DECREE SCROLL (PINNED TOP-LEFT) */}
      <aside
        aria-label="Active Main Quest Decree"
        className="fixed top-[72px] left-2.5 z-20 max-w-md w-[calc(100vw-20px)] sm:w-[415px] parchment-panel p-3.5 sm:p-4 pointer-events-auto"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full wax-seal flex items-center justify-center shrink-0 font-display font-extrabold text-sm">
            ⚜
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-display font-extrabold uppercase tracking-widest text-[#7c2d12]">
              Royal Quest • {directive.islandName}
            </div>
            <h2 className="text-sm sm:text-base font-display font-extrabold text-[#241407] leading-snug">
              {directive.headline}
            </h2>
            <p className="font-manuscript text-sm font-semibold text-[#4a2c11] mt-0.5 leading-snug">
              {directive.subInstruction}
            </p>
          </div>
        </div>

        {/* Quest Progress Ledger + Pulsing "Guide Me!" Brass Button */}
        <div className="mt-3 pt-2.5 border-t border-[#8c6230]/40 flex items-center gap-3">
          <div className="flex-1">
            <div className="flex justify-between text-[11px] font-display font-bold text-[#4a2c11] mb-1">
              <span>Campaign Seal</span>
              <span>
                {directive.stepNumber}/{directive.totalSteps} ({progressPct}%)
              </span>
            </div>
            <div className="w-full h-3 rounded-sm bg-[#2b180a]/20 overflow-hidden border border-[#6e471b]">
              <div
                className="h-full bg-gradient-to-r from-[#8b1e1e] via-[#d9931e] to-[#196f3d] transition-all duration-500"
                style={{ width: `${Math.max(10, progressPct)}%` }}
              />
            </div>
          </div>

          <button
            id="btn-guide-me"
            type="button"
            onClick={() => {
              playSfx('teleport');
              triggerGuideMe();
            }}
            className="royal-gold-btn px-4 py-2 font-extrabold text-xs sm:text-sm flex items-center gap-1.5 shrink-0 cursor-pointer animate-pulse-gentle"
          >
            <Compass className="w-4 h-4" />
            Guide Me!
          </button>
        </div>
      </aside>

      {/* FAMILIAR COMPANION PARCHMENT PLAQUE (BOTTOM-LEFT) */}
      <aside
        aria-label="Companion Familiar Counsel"
        className="fixed bottom-3 left-2.5 z-20 max-w-sm parchment-panel px-3.5 py-2.5 flex items-center gap-3 pointer-events-auto"
      >
        <button
          id="btn-pet-tip"
          type="button"
          onClick={cyclePetTip}
          title="Tap thy familiar for counsel!"
          className="w-11 h-11 rounded royal-wood-panel flex items-center justify-center text-2xl shrink-0 cursor-pointer transition hover:scale-105"
        >
          {pet.emoji}
        </button>
        <div className="min-w-0">
          <div className="text-[11px] font-display font-extrabold text-[#7c2d12] flex items-center gap-1">
            <span>{pet.name}</span>
            <span className="opacity-70">(Tap for counsel)</span>
          </div>
          <p className="font-manuscript text-sm sm:text-base font-semibold text-[#241407] leading-snug">
            “{petSpeech}”
          </p>
        </div>
      </aside>

      {/* CONTROLS PLAQUE (BOTTOM-RIGHT DESKTOP) */}
      <div className="hidden md:flex fixed bottom-3 right-3 z-20 royal-wood-panel px-3.5 py-2 text-xs font-display font-bold text-amber-200 items-center gap-2.5 pointer-events-none">
        <span>🖱️ Click Land to March</span>
        <span>•</span>
        <span>⌨️ WASD / Arrows</span>
        <span>•</span>
        <span>⚜ Click Mentors to Learn</span>
      </div>

      {/* ROYAL SPOILS CELEBRATION DECREE */}
      {rewardToast && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-md w-full parchment-panel p-6 text-center">
            <div className="w-16 h-16 mx-auto rounded-full wax-seal flex items-center justify-center mb-3">
              <Award className="w-9 h-9 text-amber-100" />
            </div>
            <h3 className="text-2xl font-display font-extrabold text-[#241407]">
              {rewardToast.title}
            </h3>
            <p className="font-manuscript text-base font-semibold text-[#196f3d] mt-1">
              {rewardToast.subtitle}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="vellum-card p-2.5">
                <div className="text-xs font-display font-bold text-[#7c2d12]">Royal Gold</div>
                <div className="text-lg font-display font-extrabold text-[#241407]">
                  +{rewardToast.gold} 🪙
                </div>
              </div>
              <div className="vellum-card p-2.5">
                <div className="text-xs font-display font-bold text-[#196f3d]">Renown XP</div>
                <div className="text-lg font-display font-extrabold text-[#241407]">
                  +{rewardToast.xp} ⚜
                </div>
              </div>
            </div>

            {(rewardToast.unlockedSpellName || rewardToast.unlockedItemName) && (
              <div className="mt-3 royal-wood-panel p-3.5 space-y-1.5 text-left text-amber-100">
                <div className="text-xs font-display font-extrabold uppercase tracking-widest text-amber-300 text-center">
                  Relics Bestowed Upon Thee
                </div>
                {rewardToast.unlockedSpellName && (
                  <div className="text-sm font-bold flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Spell: {rewardToast.unlockedSpellName}</span>
                  </div>
                )}
                {rewardToast.unlockedItemName && (
                  <div className="text-sm font-bold flex items-center gap-2">
                    <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Armament: {rewardToast.unlockedItemName}</span>
                  </div>
                )}
              </div>
            )}

            <button
              id="btn-claim-rewards"
              type="button"
              onClick={dismissRewardToast}
              className="royal-gold-btn mt-5 w-full py-3 font-extrabold text-base cursor-pointer"
            >
              Onward to Glory! →
            </button>
          </div>
        </div>
      )}

      {/* ROYAL CARTOGRAPHER'S SEA CHART (WORLD MAP FAST TRAVEL) */}
      {isWorldMapOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
          <div className="max-w-4xl w-full parchment-panel p-5 sm:p-6 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b-2 border-[#7c5325]">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full wax-seal flex items-center justify-center">
                  <MapIcon className="w-5 h-5 text-amber-100" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-3xl font-display font-extrabold text-[#241407]">
                    Royal Sea Chart of Syntaxia
                  </h2>
                  <p className="text-xs sm:text-sm font-semibold text-[#5c381e]">
                    Click any Stronghold, Mentor, Bounty Villager, or Armory to sail there at once!
                  </p>
                </div>
              </div>
              <button
                id="btn-close-world-map"
                type="button"
                onClick={() => setIsWorldMapOpen(false)}
                className="p-2 rounded royal-wood-panel text-amber-200 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {ISLANDS.map((isl) => {
                const isHere = player.currentIsland === isl.id;
                const isMainQuestHere = directive.islandId === isl.id;
                const missionHere = trackMissions.find((m) => m.islandId === isl.id);
                const sideQuestsHere = SIDE_QUESTS.filter((sq) => sq.islandId === isl.id);

                return (
                  <div
                    key={isl.id}
                    className={`rounded-md p-4 border-2 flex flex-col justify-between ${
                      isMainQuestHere
                        ? 'castle-stone-panel border-[#d49b35] ring-2 ring-amber-400/60'
                        : 'vellum-card text-[#241407]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className="w-3.5 h-3.5 rounded-sm border border-black"
                          style={{ backgroundColor: isl.themeColor }}
                        />
                        <h3
                          className={`font-display font-extrabold text-base ${
                            isMainQuestHere ? 'text-amber-300' : 'text-[#241407]'
                          }`}
                        >
                          {isl.name}
                        </h3>
                      </div>

                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {isHere && (
                          <span className="px-2 py-0.5 rounded bg-[#196f3d] text-amber-100 text-[11px] font-display font-bold">
                            🧭 Thou Art Here
                          </span>
                        )}
                        {isMainQuestHere && (
                          <span className="px-2 py-0.5 rounded wax-seal text-[11px] font-display font-bold">
                            ⭐ Active Quest
                          </span>
                        )}
                      </div>

                      <p
                        className={`font-manuscript text-sm mb-3 ${
                          isMainQuestHere ? 'text-amber-100/90' : 'text-[#4a2c11]'
                        }`}
                      >
                        {isl.description}
                      </p>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-[#8c6230]/40">
                      <button
                        type="button"
                        onClick={() => {
                          playSfx('teleport');
                          fastTravelTo(isl.spawnCoord, isl.id, isl.name);
                        }}
                        className="royal-gold-btn w-full py-1.5 px-3 font-bold text-xs cursor-pointer"
                      >
                        ⛵ Sail to {isl.name}
                      </button>

                      {missionHere && (
                        <button
                          type="button"
                          onClick={() => {
                            playSfx('teleport');
                            fastTravelTo(
                              { x: missionHere.mentorCoord.x, y: missionHere.mentorCoord.y + 42 },
                              isl.id,
                              missionHere.mentorName
                            );
                          }}
                          className="emerald-action-btn w-full py-1.5 px-3 font-bold text-xs cursor-pointer"
                        >
                          📜 Mentor: {missionHere.mentorName}
                        </button>
                      )}

                      {isl.id === 'harbor' && (
                        <button
                          type="button"
                          onClick={() => {
                            playSfx('teleport');
                            fastTravelTo(
                              { x: ARMOR_SHOP_COORD.x, y: ARMOR_SHOP_COORD.y + 45 },
                              'harbor',
                              'Royal Armory'
                            );
                          }}
                          className="crimson-banner-btn w-full py-1.5 px-3 font-bold text-xs cursor-pointer"
                        >
                          🛡️ Royal Armory Vault
                        </button>
                      )}

                      {sideQuestsHere.map((sq) => {
                        const done = player.completedSideQuestIds.includes(sq.id);
                        return (
                          <button
                            key={sq.id}
                            type="button"
                            onClick={() => {
                              playSfx('teleport');
                              fastTravelTo(
                                { x: sq.coord.x, y: sq.coord.y - 38 },
                                isl.id,
                                sq.npcName
                              );
                            }}
                            className="w-full py-1.5 px-3 rounded royal-wood-panel text-amber-200 font-display font-bold text-xs cursor-pointer flex items-center justify-between"
                          >
                            <span>❗ {sq.npcName}</span>
                            <span>{done ? '✅' : '🪙'}</span>
                          </button>
                        );
                      })}

                      {isl.id === 'astral-nexus' && (
                        <button
                          type="button"
                          onClick={() => {
                            playSfx('teleport');
                            fastTravelTo(
                              { x: BUG_KING_COORD.x - 60, y: BUG_KING_COORD.y - 30 },
                              'astral-nexus',
                              'Throne of Malakor'
                            );
                          }}
                          className="crimson-banner-btn w-full py-1.5 px-3 font-bold text-xs cursor-pointer flex items-center justify-center gap-1"
                        >
                          <Crown className="w-3.5 h-3.5" />
                          Throne of The Bug King
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
