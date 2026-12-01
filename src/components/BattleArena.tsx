import {
  CheckCircle2,
  Flame,
  HelpCircle,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Wand2,
  X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useGame } from '../context/GameContext';
import { BUG_KING_BOSS, FINAL_BOSS_CHALLENGES, PETS, TRACKS } from '../data/curriculums';
import { SPELLS, computeHeroStats } from '../data/questsAndItems';
import type { ValidationResult } from '../types/game';
import { runChallengeValidation } from '../utils/codeRunner';
import { playSfx } from '../utils/soundEffects';
import { HeroAvatarSvg, MonsterSvg } from './HeroAvatarSvg';

export const BattleArena: React.FC = () => {
  const {
    player,
    activePracticeMission,
    isBossBattleOpen,
    closeBattleArena,
    completePracticeMission,
    completeBossBattle,
    selectSpell,
  } = useGame();

  const isOpen = Boolean(player && (activePracticeMission || isBossBattleOpen));

  const challenges = player
    ? isBossBattleOpen
      ? FINAL_BOSS_CHALLENGES[player.activeTrack]
      : activePracticeMission?.challenges || []
    : [];

  const monster = isBossBattleOpen ? BUG_KING_BOSS : activePracticeMission?.monster;

  const [challengeIdx, setChallengeIdx] = useState(0);
  const [code, setCode] = useState('');
  const [heroHp, setHeroHp] = useState(100);
  const [monsterHp, setMonsterHp] = useState(100);
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [failCount, setFailCount] = useState(0);
  const [hintIdx, setHintIdx] = useState(-1);
  const [castingAnim, setCastingAnim] = useState(false);
  const [monsterHurt, setMonsterHurt] = useState(false);
  const [battleLog, setBattleLog] = useState<string>('');

  const stats = player ? computeHeroStats(player) : null;

  // Reset arena state when opening a trial or boss battle
  useEffect(() => {
    if (!player || !monster || challenges.length === 0) return;
    const computed = computeHeroStats(player);
    setChallengeIdx(0);
    setCode(challenges[0].starterCode);
    setHeroHp(computed.maxHp);
    setMonsterHp(monster.maxHp);
    setValidation(null);
    setFailCount(0);
    setHintIdx(-1);
    setBattleLog(`“${monster.taunt}”`);
  }, [activePracticeMission?.id, isBossBattleOpen, player?.activeTrack]);

  if (!isOpen || !player || !monster || !stats || challenges.length === 0) {
    return null;
  }

  const currentChallenge = challenges[Math.min(challengeIdx, challenges.length - 1)];
  const pet = PETS[player.avatar.petId] || PETS['byte-owl'];
  const trackMeta = TRACKS[player.activeTrack];
  const unlockedSpells = SPELLS.filter((s) => player.unlockedSpellIds.includes(s.id));

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = code.substring(0, start) + '    ' + code.substring(end);
      setCode(updated);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    }
  };

  const handleAskPetHint = () => {
    const nextHint = Math.min(currentChallenge.hints.length - 1, hintIdx + 1);
    setHintIdx(nextHint);
  };

  const handleCastSpell = () => {
    const res = runChallengeValidation(code, player.activeTrack, currentChallenge, false);
    setValidation(res);

    if (res.passed) {
      playSfx('spell');
      setCastingAnim(true);
      setMonsterHurt(true);

      const isFinalChallenge = challengeIdx + 1 >= challenges.length;
      const damageDealt = isFinalChallenge
        ? monsterHp
        : Math.max(35, Math.ceil(monster.maxHp / challenges.length));

      const nextMonsterHp = Math.max(0, monsterHp - damageDealt);
      setMonsterHp(nextMonsterHp);
      setBattleLog(
        `💥 ${stats.activeSpell.name} struck ${monster.name} for ${damageDealt} arcane damage!`
      );

      setTimeout(() => {
        setCastingAnim(false);
        setMonsterHurt(false);

        if (isFinalChallenge || nextMonsterHp <= 0) {
          setBattleLog(`🏆 ${monster.name}: “${monster.defeatLine}”`);
        } else {
          const nextIdx = challengeIdx + 1;
          setChallengeIdx(nextIdx);
          setCode(challenges[nextIdx].starterCode);
          setValidation(null);
          setFailCount(0);
          setHintIdx(-1);
          setBattleLog(
            `⚡ Round ${nextIdx + 1} of ${challenges.length}! Cast one more spell to finish off ${monster.name}!`
          );
        }
      }, 850);
    } else {
      const nextFails = failCount + 1;
      setFailCount(nextFails);
      // Gentle monster counter-tap mitigated by armor defense; pet heals if low!
      const incoming = Math.max(3, monster.attackPower - stats.defense);
      setHeroHp((hp) => {
        const nextHp = hp - incoming;
        if (nextHp <= 25) {
          setBattleLog(
            `${pet.emoji} ${pet.name} cast Starlight Mend (+35 HP)! Check the friendly spell tip below!`
          );
          return Math.min(stats.maxHp, nextHp + 35);
        }
        return nextHp;
      });

      // Automatically reveal Companion Pet hint if player fails twice!
      if (nextFails >= 2 && hintIdx < 0) {
        setHintIdx(0);
      }
    }
  };

  const battleWon = monsterHp <= 0;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="max-w-6xl w-full parchment-panel rounded-3xl p-4 sm:p-6 max-h-[96vh] overflow-y-auto">
        {/* Top Battle Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-amber-900/20">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 border-2 border-amber-900 flex items-center justify-center">
              <Swords className="w-5 h-5 text-amber-950" />
            </div>
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-amber-900">
                {trackMeta.badgeEmoji} {trackMeta.name} Spellcasting Duel • Challenge{' '}
                {Math.min(challengeIdx + 1, challenges.length)} of {challenges.length}
              </div>
              <h2 className="text-lg sm:text-2xl font-extrabold text-[#2b180a]">
                {isBossBattleOpen
                  ? 'Final Boss: Throne of The Bug King!'
                  : activePracticeMission?.practiceTitle}
              </h2>
            </div>
          </div>

          <button
            id="btn-flee-battle"
            type="button"
            onClick={closeBattleArena}
            className="px-3.5 py-2 rounded-xl bg-amber-900/10 hover:bg-amber-900/20 text-amber-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <X className="w-4 h-4" />
            Return to Island
          </button>
        </div>

        {/* Main Split Layout: Visual Battle Stage (Left) + Kid-Friendly Spell Editor (Right) */}
        <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* LEFT: EXPRESSIVE CARTOON MEDIEVAL ARENA */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl overflow-hidden border-3 border-amber-800 bg-gradient-to-b from-sky-300 via-emerald-200 to-amber-200 p-4 relative shadow-inner">
            {/* HP Bars Row */}
            <div className="grid grid-cols-2 gap-3 z-10">
              {/* Hero HP */}
              <div className="rounded-2xl bg-slate-900/85 border-2 border-emerald-400 p-2.5 text-white">
                <div className="flex items-center justify-between text-xs font-extrabold">
                  <span className="truncate">{player.username}</span>
                  <span className="text-emerald-300">
                    {heroHp}/{stats.maxHp}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-700 mt-1 overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 transition-all duration-300"
                    style={{ width: `${Math.max(8, (heroHp / stats.maxHp) * 100)}%` }}
                  />
                </div>
                <div className="mt-1 flex items-center gap-2 text-[10px] font-bold text-amber-200">
                  <span>⚡ Pwr {stats.spellPower}</span>
                  <span>🛡️ Def {stats.defense}</span>
                </div>
              </div>

              {/* Monster HP */}
              <div className="rounded-2xl bg-slate-900/85 border-2 border-rose-400 p-2.5 text-white">
                <div className="flex items-center justify-between text-xs font-extrabold">
                  <span className="truncate">{monster.name}</span>
                  <span className="text-rose-300">
                    {monsterHp}/{monster.maxHp}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-700 mt-1 overflow-hidden">
                  <div
                    className="h-full bg-rose-500 transition-all duration-500"
                    style={{ width: `${(monsterHp / monster.maxHp) * 100}%` }}
                  />
                </div>
                <div className="mt-1 text-[10px] font-bold text-amber-200 truncate">
                  {monster.title}
                </div>
              </div>
            </div>

            {/* Combatants Stage */}
            <div className="relative my-4 py-4 flex items-center justify-between px-2">
              <div className="relative z-10">
                <HeroAvatarSvg
                  avatar={player.avatar}
                  equipped={player.equipped}
                  size={138}
                  showPet={true}
                  casting={castingAnim}
                />
              </div>

              {/* Animated Spell Beam Effect */}
              {castingAnim && (
                <div className="absolute inset-x-24 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center pointer-events-none">
                  <div
                    className="w-full h-6 rounded-full animate-pulse shadow-2xl"
                    style={{
                      background: `linear-gradient(90deg, #fde047, ${stats.activeSpell.colorHex}, #ffffff)`,
                    }}
                  />
                </div>
              )}

              <div className={`relative z-10 transition-opacity ${battleWon ? 'opacity-35 scale-90' : ''}`}>
                <MonsterSvg monster={monster} size={142} hurt={monsterHurt} />
              </div>
            </div>

            {/* Arena Action Announcer */}
            <div className="rounded-2xl bg-[#2b180a]/90 border-2 border-amber-400 p-3 text-amber-50 text-xs sm:text-sm font-bold leading-snug">
              {battleLog}
            </div>
          </div>

          {/* RIGHT: KID-FRIENDLY SPELL CODE EDITOR */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-3">
            {battleWon ? (
              /* VICTORY CELEBRATION CARD INSIDE ARENA */
              <div className="h-full rounded-3xl bg-white/95 border-3 border-emerald-500 p-6 flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 border-3 border-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Spellcasting Victory! 🌟
                </h3>
                <p className="text-base font-bold text-slate-700 max-w-md">
                  You defeated <strong>{monster.name}</strong> with clean, bug-free{' '}
                  <strong>{trackMeta.name}</strong> code!
                </p>

                <button
                  id="btn-collect-battle-victory"
                  type="button"
                  onClick={() => {
                    if (isBossBattleOpen) completeBossBattle();
                    else if (activePracticeMission) completePracticeMission(activePracticeMission.id);
                  }}
                  className="royal-gold-btn px-8 py-4 rounded-2xl font-extrabold text-lg flex items-center gap-2 cursor-pointer animate-pulse-gentle"
                >
                  <Sparkles className="w-6 h-6" />
                  Unlock Spells, Gear &amp; Next Quest!
                </button>
              </div>
            ) : (
              <>
                {/* Active Spell Selector Bar */}
                <div className="rounded-2xl bg-white/85 border-2 border-amber-800/30 p-3">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-900 mb-1.5 flex items-center gap-1.5">
                    <Wand2 className="w-3.5 h-3.5" />
                    Choose Active Combat Spell (Boosts Damage!)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {unlockedSpells.map((sp) => {
                      const selected = sp.id === player.selectedSpellId;
                      return (
                        <button
                          key={sp.id}
                          type="button"
                          onClick={() => selectSpell(sp.id)}
                          className={`px-3 py-1 rounded-xl text-xs font-extrabold border-2 cursor-pointer transition flex items-center gap-1.5 ${
                            selected
                              ? 'bg-amber-400 border-amber-900 text-amber-950 shadow-xs'
                              : 'bg-amber-50 border-amber-800/25 text-slate-800 hover:bg-amber-100'
                          }`}
                        >
                          <Flame className="w-3.5 h-3.5" style={{ color: sp.colorHex }} />
                          <span>{sp.name}</span>
                          <span className="opacity-75">(+{sp.powerBonus})</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Challenge Mission Prompt */}
                <div className="rounded-2xl bg-white/95 border-2 border-amber-700/50 p-4">
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                    🎯 {currentChallenge.title}
                  </h3>
                  <p className="text-sm font-bold text-slate-700 mt-1">
                    {currentChallenge.storyPrompt}
                  </p>
                  <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-100 text-emerald-950 text-xs font-extrabold">
                    <span>Spell Goal:</span>
                    <span>{currentChallenge.goalBullet}</span>
                  </div>
                </div>

                {/* High-Contrast Large-Font Code Editor */}
                <div className="rounded-2xl overflow-hidden border-3 border-amber-600 bg-[#0d1b2a] shadow-lg">
                  <div className="bg-[#1b2d42] px-4 py-2 flex items-center justify-between text-xs font-extrabold text-amber-200">
                    <span>📜 {trackMeta.name} Incantation Scroll</span>
                    <button
                      type="button"
                      onClick={() => {
                        setCode(currentChallenge.starterCode);
                        setValidation(null);
                      }}
                      className="inline-flex items-center gap-1 text-amber-300 hover:text-white cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset Starter Code
                    </button>
                  </div>

                  <textarea
                    id="battle-code-editor"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    onKeyDown={handleKeyDown}
                    rows={6}
                    spellCheck={false}
                    className="code-editor w-full bg-[#0d1b2a] text-emerald-300 p-4 text-base sm:text-lg font-semibold leading-relaxed focus:outline-none resize-y"
                  />
                </div>

                {/* Companion Pet Hint Bubble (when clicked or after 2 misses) */}
                {hintIdx >= 0 && (
                  <div className="rounded-2xl bg-amber-100 border-2 border-amber-600 p-3.5 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <span className="text-2xl">{pet.emoji}</span>
                      <div>
                        <div className="text-xs font-extrabold text-amber-900">
                          {pet.name}’s Gentle Clue ({hintIdx + 1}/{currentChallenge.hints.length}):
                        </div>
                        <p className="text-sm font-bold text-amber-950 mt-0.5">
                          {currentChallenge.hints[hintIdx]}
                        </p>
                      </div>
                    </div>

                    {failCount >= 2 && (
                      <button
                        type="button"
                        onClick={() => setCode(currentChallenge.solutionCode)}
                        className="shrink-0 px-3 py-1.5 rounded-xl bg-amber-300 hover:bg-amber-400 border border-amber-800 text-amber-950 text-xs font-extrabold cursor-pointer"
                      >
                        Fill Guided Spell ✨
                      </button>
                    )}
                  </div>
                )}

                {/* Encouraging Compiler Feedback & Test Results */}
                {validation && (
                  <div
                    className={`rounded-2xl p-3.5 border-2 ${
                      validation.passed
                        ? 'bg-emerald-100 border-emerald-600 text-emerald-950'
                        : 'bg-amber-50 border-amber-600 text-amber-950'
                    }`}
                  >
                    <div className="font-extrabold text-sm">{validation.friendlyMessage}</div>
                    {validation.testResults.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {validation.testResults.map((tr, i) => (
                          <div
                            key={i}
                            className="text-xs font-code font-bold flex flex-wrap items-center justify-between bg-white/75 rounded-lg px-2.5 py-1"
                          >
                            <span>
                              {tr.passed ? '✅' : '🔮'} {tr.description}
                            </span>
                            <span>
                              Expected: {tr.expected} | Got: {tr.actual}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Action Buttons: Ask Pet for Hint + Cast Spell! */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    id="btn-ask-pet-hint"
                    type="button"
                    onClick={handleAskPetHint}
                    className={`px-4 py-3 rounded-2xl border-2 font-extrabold text-sm flex items-center gap-2 cursor-pointer transition ${
                      failCount >= 2
                        ? 'bg-amber-300 border-amber-900 text-amber-950 animate-pulse-gentle'
                        : 'bg-amber-100 hover:bg-amber-200 border-amber-700 text-amber-950'
                    }`}
                  >
                    <HelpCircle className="w-4 h-4" />
                    Ask {pet.name.split(' ')[0]} for a Hint {pet.emoji}
                  </button>

                  <button
                    id="btn-cast-spell-run"
                    type="button"
                    onClick={handleCastSpell}
                    className="emerald-action-btn px-7 py-3.5 rounded-2xl font-extrabold text-base sm:text-lg flex items-center gap-2 cursor-pointer"
                  >
                    <Shield className="w-5 h-5" />
                    Cast {stats.activeSpell.name}! (Run Code)
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
