import {
  CheckCircle2,
  Compass,
  Play,
  Shield,
  UserPlus,
  Volume2,
  Wand2,
} from 'lucide-react';
import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { PETS, TRACKS } from '../data/curriculums';
import type { AvatarConfig, CurriculumTrack, PetId } from '../types/game';
import { HeroAvatarSvg } from './HeroAvatarSvg';

const HAIR_STYLES: { id: AvatarConfig['hairStyle']; label: string }[] = [
  { id: 'spiky', label: 'Hero Spikes' },
  { id: 'braids', label: 'Royal Braids' },
  { id: 'mage-bob', label: 'Mage Locks' },
  { id: 'crown-curls', label: 'Sun Curls' },
];

const HAIR_COLORS = ['#451a03', '#b45309', '#facc15', '#991b1b', '#0f172a', '#0d9488'];
const SKIN_TONES = ['#ffedd5', '#fed7aa', '#f5cba7', '#d69e72', '#8d5524'];
const ROBE_COLORS = ['#15803d', '#c2410c', '#1d4ed8', '#0f766e', '#b45309', '#be123c'];

export const MainMenuAuth: React.FC = () => {
  const {
    menuSelectedTrack,
    setMenuSelectedTrack,
    quickPlayDemo,
    signUpHero,
    loginHero,
  } = useGame();

  const [authTab, setAuthTab] = useState<'signup' | 'login'>('signup');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [avatar, setAvatar] = useState<AvatarConfig>({
    hairStyle: 'spiky',
    hairColor: '#92400e',
    skinTone: '#fed7aa',
    robeColor: TRACKS[menuSelectedTrack].primaryHex,
    petId: TRACKS[menuSelectedTrack].recommendedPet,
  });

  const activeTrackMeta = TRACKS[menuSelectedTrack];

  const handleSelectTrack = (trackId: CurriculumTrack) => {
    setMenuSelectedTrack(trackId);
    setAvatar((prev) => ({
      ...prev,
      robeColor: TRACKS[trackId].primaryHex,
      petId: TRACKS[trackId].recommendedPet,
    }));
  };

  const speakTrackIntro = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.02;
      utter.pitch = 1.08;
      window.speechSynthesis.speak(utter);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (authTab === 'signup') {
      const res = signUpHero(username, password, avatar, menuSelectedTrack);
      if (!res.ok && res.error) setAuthError(res.error);
    } else {
      const res = loginHero(username, password, menuSelectedTrack);
      if (!res.ok && res.error) setAuthError(res.error);
    }
  };

  return (
    <main className="min-h-screen w-full relative overflow-y-auto bg-gradient-to-b from-[#0b2239] via-[#133854] to-[#0f2942] px-4 py-6 md:py-8">
      {/* Warm Sunlit Harbor Sky Glow */}
      <div
        className="pointer-events-none fixed inset-0 opacity-35"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 8%, rgba(251, 191, 36, 0.45), transparent 55%), radial-gradient(circle at 15% 80%, rgba(16, 185, 129, 0.22), transparent 45%)',
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto flex flex-col items-center gap-6">
        {/* Royal Syntaxia Crest Header */}
        <header className="flex flex-col items-center text-center max-w-3xl">
          <div className="rounded-2xl overflow-hidden border-2 border-amber-400/80 shadow-2xl bg-black px-2 py-1 mb-3 max-w-md w-full">
            <img
              src={`${import.meta.env.BASE_URL}syntaxia-logo.png`}
              alt="Syntaxia Royal Crest"
              className="w-full h-auto object-contain mx-auto"
            />
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-amber-50 drop-shadow">
            Choose Your Magic Coding Guild &amp; Set Sail!
          </h1>
          <p className="text-amber-100/90 text-base sm:text-lg mt-1 font-semibold">
            Explore 5 sunlit islands, read enchanted scrolls, and cast real code spells in battle!
          </p>
        </header>

        {/* STEP 1: Direct Main Menu 4-Track Curriculum Selector */}
        <section
          aria-label="Choose Your Coding Curriculum"
          className="w-full parchment-panel rounded-3xl p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-amber-500 text-amber-950 font-extrabold text-lg border-2 border-amber-900">
                1
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#2b180a]">
                Pick Your Learning Path{' '}
                <span className="text-sm font-semibold text-amber-900/80">
                  (You can switch anytime in-game!)
                </span>
              </h2>
            </div>

            <button
              id="btn-hear-mentor-intro"
              type="button"
              onClick={() => speakTrackIntro(activeTrackMeta.voiceOverIntro)}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-700/60 text-amber-950 text-sm font-bold cursor-pointer transition"
            >
              <Volume2 className="w-4 h-4 text-amber-800" />
              Hear Guild Greeting
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {(Object.keys(TRACKS) as CurriculumTrack[]).map((trackKey) => {
              const t = TRACKS[trackKey];
              const isSelected = menuSelectedTrack === trackKey;
              return (
                <button
                  key={t.id}
                  id={`track-card-${t.id}`}
                  type="button"
                  onClick={() => handleSelectTrack(t.id)}
                  className={`text-left rounded-2xl p-4 transition-all cursor-pointer flex flex-col justify-between border-3 ${
                    isSelected
                      ? 'bg-white border-amber-600 shadow-xl -translate-y-1 ring-4 ring-amber-400/50'
                      : 'bg-[#fffdf7]/85 border-[#c8ad7f] hover:border-amber-600/80 hover:bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span
                        className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-inner border-2 border-black/10"
                        style={{ backgroundColor: t.lightBgHex }}
                      >
                        {t.badgeEmoji}
                      </span>
                      {isSelected ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-xs font-extrabold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Selected
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-slate-500">Tap to Choose</span>
                      )}
                    </div>

                    <h3 className="text-xl font-extrabold text-slate-900">{t.name}</h3>
                    <p
                      className="text-xs font-extrabold uppercase tracking-wider mb-1.5"
                      style={{ color: t.primaryHex }}
                    >
                      {t.orderTitle}
                    </p>
                    <p className="text-sm text-slate-700 font-semibold leading-snug mb-3">
                      {t.tagline}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-amber-900/10">
                    {t.skillsSummary.map((skill) => (
                      <span
                        key={skill}
                        className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-amber-100/90 text-amber-950"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Voice-Over Style Mentor Banner + Huge 1-Click Quick Play CTA */}
          <div className="mt-5 rounded-2xl bg-gradient-to-r from-[#3a2313] to-[#4f311c] border-2 border-amber-400 p-4 sm:p-5 text-amber-50 flex flex-col lg:flex-row items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border-2 border-amber-400 flex items-center justify-center text-2xl shrink-0">
                {activeTrackMeta.badgeEmoji}
              </div>
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                  {activeTrackMeta.orderTitle} • Guild Master’s Welcome
                </div>
                <p className="text-sm sm:text-base font-semibold text-amber-50 leading-relaxed mt-0.5">
                  “{activeTrackMeta.voiceOverIntro}”
                </p>
              </div>
            </div>

            <button
              id="btn-quick-play-demo"
              type="button"
              onClick={() => quickPlayDemo(menuSelectedTrack)}
              className="royal-gold-btn shrink-0 w-full lg:w-auto px-7 py-4 rounded-2xl font-extrabold text-lg sm:text-xl flex items-center justify-center gap-3 cursor-pointer animate-pulse-gentle"
            >
              <Play className="w-6 h-6 fill-amber-950" />
              Quick Play ({activeTrackMeta.name} Hero!)
            </button>
          </div>
        </section>

        {/* STEP 2: Custom Hero Creator & Sign-Up / Login */}
        <section
          aria-label="Customize Hero and Sign Up"
          className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5"
        >
          {/* Left: Live Hero & Companion Pet Customizer */}
          <div className="lg:col-span-7 parchment-panel rounded-3xl p-5 sm:p-6">
            <div className="flex items-center gap-2.5 mb-4">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-amber-500 text-amber-950 font-extrabold text-lg border-2 border-amber-900">
                2
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#2b180a]">
                Customize Your Hero &amp; Companion Pet
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              {/* Live Preview Stage */}
              <div className="sm:col-span-5 rounded-2xl bg-gradient-to-b from-sky-200 via-emerald-100 to-amber-100 border-3 border-amber-800/60 p-4 flex flex-col items-center justify-center shadow-inner">
                <HeroAvatarSvg
                  avatar={avatar}
                  equipped={{
                    hat: 'cap-of-focus',
                    armor: null,
                    weapon: 'oak-wand',
                    shield: null,
                  }}
                  size={155}
                  showPet={true}
                />
                <div className="mt-2 text-center">
                  <div className="text-base font-extrabold text-slate-900">
                    {username.trim() || 'Young Apprentice'}
                  </div>
                  <div className="text-xs font-bold text-emerald-800">
                    with {PETS[avatar.petId].emoji} {PETS[avatar.petId].name}
                  </div>
                </div>
              </div>

              {/* Customization Controls */}
              <div className="sm:col-span-7 space-y-3.5">
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-amber-950 mb-1.5">
                    Hair Style
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {HAIR_STYLES.map((hs) => (
                      <button
                        key={hs.id}
                        type="button"
                        onClick={() => setAvatar({ ...avatar, hairStyle: hs.id })}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 cursor-pointer transition ${
                          avatar.hairStyle === hs.id
                            ? 'bg-amber-500 text-amber-950 border-amber-900'
                            : 'bg-white/80 text-slate-800 border-amber-800/30 hover:bg-white'
                        }`}
                      >
                        {hs.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-extrabold uppercase text-amber-950 mb-1">
                      Hair
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {HAIR_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          aria-label={`Hair color ${c}`}
                          onClick={() => setAvatar({ ...avatar, hairColor: c })}
                          className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                            avatar.hairColor === c ? 'border-slate-950 scale-110 ring-2 ring-amber-400' : 'border-white'
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase text-amber-950 mb-1">
                      Skin
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {SKIN_TONES.map((c) => (
                        <button
                          key={c}
                          type="button"
                          aria-label={`Skin tone ${c}`}
                          onClick={() => setAvatar({ ...avatar, skinTone: c })}
                          className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                            avatar.skinTone === c ? 'border-slate-950 scale-110 ring-2 ring-amber-400' : 'border-white'
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase text-amber-950 mb-1">
                      Robe
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {ROBE_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          aria-label={`Robe color ${c}`}
                          onClick={() => setAvatar({ ...avatar, robeColor: c })}
                          className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                            avatar.robeColor === c ? 'border-slate-950 scale-110 ring-2 ring-amber-400' : 'border-white'
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Starter Pet Picker */}
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-amber-950 mb-1.5">
                    Starter Companion Pet
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(Object.keys(PETS) as PetId[]).map((pid) => {
                      const pet = PETS[pid];
                      const chosen = avatar.petId === pid;
                      return (
                        <button
                          key={pid}
                          type="button"
                          onClick={() => setAvatar({ ...avatar, petId: pid })}
                          className={`p-2 rounded-xl border-2 text-left flex items-center gap-2 cursor-pointer transition ${
                            chosen
                              ? 'bg-amber-100 border-amber-700 shadow-sm'
                              : 'bg-white/75 border-amber-900/20 hover:bg-white'
                          }`}
                        >
                          <span className="text-xl">{pet.emoji}</span>
                          <div className="min-w-0">
                            <div className="text-xs font-extrabold text-slate-900 truncate">
                              {pet.name.split(' ')[0]}
                            </div>
                            <div className="text-[10px] font-bold text-slate-600 truncate">
                              {pet.title}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Sign-Up / Login Save Scroll */}
          <div className="lg:col-span-5 parchment-panel rounded-3xl p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex rounded-xl bg-amber-900/10 p-1 mb-4">
                <button
                  id="tab-signup"
                  type="button"
                  onClick={() => {
                    setAuthTab('signup');
                    setAuthError(null);
                  }}
                  className={`flex-1 py-2 rounded-lg text-sm font-extrabold cursor-pointer transition ${
                    authTab === 'signup'
                      ? 'bg-amber-500 text-amber-950 shadow'
                      : 'text-amber-950/75 hover:text-amber-950'
                  }`}
                >
                  Create New Hero
                </button>
                <button
                  id="tab-login"
                  type="button"
                  onClick={() => {
                    setAuthTab('login');
                    setAuthError(null);
                  }}
                  className={`flex-1 py-2 rounded-lg text-sm font-extrabold cursor-pointer transition ${
                    authTab === 'login'
                      ? 'bg-amber-500 text-amber-950 shadow'
                      : 'text-amber-950/75 hover:text-amber-950'
                  }`}
                >
                  Load Saved Hero
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-3.5">
                <div>
                  <label
                    htmlFor="hero-username-input"
                    className="block text-sm font-extrabold text-[#2b180a] mb-1"
                  >
                    Hero Name
                  </label>
                  <input
                    id="hero-username-input"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. SirByte or Astra"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border-2 border-amber-800/40 focus:border-amber-600 focus:outline-none font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor="hero-password-input"
                    className="block text-sm font-extrabold text-[#2b180a] mb-1"
                  >
                    Secret Guild Passcode
                  </label>
                  <input
                    id="hero-password-input"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 3 characters"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border-2 border-amber-800/40 focus:border-amber-600 focus:outline-none font-bold text-slate-900"
                  />
                </div>

                {authError && (
                  <div className="p-3 rounded-xl bg-amber-100 border-2 border-amber-600 text-amber-950 text-xs font-extrabold">
                    🦉 {authError}
                  </div>
                )}

                <button
                  id="btn-submit-hero-auth"
                  type="submit"
                  className="emerald-action-btn w-full py-3.5 rounded-2xl font-extrabold text-base flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserPlus className="w-5 h-5" />
                  {authTab === 'signup'
                    ? `Start ${activeTrackMeta.name} Adventure!`
                    : `Resume ${activeTrackMeta.name} Quest!`}
                </button>
              </form>
            </div>

            <div className="mt-4 pt-3 border-t border-amber-900/15 grid grid-cols-3 gap-2 text-center text-xs font-bold text-amber-950/85">
              <div className="flex flex-col items-center gap-1">
                <Compass className="w-4 h-4 text-amber-700" />
                <span>Golden Guide Trail</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Wand2 className="w-4 h-4 text-emerald-700" />
                <span>16+ Story Trials</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Shield className="w-4 h-4 text-blue-700" />
                <span>Unlockable Gear</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};
