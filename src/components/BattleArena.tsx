import {
  BookOpen,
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
import React, { useEffect, useRef, useState } from 'react';
import { useGame } from '../context/GameContext';
import { BUG_KING_BOSS, FINAL_BOSS_CHALLENGES, PETS, TRACKS } from '../data/curriculums';
import { SPELLS, computeHeroStats } from '../data/questsAndItems';
import { getTutorGuideForChallenge } from '../data/teachingGuides';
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
    openLearningMission,
    selectSpell,
  } = useGame();

  const editorRef = useRef<HTMLTextAreaElement | null>(null);
  const isOpen = Boolean(player && (activePracticeMission || isBossBattleOpen));

  const challenges = player
    ? isBossBattleOpen
      ? FINAL_BOSS_CHALLENGES[player.activeTrack]
      : activePracticeMission?.challenges || []
    : [];

  const monster = isBossBattleOpen ? BUG_KING_BOSS : activePracticeMission?.monster;

  const [challengeIdx, setChallengeIdx] = useState(0);
  const [code, setCode] = useState('');
  const [guidedMode, setGuidedMode] = useState(true);
  const [showTwinExample, setShowTwinExample] = useState(true);
  const [heroHp, setHeroHp] = useState(100);
  const [monsterHp, setMonsterHp] = useState(100);
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [castingAnim, setCastingAnim] = useState(false);
  const [monsterHurt, setMonsterHurt] = useState(false);
  const [battleLog, setBattleLog] = useState<string>('');

  const stats = player ? computeHeroStats(player) : null;

  useEffect(() => {
    if (!player || !monster || challenges.length === 0) return;
    const computed = computeHeroStats(player);
    setChallengeIdx(0);
    setCode(challenges[0].starterCode);
    setHeroHp(computed.maxHp);
    setMonsterHp(monster.maxHp);
    setValidation(null);
    setBattleLog(`“${monster.taunt}”`);
  }, [activePracticeMission?.id, isBossBattleOpen, player?.activeTrack]);

  if (!isOpen || !player || !monster || !stats || challenges.length === 0) {
    return null;
  }

  const currentChallenge = challenges[Math.min(challengeIdx, challenges.length - 1)];
  const tutor = getTutorGuideForChallenge(currentChallenge, player.activeTrack);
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

  /** Inserts a clicked Rune Stone right at the cursor or at the end of the incomplete line! */
  const insertRuneTile = (tile: string) => {
    playSfx('click');
    const el = editorRef.current;
    if (el && document.activeElement === el) {
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = code.slice(0, start) + tile + code.slice(end);
      setCode(next);
      requestAnimationFrame(() => {
        el.focus();
        el.selectionStart = el.selectionEnd = start + tile.length;
      });
      return;
    }
    setCode((prev) => prev + tile);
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
        `⚜ ${stats.activeSpell.name} struck ${monster.name} for ${damageDealt} arcane damage!`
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
          setBattleLog(
            `⚔️ Round ${nextIdx + 1} of ${challenges.length}! Follow the Step-by-Step Guide to finish ${monster.name}!`
          );
        }
      }, 850);
    } else {
      playSfx('error');
      const incoming = Math.max(3, monster.attackPower - stats.defense);
      setHeroHp((hp) => {
        const nextHp = hp - incoming;
        if (nextHp <= 25) {
          setBattleLog(
            `${pet.emoji} ${pet.name} cast Sanctuary Heal (+40 HP)! Read the Twin Worked Example on the right!`
          );
          return Math.min(stats.maxHp, nextHp + 40);
        }
        return nextHp;
      });
      setGuidedMode(true);
      setShowTwinExample(true);
    }
  };

  const battleWon = monsterHp <= 0;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="max-w-6xl w-full parchment-panel p-4 sm:p-6 max-h-[96vh] overflow-y-auto">
        {/* Medieval Heraldic Arena Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-[#7c5325]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full wax-seal flex items-center justify-center">
              <Swords className="w-5 h-5 text-amber-100" />
            </div>
            <div>
              <div className="text-xs font-display font-bold uppercase tracking-widest text-[#7c2d12]">
                {trackMeta.badgeEmoji} {trackMeta.orderTitle} • Trial{' '}
                {Math.min(challengeIdx + 1, challenges.length)} of {challenges.length}
              </div>
              <h2 className="text-lg sm:text-2xl font-display font-extrabold text-[#241407]">
                {isBossBattleOpen
                  ? 'Throne of Malakor, The Bug King'
                  : activePracticeMission?.practiceTitle}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activePracticeMission && (
              <button
                type="button"
                onClick={() => {
                  const m = activePracticeMission;
                  closeBattleArena();
                  openLearningMission(m);
                }}
                className="px-3 py-2 rounded-md royal-wood-panel text-amber-200 hover:text-white font-display font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-amber-400" />
                Re-Open Lesson Scroll
              </button>
            )}
            <button
              id="btn-flee-battle"
              type="button"
              onClick={closeBattleArena}
              className="px-3 py-2 rounded-md royal-wood-panel text-amber-200 hover:text-white font-display font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <X className="w-4 h-4" />
              Retreat to Courtyard
            </button>
          </div>
        </div>

        {/* Main Split Layout: Torchlit Castle Courtyard Stage (Left) + Guided Spell Workshop (Right) */}
        <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* LEFT: TORCHLIT MEDIEVAL STONE COURTYARD ARENA */}
          <div className="lg:col-span-5 flex flex-col justify-between castle-stone-panel p-4 relative overflow-hidden">
            {/* Decorative Stone Battlement Arch & Torch Glow */}
            <div
              className="pointer-events-none absolute inset-0 opacity-35"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 20% 35%, rgba(245, 158, 11, 0.45), transparent 50%), radial-gradient(circle at 80% 35%, rgba(220, 38, 38, 0.35), transparent 50%)',
              }}
            />

            {/* Iron-Riveted Combatant Health Plaques */}
            <div className="relative z-10 grid grid-cols-2 gap-2.5">
              <div className="rounded-md bg-[#16120f] border-2 border-[#b8832f] p-2.5 text-amber-50">
                <div className="flex items-center justify-between text-xs font-display font-bold">
                  <span className="truncate">{player.username}</span>
                  <span className="text-emerald-400">
                    {heroHp}/{stats.maxHp}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-sm bg-stone-800 mt-1 overflow-hidden border border-stone-600">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-700 to-emerald-400 transition-all duration-300"
                    style={{ width: `${Math.max(8, (heroHp / stats.maxHp) * 100)}%` }}
                  />
                </div>
                <div className="mt-1 flex items-center gap-2 text-[10px] font-bold text-amber-300/90">
                  <span>⚔️ {stats.spellPower} Pwr</span>
                  <span>🛡️ {stats.defense} Def</span>
                </div>
              </div>

              <div className="rounded-md bg-[#16120f] border-2 border-[#991b1b] p-2.5 text-amber-50">
                <div className="flex items-center justify-between text-xs font-display font-bold">
                  <span className="truncate">{monster.name}</span>
                  <span className="text-rose-400">
                    {monsterHp}/{monster.maxHp}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-sm bg-stone-800 mt-1 overflow-hidden border border-stone-600">
                  <div
                    className="h-full bg-gradient-to-r from-red-800 to-red-500 transition-all duration-500"
                    style={{ width: `${(monsterHp / monster.maxHp) * 100}%` }}
                  />
                </div>
                <div className="mt-1 text-[10px] font-bold text-amber-200/80 truncate">
                  {monster.title}
                </div>
              </div>
            </div>

            {/* Cobblestone Arena Floor + Combatants */}
            <div className="relative my-3 py-4 flex items-center justify-between px-2 z-10">
              <div>
                <HeroAvatarSvg
                  avatar={player.avatar}
                  equipped={player.equipped}
                  size={132}
                  showPet={true}
                  casting={castingAnim}
                />
              </div>

              {castingAnim && (
                <div className="absolute inset-x-24 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center pointer-events-none">
                  <div
                    className="w-full h-5 rounded-full animate-pulse shadow-2xl"
                    style={{
                      background: `linear-gradient(90deg, #fde047, ${stats.activeSpell.colorHex}, #ffffff)`,
                    }}
                  />
                </div>
              )}

              <div className={`transition-opacity ${battleWon ? 'opacity-30 scale-90' : ''}`}>
                <MonsterSvg monster={monster} size={136} hurt={monsterHurt} />
              </div>
            </div>

            {/* Active Spell Crest Selector */}
            <div className="relative z-10 rounded-md bg-[#18130f]/90 border border-[#6b5b4b] p-2.5 mb-2">
              <div className="text-[10px] font-display font-bold uppercase tracking-wider text-amber-300 mb-1.5 flex items-center gap-1">
                <Wand2 className="w-3 h-3" />
                Equipped Grimoire Spell:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {unlockedSpells.map((sp) => {
                  const selected = sp.id === player.selectedSpellId;
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => selectSpell(sp.id)}
                      className={`px-2.5 py-1 rounded text-[11px] font-display font-bold border cursor-pointer transition flex items-center gap-1 ${
                        selected
                          ? 'bg-[#d49b35] border-amber-200 text-[#1e1004]'
                          : 'bg-[#2b231d] border-[#6b5b4b] text-amber-100 hover:bg-[#3d3128]'
                      }`}
                    >
                      <Flame className="w-3 h-3" style={{ color: selected ? '#7c2d12' : sp.colorHex }} />
                      <span>{sp.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Herald's Battle Chronicle */}
            <div className="relative z-10 royal-wood-panel p-3 text-amber-100 text-xs sm:text-sm font-manuscript font-semibold leading-snug">
              {battleLog}
            </div>
          </div>

          {/* RIGHT: STEP-BY-STEP APPRENTICE SPELL WORKSHOP */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-3">
            {battleWon ? (
              <div className="h-full vellum-card p-6 flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-16 h-16 rounded-full wax-seal flex items-center justify-center">
                  <CheckCircle2 className="w-9 h-9 text-amber-100" />
                </div>
                <h3 className="text-2xl sm:text-3xl font-display font-extrabold text-[#241407]">
                   Glorious Spellcasting Victory!
                </h3>
                <p className="font-manuscript text-lg font-semibold text-[#3a2313] max-w-md">
                  Thy <strong>{trackMeta.name}</strong> incantation vanquished{' '}
                  <strong>{monster.name}</strong>! Claim thy new spells and royal armor!
                </p>

                <button
                  id="btn-collect-battle-victory"
                  type="button"
                  onClick={() => {
                    if (isBossBattleOpen) completeBossBattle();
                    else if (activePracticeMission) completePracticeMission(activePracticeMission.id);
                  }}
                  className="royal-gold-btn px-8 py-4 font-extrabold text-base sm:text-lg flex items-center gap-2 cursor-pointer animate-pulse-gentle"
                >
                  <Sparkles className="w-5 h-5" />
                  Claim Spoils &amp; Advance Quest!
                </button>
              </div>
            ) : (
              <>
                {/* Apprentice Training Mode Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 vellum-card px-3.5 py-2">
                  <span className="text-xs font-display font-extrabold text-[#5c2d0c]">
                    🎓 Teaching Assistance:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setGuidedMode(true)}
                      className={`px-3 py-1 rounded text-xs font-display font-bold border cursor-pointer ${
                        guidedMode
                          ? 'bg-[#196f3d] text-amber-100 border-[#092916]'
                          : 'bg-[#ead3a3] text-[#241407] border-[#8c6230]'
                      }`}
                    >
                      🧭 Guided Step-by-Step (Beginner)
                    </button>
                    <button
                      type="button"
                      onClick={() => setGuidedMode(false)}
                      className={`px-3 py-1 rounded text-xs font-display font-bold border cursor-pointer ${
                        !guidedMode
                          ? 'bg-[#8b1e1e] text-amber-100 border-[#2e0505]'
                          : 'bg-[#ead3a3] text-[#241407] border-[#8c6230]'
                      }`}
                    >
                      ⚔️ Solo Knight (No Hints)
                    </button>
                  </div>
                </div>

                {/* Challenge Goal + Guided Step-by-Step Tutor + Twin Worked Example */}
                <div className="vellum-card p-3.5 space-y-3">
                  <div>
                    <h3 className="text-base sm:text-lg font-display font-extrabold text-[#241407]">
                      📜 {currentChallenge.title}
                    </h3>
                    <p className="text-xs sm:text-sm font-semibold text-[#3a2313] mt-0.5">
                      {currentChallenge.storyPrompt}
                    </p>
                  </div>

                  {guidedMode && (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-[#8c6230]/40">
                      {/* Left Half: Numbered Baby-Step Instructions with Live Auto-Checks! */}
                      <div className="md:col-span-7 space-y-1.5">
                        <div className="text-[11px] font-display font-extrabold uppercase tracking-wider text-[#7c2d12]">
                          👣 Step-by-Step Instructions:
                        </div>
                        <p className="text-xs font-semibold text-[#4a2c11] leading-snug">
                          {tutor.conceptRecap}
                        </p>
                        {tutor.babySteps.map((bs, idx) => {
                          const done = bs.checkSubstring ? code.includes(bs.checkSubstring) : false;
                          return (
                            <div
                              key={idx}
                              className={`p-2 rounded border text-xs transition ${
                                done
                                  ? 'bg-[#dcfce7] border-[#166534] text-[#052e16]'
                                  : 'bg-[#f8ecd0] border-[#8c6230] text-[#241407]'
                              }`}
                            >
                              <div className="font-bold">
                                {done ? '✅' : `Step ${idx + 1}:`} {bs.instruction}
                              </div>
                              <div className="text-[11px] opacity-80 mt-0.5">
                                💡 <em>Why:</em> {bs.whyItWorks}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Right Half: Side-by-Side Twin Worked Example */}
                      <div className="md:col-span-5 flex flex-col justify-between rounded-md bg-[#1d222b] border-2 border-[#8c6230] p-2.5 text-amber-100">
                        <div>
                          <div className="flex items-center justify-between text-[11px] font-display font-bold text-amber-300 mb-1">
                            <span>📖 {tutor.mirrorTitle}</span>
                            <button
                              type="button"
                              onClick={() => setShowTwinExample((s) => !s)}
                              className="underline text-[10px] cursor-pointer"
                            >
                              {showTwinExample ? 'Hide' : 'Show'}
                            </button>
                          </div>
                          {showTwinExample && (
                            <>
                              <pre className="font-code text-xs text-emerald-300 bg-black/40 p-2 rounded overflow-x-auto leading-relaxed">
                                <code>{tutor.mirrorCode}</code>
                              </pre>
                              <p className="text-[11px] text-amber-200/90 mt-1.5 leading-snug">
                                {tutor.mirrorExplanation}
                              </p>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Tap-to-Insert Rune Stones (Beginner Word Bank!) */}
                {guidedMode && tutor.runeTiles.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 px-1">
                    <span className="text-xs font-display font-extrabold text-[#4a2c11]">
                      🪨 Tap Rune Stones to Insert:
                    </span>
                    {tutor.runeTiles.map((tile, idx) => (
                      <button
                        key={`${tile}-${idx}`}
                        type="button"
                        onClick={() => insertRuneTile(tile)}
                        className="px-2.5 py-1 rounded bg-[#3f2411] hover:bg-[#593419] border-2 border-[#c8963e] text-amber-200 font-code text-xs font-bold cursor-pointer shadow-xs active:translate-y-0.5"
                      >
                        {tile}
                      </button>
                    ))}
                  </div>
                )}

                {/* Inscribed Rune Slate Code Editor */}
                <div className="rune-code-slate overflow-hidden">
                  <div className="bg-[#281d15] border-b border-[#8c6230] px-4 py-1.5 flex items-center justify-between text-xs font-display font-bold text-amber-200">
                    <span>✒️ {trackMeta.name} Rune Slate (Type Here or Tap Rune Stones Above)</span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          playSfx('click');
                          setCode(currentChallenge.solutionCode);
                        }}
                        className="text-emerald-300 hover:text-emerald-200 underline cursor-pointer"
                      >
                        ✨ Show Solved Spell
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCode(currentChallenge.starterCode);
                          setValidation(null);
                        }}
                        className="inline-flex items-center gap-1 text-amber-300 hover:text-white cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset
                      </button>
                    </div>
                  </div>

                  <textarea
                    id="battle-code-editor"
                    ref={editorRef}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    onKeyDown={handleKeyDown}
                    rows={5}
                    spellCheck={false}
                    className="code-editor w-full bg-[#11151c] text-emerald-300 p-3.5 text-base sm:text-lg font-semibold leading-relaxed focus:outline-none resize-y"
                  />
                </div>

                {/* Friendly Compiler Feedback & Test Crystals */}
                {validation && (
                  <div
                    className={`rounded-md p-3 border-2 ${
                      validation.passed
                        ? 'bg-[#dcfce7] border-[#166534] text-[#052e16]'
                        : 'bg-[#fef3c7] border-[#b45309] text-[#451a03]'
                    }`}
                  >
                    <div className="font-bold text-sm">{validation.friendlyMessage}</div>
                    {validation.testResults.length > 0 && (
                      <div className="mt-1.5 space-y-1">
                        {validation.testResults.map((tr, i) => (
                          <div
                            key={i}
                            className="text-xs font-code font-bold flex flex-wrap items-center justify-between bg-white/65 rounded px-2.5 py-1"
                          >
                            <span>
                              {tr.passed ? '✅' : '🔮'} {tr.description}
                            </span>
                            <span>
                              Expected: {tr.expected} | Yours: {tr.actual}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Bottom Cast Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    id="btn-ask-pet-hint"
                    type="button"
                    onClick={() => {
                      playSfx('click');
                      setGuidedMode(true);
                      setShowTwinExample(true);
                      setBattleLog(`${pet.emoji} ${pet.name}: “${currentChallenge.hints[0]}”`);
                    }}
                    className="px-4 py-2.5 rounded-md royal-wood-panel text-amber-200 hover:text-white font-display font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4 text-amber-400" />
                    Ask {pet.name.split(' ')[0]} for Advice {pet.emoji}
                  </button>

                  <button
                    id="btn-cast-spell-run"
                    type="button"
                    onClick={handleCastSpell}
                    className="emerald-action-btn px-7 py-3 font-extrabold text-sm sm:text-base flex items-center gap-2 cursor-pointer"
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
