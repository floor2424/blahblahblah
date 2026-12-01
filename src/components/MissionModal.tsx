import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Play,
  Sparkles,
  StepForward,
  X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useGame } from '../context/GameContext';
import { PETS } from '../data/curriculums';
import { EQUIPMENT_ITEMS } from '../data/questsAndItems';
import {
  buildSlideWalkthrough,
  extractInteractiveTokens,
  getTutorGuideForChallenge,
} from '../data/teachingGuides';
import { runChallengeValidation } from '../utils/codeRunner';
import { playSfx } from '../utils/soundEffects';

export const MissionModal: React.FC = () => {
  const {
    player,
    activeLearningMission,
    closeLearningMission,
    completeLearningMission,
    openPracticeMission,
    activeSideQuest,
    closeSideQuest,
    completeSideQuest,
  } = useGame();

  const [stepIdx, setStepIdx] = useState(0);
  const [selectedTokenIdx, setSelectedTokenIdx] = useState(0);
  const [traceIdx, setTraceIdx] = useState(0);
  const [showZeroPrimer, setShowZeroPrimer] = useState(false);

  const [selectedChoice, setSelectedChoice] = useState<string>('');
  const [blankInput, setBlankInput] = useState<string>('');
  const [warmupFeedback, setWarmupFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  // Side Quest coding state
  const [sqStage, setSqStage] = useState<'warmup' | 'code'>('warmup');
  const [sqCode, setSqCode] = useState<string>('');
  const [sqFeedback, setSqFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    setStepIdx(0);
    setSelectedTokenIdx(0);
    setTraceIdx(0);
    setSelectedChoice('');
    setBlankInput('');
    setWarmupFeedback(null);
    setShowZeroPrimer(activeLearningMission?.chapterIndex === 1);
  }, [activeLearningMission?.id]);

  useEffect(() => {
    setSelectedTokenIdx(0);
    setTraceIdx(0);
  }, [stepIdx]);

  useEffect(() => {
    if (activeSideQuest) {
      setSqStage('warmup');
      setSelectedChoice('');
      setWarmupFeedback(null);
      setSqCode(activeSideQuest.codingMiniTask.starterCode);
      setSqFeedback(null);
    }
  }, [activeSideQuest?.id]);

  if (!player) return null;
  const pet = PETS[player.avatar.petId] || PETS['byte-owl'];

  // ==========================================================================
  // MODE A: ILLUMINATED ROYAL MANUSCRIPT — ZERO-TO-HERO CODING LESSON
  // ==========================================================================
  if (activeLearningMission) {
    const m = activeLearningMission;
    const totalSlides = m.slides.length;
    const totalSteps = totalSlides + m.warmups.length;
    const isSlide = stepIdx < totalSlides;
    const currentSlide = isSlide ? m.slides[stepIdx] : null;
    const currentWarmup = !isSlide ? m.warmups[stepIdx - totalSlides] : null;

    const slideTokens = currentSlide ? extractInteractiveTokens(currentSlide.codeExample) : [];
    const activeToken = slideTokens[Math.min(selectedTokenIdx, Math.max(0, slideTokens.length - 1))];
    const traceSteps = currentSlide ? buildSlideWalkthrough(currentSlide.codeExample) : [];
    const currentTrace = traceSteps[Math.min(traceIdx, Math.max(0, traceSteps.length - 1))];
    const codeLines = currentSlide
      ? currentSlide.codeExample.split('\n').filter((l) => l.trim().length > 0)
      : [];

    const handleCheckWarmup = () => {
      if (!currentWarmup) return;
      if (currentWarmup.type === 'multiple-choice') {
        if (!selectedChoice) return;
        const ok = selectedChoice === currentWarmup.correctAnswer;
        playSfx(ok ? 'scroll' : 'error');
        setWarmupFeedback({
          ok,
          text: ok
            ? `⚜ ${currentWarmup.friendlyExplanation}`
            : `Not quite yet, young apprentice! Compare your choice with the illuminated code example—the correct rune is \`${currentWarmup.correctAnswer}\`. Tap it and check again!`,
        });
      } else {
        const clean = blankInput.trim();
        const accepted = currentWarmup.acceptedAnswers || [currentWarmup.correctAnswer];
        const ok = accepted.some((a) => a.toLowerCase() === clean.toLowerCase());
        playSfx(ok ? 'scroll' : 'error');
        setWarmupFeedback({
          ok,
          text: ok
            ? `⚜ ${currentWarmup.friendlyExplanation}`
            : `Here is a gentle hand: type \`${currentWarmup.correctAnswer}\` right into the box above! (${currentWarmup.friendlyExplanation})`,
        });
      }
    };

    const advanceStep = () => {
      playSfx('scroll');
      if (stepIdx + 1 < totalSteps) {
        setStepIdx(stepIdx + 1);
        setSelectedChoice('');
        setBlankInput('');
        setWarmupFeedback(null);
      } else {
        completeLearningMission(m.id);
      }
    };

    const finishAndStartPractice = () => {
      completeLearningMission(m.id);
      setTimeout(() => {
        openPracticeMission(m);
      }, 60);
    };

    return (
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-5">
        <div className="max-w-3xl w-full parchment-panel p-4 sm:p-7 max-h-[94vh] overflow-y-auto">
          {/* Illuminated Medieval Scroll Header */}
          <div className="flex items-start justify-between gap-3 pb-3 border-b-2 border-[#7c5325]">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full wax-seal flex items-center justify-center shrink-0 font-display font-extrabold text-lg">
                ⚜
              </div>
              <div>
                <div className="text-xs font-display font-bold uppercase tracking-widest text-[#7c2d12]">
                  {m.conceptBadge} • Taught by {m.mentorName}
                </div>
                <h2 className="text-xl sm:text-2xl font-display font-extrabold text-[#241407]">
                  {m.learningTitle}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={closeLearningMission}
              className="p-2 rounded-md royal-wood-panel text-amber-200 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Zero-Prior-Knowledge Primer Banner (Always Toggleable!) */}
          <div className="mt-3">
            <button
              type="button"
              onClick={() => setShowZeroPrimer((v) => !v)}
              className="w-full text-left px-3.5 py-2 rounded-md bg-[#3f2411] border-2 border-[#c8963e] text-amber-100 text-xs font-display font-bold flex items-center justify-between cursor-pointer"
            >
              <span>📜 Brand New to Coding? Click Here for the 3 Royal Rules of Code!</span>
              <span className="text-amber-300">{showZeroPrimer ? '▲ Hide' : '▼ Read Rules'}</span>
            </button>

            {showZeroPrimer && (
              <div className="mt-2 vellum-card p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs text-[#2b180a]">
                <div className="p-2.5 rounded bg-[#ead3a3]/60 border border-[#8c6230]/50">
                  <div className="font-display font-extrabold text-[#7c2d12] mb-1">
                    1. Top-to-Bottom Recipe
                  </div>
                  <p className="font-semibold leading-snug">
                    Computers read your scroll from <strong>Line 1 downward</strong>, one step at a time—just like baking bread!
                  </p>
                </div>
                <div className="p-2.5 rounded bg-[#ead3a3]/60 border border-[#8c6230]/50">
                  <div className="font-display font-extrabold text-[#7c2d12] mb-1">
                    2. What `=` Really Means
                  </div>
                  <p className="font-semibold leading-snug">
                    <code>mana = 50</code> puts the right side (<code>50</code>) <strong>inside</strong> the named chest on the left (<code>mana</code>)!
                  </p>
                </div>
                <div className="p-2.5 rounded bg-[#ead3a3]/60 border border-[#8c6230]/50">
                  <div className="font-display font-extrabold text-[#7c2d12] mb-1">
                    3. Exact Rune Spelling
                  </div>
                  <p className="font-semibold leading-snug">
                    Capital letters &amp; symbols matter! <code>mana</code> and <code>Mana</code> look like two different chests to a golem.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Manuscript Chapter Progress Seals */}
          <div className="flex items-center justify-center gap-2 my-3.5">
            {Array.from({ length: totalSteps }).map((_, idx) => (
              <div
                key={idx}
                className={`h-2.5 rounded-sm transition-all border border-[#4a2c11] ${
                  idx === stepIdx
                    ? 'w-10 bg-[#b91c1c]'
                    : idx < stepIdx
                    ? 'w-5 bg-[#196f3d]'
                    : 'w-5 bg-[#d7b77a]'
                }`}
              />
            ))}
          </div>

          {/* LESSON SLIDE WITH INTERACTIVE TOKEN BREAKDOWN + LIVE MEMORY STEPPER */}
          {isSlide && currentSlide ? (
            <div className="space-y-4">
              <div className="vellum-card p-4 sm:p-5">
                <h3 className="text-lg sm:text-xl font-display font-extrabold text-[#241407] mb-2 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#8b1e1e]" />
                  {currentSlide.title}
                </h3>
                <p className="font-manuscript text-lg sm:text-xl font-semibold text-[#2e1a09] leading-relaxed">
                  {currentSlide.storyText}
                </p>

                {/* Inscribed Rune Slate + Interactive Step-by-Step Simulator */}
                <div className="mt-4 rune-code-slate p-4 text-amber-50">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2.5 border-b border-amber-500/25">
                    <span className="text-xs font-display font-bold uppercase tracking-wider text-amber-300">
                      ⚱️ Watch This Spell Execute Line-by-Line
                    </span>
                    {traceSteps.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          playSfx('click');
                          setTraceIdx((i) => (i + 1) % traceSteps.length);
                        }}
                        className="royal-gold-btn px-3 py-1 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <StepForward className="w-3.5 h-3.5" />
                        Step Line ({traceIdx + 1}/{traceSteps.length})
                      </button>
                    )}
                  </div>

                  {/* Highlighted Lines */}
                  <div className="space-y-1 font-code text-sm sm:text-base">
                    {codeLines.map((line, lIdx) => {
                      const isCurrentLine = currentTrace?.lineIndex === lIdx;
                      return (
                        <div
                          key={lIdx}
                          onClick={() => setTraceIdx(Math.min(lIdx, traceSteps.length - 1))}
                          className={`px-3 py-1 rounded cursor-pointer transition flex items-center gap-3 ${
                            isCurrentLine
                              ? 'bg-amber-500/25 border-l-4 border-amber-400 text-amber-100 font-bold'
                              : 'text-emerald-300/90 hover:bg-white/5'
                          }`}
                        >
                          <span className="text-xs text-amber-400/70 select-none w-4">
                            {lIdx + 1}
                          </span>
                          <span className="whitespace-pre">{line}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Live Narrator & Memory Chests */}
                  {currentTrace && (
                    <div className="mt-3 pt-3 border-t border-amber-500/25 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                      <div className="md:col-span-7 text-xs sm:text-sm font-semibold text-amber-200">
                        👉 <strong>Line {currentTrace.lineIndex + 1} Action:</strong>{' '}
                        {currentTrace.explanation}
                      </div>
                      <div className="md:col-span-5 flex flex-wrap gap-1.5 justify-end">
                        {currentTrace.memoryBoxes.length === 0 ? (
                          <span className="text-[11px] text-slate-400 italic">
                            Memory chests appear as lines run...
                          </span>
                        ) : (
                          currentTrace.memoryBoxes.map((mb) => (
                            <div
                              key={mb.label}
                              className="px-2.5 py-1 rounded bg-[#2a1d12] border border-amber-400/70 text-xs font-code"
                            >
                              <span className="text-amber-300 font-bold">{mb.label}:</span>{' '}
                              <span className="text-emerald-300">{mb.value}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* PIECE-BY-PIECE RUNE ANATOMY (Teaches Every Single Word & Symbol!) */}
                {slideTokens.length > 0 && (
                  <div className="mt-4 rounded-md bg-[#ead3a3]/75 border-2 border-[#8c6230] p-3.5">
                    <div className="text-xs font-display font-extrabold uppercase tracking-wider text-[#5c2d0c] mb-2">
                      🔍 What Does Each Word &amp; Symbol Mean? (Tap Any Rune!)
                    </div>
                    <div className="flex flex-wrap gap-1.5 mb-2.5">
                      {slideTokens.map((tok, tIdx) => (
                        <button
                          key={tok.token}
                          type="button"
                          onClick={() => {
                            playSfx('click');
                            setSelectedTokenIdx(tIdx);
                          }}
                          className={`px-3 py-1 rounded font-code text-xs sm:text-sm font-bold border-2 cursor-pointer transition ${
                            tIdx === selectedTokenIdx
                              ? 'bg-[#8b1e1e] text-amber-100 border-[#2e0505] shadow'
                              : 'bg-[#fbf3df] text-[#241407] border-[#8c6230] hover:bg-amber-200'
                          }`}
                        >
                          {tok.token}
                        </button>
                      ))}
                    </div>

                    {activeToken && (
                      <div className="vellum-card p-3 text-xs sm:text-sm space-y-1">
                        <div className="font-display font-extrabold text-[#7c2d12]">
                          ⚜ {activeToken.title}
                        </div>
                        <p className="font-bold text-[#241407]">{activeToken.meaning}</p>
                        <p className="text-[#5c381e] italic font-semibold">
                          🏰 Medieval Analogy: {activeToken.analogy}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Companion Mentor Encouragement */}
              <div className="castle-stone-panel p-3 flex items-center gap-3">
                <span className="text-2xl">{pet.emoji}</span>
                <p className="text-xs sm:text-sm font-semibold text-amber-100">
                  <strong className="text-amber-300 font-display">{m.mentorName}’s Secret:</strong>{' '}
                  {currentSlide.mentorTip}
                </p>
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  disabled={stepIdx === 0}
                  onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
                  className="px-4 py-2.5 rounded-md royal-wood-panel text-amber-200 disabled:opacity-40 font-display font-bold text-xs sm:text-sm flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous Page
                </button>

                <button
                  id="btn-next-lesson-step"
                  type="button"
                  onClick={advanceStep}
                  className="royal-gold-btn px-6 py-3 font-extrabold text-sm sm:text-base flex items-center gap-2 cursor-pointer"
                >
                  <span>Turn Manuscript Page</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          ) : (
            /* GENTLE WARMUP PRACTICE CARD */
            currentWarmup && (
              <div className="space-y-4">
                <div className="vellum-card p-5">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#196f3d] text-amber-100 text-xs font-display font-bold mb-3">
                    <Sparkles className="w-3.5 h-3.5" />
                    Apprentice Check {stepIdx - totalSlides + 1} of {m.warmups.length} (Zero Penalty!)
                  </div>

                  <h3 className="text-lg sm:text-xl font-display font-extrabold text-[#241407] mb-3">
                    {currentWarmup.prompt}
                  </h3>

                  {currentWarmup.codeSnippet && (
                    <pre className="rune-code-slate text-amber-300 p-3.5 font-code text-base mb-4">
                      <code>{currentWarmup.codeSnippet}</code>
                    </pre>
                  )}

                  {currentWarmup.type === 'multiple-choice' && currentWarmup.options ? (
                    <div className="space-y-2.5">
                      {currentWarmup.options.map((opt) => {
                        const active = selectedChoice === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setSelectedChoice(opt);
                              setWarmupFeedback(null);
                            }}
                            className={`w-full text-left px-4 py-3 rounded-md border-2 font-code text-sm sm:text-base font-bold cursor-pointer transition ${
                              active
                                ? 'bg-[#3f2411] border-[#d49b35] text-amber-200 shadow'
                                : 'bg-[#fbf3df] border-[#8c6230] hover:bg-[#ead3a3] text-[#241407]'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={blankInput}
                        onChange={(e) => {
                          setBlankInput(e.target.value);
                          setWarmupFeedback(null);
                        }}
                        placeholder="Type the symbol or keyword here..."
                        className="w-full px-4 py-3 rounded-md bg-[#fbf3df] border-2 border-[#6e471b] focus:border-[#8b1e1e] focus:outline-none font-code text-base font-bold text-[#241407]"
                      />
                      <div className="text-xs font-semibold text-[#5c381e]">
                        💡 Stuck? Click{' '}
                        <button
                          type="button"
                          onClick={() => setBlankInput(currentWarmup.correctAnswer)}
                          className="underline font-extrabold text-[#8b1e1e] cursor-pointer"
                        >
                          Show Me (`{currentWarmup.correctAnswer}`)
                        </button>{' '}
                        to see how it fits!
                      </div>
                    </div>
                  )}

                  {warmupFeedback && (
                    <div
                      className={`mt-4 p-3.5 rounded-md border-2 font-bold text-sm ${
                        warmupFeedback.ok
                          ? 'bg-[#dcfce7] border-[#166534] text-[#052e16]'
                          : 'bg-[#fef3c7] border-[#b45309] text-[#451a03]'
                      }`}
                    >
                      {warmupFeedback.text}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setStepIdx((s) => Math.max(0, s - 1));
                      setWarmupFeedback(null);
                    }}
                    className="px-4 py-2.5 rounded-md royal-wood-panel text-amber-200 font-display font-bold text-xs sm:text-sm flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Re-Read Scroll
                  </button>

                  {!warmupFeedback?.ok ? (
                    <button
                      id="btn-check-warmup"
                      type="button"
                      onClick={handleCheckWarmup}
                      className="royal-gold-btn px-6 py-3 font-extrabold text-sm sm:text-base cursor-pointer"
                    >
                      Stamp Wax Seal (Check Answer)
                    </button>
                  ) : stepIdx + 1 < totalSteps ? (
                    <button
                      id="btn-next-warmup"
                      type="button"
                      onClick={advanceStep}
                      className="emerald-action-btn px-6 py-3 font-extrabold text-sm sm:text-base flex items-center gap-2 cursor-pointer"
                    >
                      <span>Next Apprentice Check</span>
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={advanceStep}
                        className="px-4 py-3 rounded-md royal-wood-panel text-amber-200 font-display font-bold text-xs cursor-pointer"
                      >
                        Return to Courtyard
                      </button>
                      <button
                        id="btn-jump-to-practice"
                        type="button"
                        onClick={finishAndStartPractice}
                        className="emerald-action-btn px-6 py-3 font-extrabold text-sm sm:text-base flex items-center gap-2 cursor-pointer"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        Enter Guided Trial Duel! ⚔️
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          )}
        </div>
      </div>
    );
  }

  // ==========================================================================
  // MODE B: MEDIEVAL VILLAGER BOUNTY SCROLL (WITH GUIDED RUNE TILES!)
  // ==========================================================================
  if (activeSideQuest) {
    const sq = activeSideQuest;
    const rewardItem = EQUIPMENT_ITEMS.find((i) => i.id === sq.rewards.rewardItemId);
    const sqGuide = getTutorGuideForChallenge(sq.codingMiniTask, player.activeTrack);

    const checkSqWarmup = () => {
      if (!selectedChoice) return;
      const ok = selectedChoice === sq.question.correctAnswer;
      playSfx(ok ? 'scroll' : 'error');
      setWarmupFeedback({
        ok,
        text: ok
          ? `⚜ ${sq.question.friendlyExplanation}`
          : `Try \`${sq.question.correctAnswer}\`! (${sq.question.friendlyExplanation})`,
      });
    };

    const runSqCode = () => {
      const res = runChallengeValidation(
        sqCode,
        player.activeTrack,
        sq.codingMiniTask,
        true
      );
      playSfx(res.passed ? 'spell' : 'error');
      if (res.passed) {
        setSqFeedback({ ok: true, text: res.friendlyMessage });
      } else {
        setSqFeedback({
          ok: false,
          text: `${res.friendlyMessage} ${res.compilerTip ? `(${res.compilerTip})` : ''}`,
        });
      }
    };

    return (
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
        <div className="max-w-xl w-full parchment-panel p-5 sm:p-6 max-h-[92vh] overflow-y-auto">
          <div className="flex items-start justify-between gap-3 pb-3 border-b-2 border-[#7c5325]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full wax-seal flex items-center justify-center font-display font-bold">
                ❗
              </div>
              <div>
                <span className="text-xs font-display font-bold uppercase tracking-wider text-[#7c2d12]">
                  Townsfolk Request • {sq.npcName}
                </span>
                <h2 className="text-xl sm:text-2xl font-display font-extrabold text-[#241407]">
                  {sq.title}
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={closeSideQuest}
              className="p-2 rounded-md royal-wood-panel text-amber-200 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <p className="mt-3 font-manuscript text-lg font-semibold text-[#241407] vellum-card p-3.5">
            “{sq.storyIntro}”
          </p>

          <div className="mt-3 castle-stone-panel px-3.5 py-2 flex flex-wrap items-center justify-between text-xs font-display font-bold text-amber-200">
            <span>🎁 Guild Bounty:</span>
            <span>
              +{sq.rewards.gold} Gold • +{sq.rewards.xp} XP{' '}
              {rewardItem ? `• ${rewardItem.name}` : ''}
            </span>
          </div>

          {sqStage === 'warmup' ? (
            <div className="mt-4 space-y-3">
              <h3 className="font-display font-extrabold text-base text-[#241407]">
                Part I: {sq.question.prompt}
              </h3>
              <div className="space-y-2">
                {sq.question.options?.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setSelectedChoice(opt);
                      setWarmupFeedback(null);
                    }}
                    className={`w-full text-left px-4 py-2.5 rounded-md border-2 font-code font-bold text-sm cursor-pointer ${
                      selectedChoice === opt
                        ? 'bg-[#3f2411] border-[#d49b35] text-amber-200'
                        : 'bg-[#fbf3df] border-[#8c6230] text-[#241407]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>

              {warmupFeedback && (
                <div className="p-3 rounded-md border-2 border-[#166534] bg-[#dcfce7] text-[#052e16] text-sm font-bold">
                  {warmupFeedback.text}
                </div>
              )}

              <div className="pt-2 flex justify-end">
                {!warmupFeedback?.ok ? (
                  <button
                    type="button"
                    onClick={checkSqWarmup}
                    className="royal-gold-btn px-5 py-2.5 font-bold text-sm cursor-pointer"
                  >
                    Verify Answer
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSqStage('code')}
                    className="emerald-action-btn px-5 py-2.5 font-bold text-sm cursor-pointer"
                  >
                    Continue to Guided Rune Slate →
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              <div className="vellum-card p-3 text-xs sm:text-sm space-y-1">
                <div className="font-display font-extrabold text-[#7c2d12]">
                  🧭 Step-by-Step Guide:
                </div>
                <p className="font-bold text-[#241407]">{sq.codingMiniTask.hints[0]}</p>
              </div>

              {/* Tap-to-Insert Rune Stones */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-display font-bold text-[#5c381e]">
                  🪨 Tap Rune to Insert:
                </span>
                {sqGuide.runeTiles.map((tile) => (
                  <button
                    key={tile}
                    type="button"
                    onClick={() => {
                      playSfx('click');
                      setSqCode((prev) => prev + tile);
                    }}
                    className="px-2.5 py-1 rounded bg-[#3f2411] border border-[#d49b35] text-amber-200 font-code text-xs font-bold cursor-pointer hover:brightness-110"
                  >
                    + {tile}
                  </button>
                ))}
              </div>

              <textarea
                value={sqCode}
                onChange={(e) => setSqCode(e.target.value)}
                rows={3}
                spellCheck={false}
                className="code-editor w-full rune-code-slate text-emerald-300 p-3.5 text-base font-bold focus:outline-none"
              />

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setSqCode(sq.codingMiniTask.solutionCode)}
                  className="px-3.5 py-2 rounded-md royal-wood-panel text-amber-200 font-display font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4" />
                  Show Completed Example
                </button>

                {!sqFeedback?.ok ? (
                  <button
                    type="button"
                    onClick={runSqCode}
                    className="royal-gold-btn px-5 py-2.5 font-bold text-sm cursor-pointer"
                  >
                    Inscribe Helper Rune!
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => completeSideQuest(sq.id)}
                    className="emerald-action-btn px-6 py-2.5 font-bold text-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Claim Bounty Reward!
                  </button>
                )}
              </div>

              {sqFeedback && (
                <div
                  className={`p-3 rounded-md border-2 text-sm font-bold ${
                    sqFeedback.ok
                      ? 'bg-[#dcfce7] border-[#166534] text-[#052e16]'
                      : 'bg-[#fef3c7] border-[#b45309] text-[#451a03]'
                  }`}
                >
                  {sqFeedback.text}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
};
