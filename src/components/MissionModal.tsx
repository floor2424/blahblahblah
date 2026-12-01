import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useGame } from '../context/GameContext';
import { PETS } from '../data/curriculums';
import { EQUIPMENT_ITEMS } from '../data/questsAndItems';
import { runChallengeValidation } from '../utils/codeRunner';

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
    setSelectedChoice('');
    setBlankInput('');
    setWarmupFeedback(null);
  }, [activeLearningMission?.id]);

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
  // MODE A: LEARNING MISSION (Interactive Scroll Cards + Warmups)
  // ==========================================================================
  if (activeLearningMission) {
    const m = activeLearningMission;
    const totalSlides = m.slides.length;
    const totalSteps = totalSlides + m.warmups.length;
    const isSlide = stepIdx < totalSlides;
    const currentWarmup = !isSlide ? m.warmups[stepIdx - totalSlides] : null;

    const handleCheckWarmup = () => {
      if (!currentWarmup) return;
      if (currentWarmup.type === 'multiple-choice') {
        if (!selectedChoice) return;
        const ok = selectedChoice === currentWarmup.correctAnswer;
        setWarmupFeedback({
          ok,
          text: ok
            ? `🌟 ${currentWarmup.friendlyExplanation}`
            : `Almost! Try another rune—hint: think back to ${m.mentorName}’s scroll!`,
        });
      } else {
        const clean = blankInput.trim();
        const accepted = currentWarmup.acceptedAnswers || [currentWarmup.correctAnswer];
        const ok = accepted.some((a) => a.toLowerCase() === clean.toLowerCase());
        setWarmupFeedback({
          ok,
          text: ok
            ? `🌟 ${currentWarmup.friendlyExplanation}`
            : `So close! Try typing \`${currentWarmup.correctAnswer}\` into the magic blank!`,
        });
      }
    };

    const advanceStep = () => {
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
      // Immediately offer jumping straight into the matching Practice Trial!
      setTimeout(() => {
        openPracticeMission(m);
      }, 60);
    };

    return (
      <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
        <div className="max-w-2xl w-full parchment-panel rounded-3xl p-5 sm:p-7 max-h-[92vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-start justify-between gap-3 pb-4 border-b-2 border-amber-900/15">
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow border-2 border-amber-900"
                style={{ backgroundColor: m.mentorColor }}
              >
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800">
                  {m.conceptBadge} • {m.mentorName}
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#2b180a]">
                  {m.learningTitle}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={closeLearningMission}
              className="p-2 rounded-xl bg-amber-900/10 hover:bg-amber-900/20 text-amber-950 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Step Dots */}
          <div className="flex items-center justify-center gap-2 my-4">
            {Array.from({ length: totalSteps }).map((_, idx) => (
              <div
                key={idx}
                className={`h-2.5 rounded-full transition-all ${
                  idx === stepIdx
                    ? 'w-9 bg-amber-600'
                    : idx < stepIdx
                    ? 'w-4 bg-emerald-500'
                    : 'w-4 bg-amber-900/20'
                }`}
              />
            ))}
          </div>

          {/* Slide Card Content */}
          {isSlide ? (
            <div className="space-y-4">
              <div className="rounded-2xl bg-white/90 border-2 border-amber-800/30 p-5 shadow-xs">
                <h3 className="text-xl font-extrabold text-slate-900 mb-2">
                  📜 {m.slides[stepIdx].title}
                </h3>
                <p className="text-base sm:text-lg font-bold text-slate-700 leading-relaxed">
                  {m.slides[stepIdx].storyText}
                </p>

                {/* Highlighted Code Example */}
                <div className="mt-4 rounded-2xl bg-[#132334] border-2 border-amber-500/80 p-4 text-amber-50">
                  <pre className="text-sm sm:text-base font-code leading-relaxed overflow-x-auto text-emerald-300">
                    <code>{m.slides[stepIdx].codeExample}</code>
                  </pre>
                  <div className="mt-2 pt-2 border-t border-white/15 text-xs font-bold text-amber-200">
                    ✨ {m.slides[stepIdx].codeCaption}
                  </div>
                </div>
              </div>

              {/* Mentor Tip */}
              <div className="rounded-2xl bg-amber-100/90 border-2 border-amber-600/60 p-3.5 flex items-center gap-3">
                <span className="text-2xl">{pet.emoji}</span>
                <p className="text-sm font-extrabold text-amber-950">
                  {m.slides[stepIdx].mentorTip}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  disabled={stepIdx === 0}
                  onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
                  className="px-4 py-2.5 rounded-xl bg-amber-900/10 hover:bg-amber-900/20 disabled:opacity-40 font-extrabold text-sm text-amber-950 flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>

                <button
                  id="btn-next-lesson-step"
                  type="button"
                  onClick={advanceStep}
                  className="royal-gold-btn px-6 py-3 rounded-2xl font-extrabold text-base flex items-center gap-2 cursor-pointer"
                >
                  <span>Next Card</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          ) : (
            /* Warmup Check Card */
            currentWarmup && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-white/95 border-2 border-emerald-600/50 p-5">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-extrabold mb-3">
                    <Sparkles className="w-3.5 h-3.5" />
                    Quick Scroll Warmup {stepIdx - totalSlides + 1} of {m.warmups.length}
                  </div>

                  <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mb-3">
                    {currentWarmup.prompt}
                  </h3>

                  {currentWarmup.codeSnippet && (
                    <pre className="rounded-xl bg-[#132334] text-amber-300 p-3.5 font-code text-base mb-4">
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
                            className={`w-full text-left px-4 py-3 rounded-xl border-2 font-code text-sm sm:text-base font-bold cursor-pointer transition ${
                              active
                                ? 'bg-amber-100 border-amber-600 text-amber-950 shadow-xs'
                                : 'bg-slate-50 border-slate-300 hover:border-amber-500 text-slate-800'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={blankInput}
                      onChange={(e) => {
                        setBlankInput(e.target.value);
                        setWarmupFeedback(null);
                      }}
                      placeholder="Type the missing magic symbol or word..."
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border-2 border-amber-700/50 focus:border-amber-600 focus:outline-none font-code text-base font-bold text-slate-900"
                    />
                  )}

                  {warmupFeedback && (
                    <div
                      className={`mt-4 p-3.5 rounded-xl border-2 font-bold text-sm ${
                        warmupFeedback.ok
                          ? 'bg-emerald-100 border-emerald-600 text-emerald-950'
                          : 'bg-amber-100 border-amber-600 text-amber-950'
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
                    className="px-4 py-2.5 rounded-xl bg-amber-900/10 hover:bg-amber-900/20 font-extrabold text-sm text-amber-950 flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Back
                  </button>

                  {!warmupFeedback?.ok ? (
                    <button
                      id="btn-check-warmup"
                      type="button"
                      onClick={handleCheckWarmup}
                      className="royal-gold-btn px-6 py-3 rounded-2xl font-extrabold text-base cursor-pointer"
                    >
                      Check My Answer! ✨
                    </button>
                  ) : stepIdx + 1 < totalSteps ? (
                    <button
                      id="btn-next-warmup"
                      type="button"
                      onClick={advanceStep}
                      className="emerald-action-btn px-6 py-3 rounded-2xl font-extrabold text-base flex items-center gap-2 cursor-pointer"
                    >
                      <span>Next Warmup</span>
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={advanceStep}
                        className="px-4 py-3 rounded-2xl bg-amber-200 hover:bg-amber-300 border-2 border-amber-800 text-amber-950 font-extrabold text-sm cursor-pointer"
                      >
                        Unlock Pillar &amp; Explore Map
                      </button>
                      <button
                        id="btn-jump-to-practice"
                        type="button"
                        onClick={finishAndStartPractice}
                        className="emerald-action-btn px-6 py-3 rounded-2xl font-extrabold text-base flex items-center gap-2 cursor-pointer"
                      >
                        <Play className="w-5 h-5 fill-current" />
                        Start Practice Battle Now! ⚔️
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
  // MODE B: VILLAGER / BOUNTY BOARD SIDE QUEST MODAL
  // ==========================================================================
  if (activeSideQuest) {
    const sq = activeSideQuest;
    const rewardItem = EQUIPMENT_ITEMS.find((i) => i.id === sq.rewards.rewardItemId);

    const checkSqWarmup = () => {
      if (!selectedChoice) return;
      const ok = selectedChoice === sq.question.correctAnswer;
      setWarmupFeedback({
        ok,
        text: ok
          ? `🌟 ${sq.question.friendlyExplanation}`
          : `Give another choice a tap! ${pet.emoji}`,
      });
    };

    const runSqCode = () => {
      const res = runChallengeValidation(
        sqCode,
        player.activeTrack,
        sq.codingMiniTask,
        true
      );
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
      <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
        <div className="max-w-xl w-full parchment-panel rounded-3xl p-5 sm:p-6 max-h-[92vh] overflow-y-auto">
          <div className="flex items-start justify-between gap-3 pb-3 border-b-2 border-amber-900/15">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-sky-200 text-sky-950 text-xs font-extrabold mb-1">
                ❗ Villager Side Quest • {sq.npcName}
              </span>
              <h2 className="text-2xl font-extrabold text-[#2b180a]">{sq.title}</h2>
            </div>
            <button
              type="button"
              onClick={closeSideQuest}
              className="p-2 rounded-xl bg-amber-900/10 hover:bg-amber-900/20 text-amber-950 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <p className="mt-3 text-sm sm:text-base font-bold text-slate-800 bg-white/80 rounded-2xl p-3.5 border border-amber-800/25">
            “{sq.storyIntro}”
          </p>

          {/* Bonus Reward Preview */}
          <div className="mt-3 rounded-xl bg-amber-100/90 border border-amber-600/50 px-3.5 py-2 flex flex-wrap items-center justify-between text-xs font-extrabold text-amber-950">
            <span>🎁 Side Quest Rewards:</span>
            <span>
              +{sq.rewards.gold} Gold • +{sq.rewards.xp} XP{' '}
              {rewardItem ? `• ${rewardItem.name}` : ''}
            </span>
          </div>

          {sqStage === 'warmup' ? (
            <div className="mt-4 space-y-3">
              <h3 className="font-extrabold text-base text-slate-900">
                Step 1: {sq.question.prompt}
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
                    className={`w-full text-left px-4 py-2.5 rounded-xl border-2 font-code font-bold text-sm cursor-pointer ${
                      selectedChoice === opt
                        ? 'bg-amber-200 border-amber-700 text-amber-950'
                        : 'bg-white border-slate-300 text-slate-800'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>

              {warmupFeedback && (
                <div
                  className={`p-3 rounded-xl border-2 text-sm font-bold ${
                    warmupFeedback.ok
                      ? 'bg-emerald-100 border-emerald-600 text-emerald-950'
                      : 'bg-amber-100 border-amber-600 text-amber-950'
                  }`}
                >
                  {warmupFeedback.text}
                </div>
              )}

              <div className="pt-2 flex justify-end">
                {!warmupFeedback?.ok ? (
                  <button
                    type="button"
                    onClick={checkSqWarmup}
                    className="royal-gold-btn px-5 py-2.5 rounded-2xl font-extrabold text-sm cursor-pointer"
                  >
                    Check Answer
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSqStage('code')}
                    className="emerald-action-btn px-5 py-2.5 rounded-2xl font-extrabold text-sm cursor-pointer"
                  >
                    Next: Write the Mini-Spell →
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              <div className="text-sm font-extrabold text-slate-900">
                Step 2: {sq.codingMiniTask.storyPrompt}
              </div>
              <textarea
                value={sqCode}
                onChange={(e) => setSqCode(e.target.value)}
                rows={3}
                spellCheck={false}
                className="code-editor w-full rounded-2xl bg-[#0f1d2d] text-emerald-300 border-2 border-amber-500 p-3.5 text-base font-bold focus:outline-none"
              />

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setSqFeedback({
                      ok: false,
                      text: `${pet.emoji} ${pet.name}: “${sq.codingMiniTask.hints[0]}”`,
                    })
                  }
                  className="px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-700 text-amber-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4" />
                  Ask {pet.name.split(' ')[0]} for a Hint
                </button>

                {!sqFeedback?.ok ? (
                  <button
                    type="button"
                    onClick={runSqCode}
                    className="royal-gold-btn px-5 py-2.5 rounded-2xl font-extrabold text-sm cursor-pointer"
                  >
                    Cast Helper Spell! ✨
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => completeSideQuest(sq.id)}
                    className="emerald-action-btn px-6 py-2.5 rounded-2xl font-extrabold text-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Claim Side Quest Treasure!
                  </button>
                )}
              </div>

              {sqFeedback && (
                <div
                  className={`p-3 rounded-xl border-2 text-sm font-bold ${
                    sqFeedback.ok
                      ? 'bg-emerald-100 border-emerald-600 text-emerald-950'
                      : 'bg-amber-100 border-amber-600 text-amber-950'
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
