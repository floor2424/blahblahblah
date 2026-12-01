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
import { playSfx } from '../utils/soundEffects';
import { HeroAvatarSvg } from './HeroAvatarSvg';

const HAIR_STYLES: { id: AvatarConfig['hairStyle']; label: string }[] = [
  { id: 'spiky', label: 'Squire Spikes' },
  { id: 'braids', label: 'Shieldmaiden Braids' },
  { id: 'mage-bob', label: 'Scholar Locks' },
  { id: 'crown-curls', label: 'Noble Curls' },
];

const HAIR_COLORS = ['#3b1806', '#9a4d14', '#eab308', '#7f1d1d', '#1c1917', '#0f766e'];
const SKIN_TONES = ['#ffedd5', '#fed7aa', '#f5cba7', '#d69e72', '#8d5524'];
const ROBE_COLORS = ['#196f3d', '#9a3412', '#1e3a8a', '#115e59', '#92400e', '#881313'];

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
    hairColor: '#9a4d14',
    skinTone: '#fed7aa',
    robeColor: TRACKS[menuSelectedTrack].primaryHex,
    petId: TRACKS[menuSelectedTrack].recommendedPet,
  });

  const activeTrackMeta = TRACKS[menuSelectedTrack];

  const handleSelectTrack = (trackId: CurriculumTrack) => {
    playSfx('click');
    setMenuSelectedTrack(trackId);
    setAvatar((prev) => ({
      ...prev,
      robeColor: TRACKS[trackId].primaryHex,
      petId: TRACKS[trackId].recommendedPet,
    }));
  };

  const speakTrackIntro = (text: string) => {
    playSfx('scroll');
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.0;
      utter.pitch = 1.04;
      window.speechSynthesis.speak(utter);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    playSfx('click');
    if (authTab === 'signup') {
      const res = signUpHero(username, password, avatar, menuSelectedTrack);
      if (!res.ok && res.error) setAuthError(res.error);
    } else {
      const res = loginHero(username, password, menuSelectedTrack);
      if (!res.ok && res.error) setAuthError(res.error);
    }
  };

  return (
    <main
      className="min-h-screen w-full relative overflow-y-auto px-3 sm:px-6 py-6 md:py-8"
      style={{
        backgroundColor: '#16110c',
        backgroundImage:
          'radial-gradient(circle at 50% 10%, rgba(217, 147, 30, 0.28), transparent 55%), radial-gradient(circle at 15% 50%, rgba(153, 27, 27, 0.2), transparent 50%), radial-gradient(circle at 85% 50%, rgba(217, 147, 30, 0.18), transparent 50%), repeating-linear-gradient(90deg, rgba(255,255,255,0.015) 0px, rgba(255,255,255,0.015) 48px, rgba(0,0,0,0.2) 48px, rgba(0,0,0,0.2) 50px)',
      }}
    >
      <div className="relative z-10 max-w-6xl mx-auto flex flex-col items-center gap-6">
        {/* Grand Castle Gate Heraldic Crest */}
        <header className="flex flex-col items-center text-center max-w-3xl">
          <div className="rounded-lg overflow-hidden border-3 border-[#d49b35] shadow-2xl bg-black px-3 py-1.5 mb-3 max-w-md w-full">
            <img
              src={`${import.meta.env.BASE_URL}syntaxia-logo.png`}
              alt="Syntaxia Royal Crest"
              className="w-full h-auto object-contain mx-auto"
            />
          </div>
          <h1 className="font-ornate text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#f8ecd0] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
            The Royal Coding Guilds of Syntaxia
          </h1>
          <p className="font-manuscript text-lg sm:text-xl text-amber-200/95 mt-1 font-semibold">
            ⚜ Zero Prior Coding Needed — Every Symbol, Scroll &amp; Spell Taught Step-by-Step! ⚜
          </p>
        </header>

        {/* STEP I: Direct Main Menu Guild Charter Selector */}
        <section
          aria-label="Choose Your Coding Guild"
          className="w-full parchment-panel p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b-2 border-[#7c5325]">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-full wax-seal inline-flex items-center justify-center font-display font-extrabold text-base">
                I
              </span>
              <div>
                <h2 className="text-xl sm:text-2xl font-display font-extrabold text-[#241407]">
                  Choose Thy Magic Guild
                </h2>
                <p className="text-xs font-bold text-[#5c381e]">
                  Switch guilds anytime from the top banner while exploring!
                </p>
              </div>
            </div>

            <button
              id="btn-hear-mentor-intro"
              type="button"
              onClick={() => speakTrackIntro(activeTrackMeta.voiceOverIntro)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md royal-wood-panel text-amber-200 hover:text-white text-xs font-display font-bold cursor-pointer transition"
            >
              <Volume2 className="w-4 h-4 text-amber-400" />
              Hear Grandmaster’s Proclamation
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
                  className={`text-left rounded-md p-4 transition-all cursor-pointer flex flex-col justify-between border-3 ${
                    isSelected
                      ? 'bg-[#2a190c] border-[#d49b35] text-amber-100 shadow-xl -translate-y-1 ring-2 ring-amber-400/70'
                      : 'vellum-card hover:bg-[#ead3a3] text-[#241407]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span
                        className={`w-11 h-11 rounded-md flex items-center justify-center text-2xl border-2 ${
                          isSelected
                            ? 'bg-[#3f2411] border-[#d49b35]'
                            : 'bg-[#ead3a3] border-[#8c6230]'
                        }`}
                      >
                        {t.badgeEmoji}
                      </span>
                      {isSelected ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded wax-seal text-[11px] font-display font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Sworn
                        </span>
                      ) : (
                        <span className="text-[11px] font-display font-bold text-[#6e471b]">
                          Select Charter
                        </span>
                      )}
                    </div>

                    <h3
                      className={`text-xl font-display font-extrabold ${
                        isSelected ? 'text-amber-300' : 'text-[#241407]'
                      }`}
                    >
                      {t.name}
                    </h3>
                    <p
                      className={`text-[11px] font-display font-bold uppercase tracking-wider mb-1.5 ${
                        isSelected ? 'text-amber-200/90' : 'text-[#7c2d12]'
                      }`}
                    >
                      {t.orderTitle}
                    </p>
                    <p
                      className={`font-manuscript text-base font-semibold leading-snug mb-3 ${
                        isSelected ? 'text-amber-50/95' : 'text-[#3a2313]'
                      }`}
                    >
                      {t.tagline}
                    </p>
                  </div>

                  <div
                    className={`flex flex-wrap gap-1 pt-2 border-t ${
                      isSelected ? 'border-amber-500/30' : 'border-[#8c6230]/35'
                    }`}
                  >
                    {t.skillsSummary.map((skill) => (
                      <span
                        key={skill}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          isSelected
                            ? 'bg-[#3f2411] text-amber-200 border border-amber-500/40'
                            : 'bg-[#e3c893] text-[#2b180a]'
                        }`}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Royal Oak Decree + Huge 1-Click Quick Play Button */}
          <div className="mt-5 royal-wood-panel p-4 sm:p-5 text-amber-50 flex flex-col lg:flex-row items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-full wax-seal flex items-center justify-center text-2xl shrink-0">
                {activeTrackMeta.badgeEmoji}
              </div>
              <div>
                <div className="text-xs font-display font-bold uppercase tracking-widest text-amber-300">
                  {activeTrackMeta.orderTitle} • Beginner-Guided Campaign
                </div>
                <p className="font-manuscript text-base sm:text-lg font-semibold text-amber-100 leading-relaxed mt-0.5">
                  “{activeTrackMeta.voiceOverIntro}”
                </p>
              </div>
            </div>

            <button
              id="btn-quick-play-demo"
              type="button"
              onClick={() => {
                playSfx('victory');
                quickPlayDemo(menuSelectedTrack);
              }}
              className="royal-gold-btn shrink-0 w-full lg:w-auto px-7 py-4 font-extrabold text-base sm:text-lg flex items-center justify-center gap-2.5 cursor-pointer animate-pulse-gentle"
            >
              <Play className="w-5 h-5 fill-current" />
              Enter Castle Gates ({activeTrackMeta.name} Quick Play!)
            </button>
          </div>
        </section>

        {/* STEP II: Squire Customizer & Guild Ledger Sign-Up / Login */}
        <section
          aria-label="Customize Hero and Sign Up"
          className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5"
        >
          {/* Left: Medieval Squire & Familiar Customizer */}
          <div className="lg:col-span-7 parchment-panel p-5 sm:p-6">
            <div className="flex items-center gap-3 pb-3 mb-4 border-b-2 border-[#7c5325]">
              <span className="w-9 h-9 rounded-full wax-seal inline-flex items-center justify-center font-display font-extrabold text-base">
                II
              </span>
              <h2 className="text-xl sm:text-2xl font-display font-extrabold text-[#241407]">
                Forge Thy Hero &amp; Arcane Familiar
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              {/* Torchlit Stone Preview Pedestal */}
              <div className="sm:col-span-5 castle-stone-panel p-4 flex flex-col items-center justify-center">
                <HeroAvatarSvg
                  avatar={avatar}
                  equipped={{
                    hat: 'cap-of-focus',
                    armor: null,
                    weapon: 'oak-wand',
                    shield: null,
                  }}
                  size={152}
                  showPet={true}
                />
                <div className="mt-2 text-center">
                  <div className="font-display text-base font-extrabold text-amber-200">
                    {username.trim() || 'Apprentice Squire'}
                  </div>
                  <div className="text-xs font-semibold text-amber-300/90">
                    {PETS[avatar.petId].emoji} {PETS[avatar.petId].name}
                  </div>
                </div>
              </div>

              {/* Controls */}
              <div className="sm:col-span-7 space-y-3.5">
                <div>
                  <label className="block text-xs font-display font-extrabold uppercase tracking-wider text-[#4a2c11] mb-1.5">
                    Coiffure / Hair Style
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {HAIR_STYLES.map((hs) => (
                      <button
                        key={hs.id}
                        type="button"
                        onClick={() => {
                          playSfx('click');
                          setAvatar({ ...avatar, hairStyle: hs.id });
                        }}
                        className={`px-3 py-1.5 rounded text-xs font-display font-bold border-2 cursor-pointer transition ${
                          avatar.hairStyle === hs.id
                            ? 'bg-[#3f2411] text-amber-200 border-[#d49b35]'
                            : 'vellum-card text-[#241407] hover:bg-[#ead3a3]'
                        }`}
                      >
                        {hs.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-display font-extrabold uppercase text-[#4a2c11] mb-1">
                      Hair Dye
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {HAIR_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          aria-label={`Hair color ${c}`}
                          onClick={() => setAvatar({ ...avatar, hairColor: c })}
                          className={`w-6 h-6 rounded-sm border-2 cursor-pointer ${
                            avatar.hairColor === c ? 'border-amber-400 scale-110 ring-2 ring-[#3f2411]' : 'border-[#4a2c11]'
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-display font-extrabold uppercase text-[#4a2c11] mb-1">
                      Complexion
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {SKIN_TONES.map((c) => (
                        <button
                          key={c}
                          type="button"
                          aria-label={`Skin tone ${c}`}
                          onClick={() => setAvatar({ ...avatar, skinTone: c })}
                          className={`w-6 h-6 rounded-sm border-2 cursor-pointer ${
                            avatar.skinTone === c ? 'border-amber-400 scale-110 ring-2 ring-[#3f2411]' : 'border-[#4a2c11]'
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-display font-extrabold uppercase text-[#4a2c11] mb-1">
                      Surcoat
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {ROBE_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          aria-label={`Robe color ${c}`}
                          onClick={() => setAvatar({ ...avatar, robeColor: c })}
                          className={`w-6 h-6 rounded-sm border-2 cursor-pointer ${
                            avatar.robeColor === c ? 'border-amber-400 scale-110 ring-2 ring-[#3f2411]' : 'border-[#4a2c11]'
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Familiar Selector */}
                <div>
                  <label className="block text-xs font-display font-extrabold uppercase tracking-wider text-[#4a2c11] mb-1.5">
                    Choose Thy Loyal Familiar
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(Object.keys(PETS) as PetId[]).map((pid) => {
                      const pet = PETS[pid];
                      const chosen = avatar.petId === pid;
                      return (
                        <button
                          key={pid}
                          type="button"
                          onClick={() => {
                            playSfx('click');
                            setAvatar({ ...avatar, petId: pid });
                          }}
                          className={`p-2 rounded border-2 text-left flex items-center gap-2 cursor-pointer transition ${
                            chosen
                              ? 'bg-[#3f2411] border-[#d49b35] text-amber-100'
                              : 'vellum-card text-[#241407] hover:bg-[#ead3a3]'
                          }`}
                        >
                          <span className="text-xl">{pet.emoji}</span>
                          <div className="min-w-0">
                            <div className="text-xs font-display font-bold truncate">
                              {pet.name.split(' ')[0]}
                            </div>
                            <div className="text-[10px] opacity-80 truncate">{pet.title}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Royal Guild Ledger Sign-Up / Login */}
          <div className="lg:col-span-5 parchment-panel p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="grid grid-cols-2 gap-2 mb-4">
                <button
                  id="tab-signup"
                  type="button"
                  onClick={() => {
                    setAuthTab('signup');
                    setAuthError(null);
                  }}
                  className={`py-2 rounded font-display text-xs sm:text-sm font-bold border-2 cursor-pointer transition ${
                    authTab === 'signup'
                      ? 'bg-[#8b1e1e] text-amber-100 border-[#2e0505] shadow'
                      : 'vellum-card text-[#241407]'
                  }`}
                >
                  Inscribe New Hero
                </button>
                <button
                  id="tab-login"
                  type="button"
                  onClick={() => {
                    setAuthTab('login');
                    setAuthError(null);
                  }}
                  className={`py-2 rounded font-display text-xs sm:text-sm font-bold border-2 cursor-pointer transition ${
                    authTab === 'login'
                      ? 'bg-[#8b1e1e] text-amber-100 border-[#2e0505] shadow'
                      : 'vellum-card text-[#241407]'
                  }`}
                >
                  Open Saved Ledger
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-3.5">
                <div>
                  <label
                    htmlFor="hero-username-input"
                    className="block text-xs font-display font-extrabold uppercase tracking-wider text-[#241407] mb-1"
                  >
                    Hero’s Chosen Title
                  </label>
                  <input
                    id="hero-username-input"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. SirAlden or LadyLyra"
                    className="w-full px-4 py-2.5 rounded bg-[#fbf3df] border-2 border-[#6e471b] focus:border-[#8b1e1e] focus:outline-none font-bold text-[#241407]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="hero-password-input"
                    className="block text-xs font-display font-extrabold uppercase tracking-wider text-[#241407] mb-1"
                  >
                    Secret Watchword
                  </label>
                  <input
                    id="hero-password-input"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 3 characters"
                    className="w-full px-4 py-2.5 rounded bg-[#fbf3df] border-2 border-[#6e471b] focus:border-[#8b1e1e] focus:outline-none font-bold text-[#241407]"
                  />
                </div>

                {authError && (
                  <div className="p-3 rounded bg-[#fef3c7] border-2 border-[#b45309] text-[#451a03] text-xs font-bold">
                    ⚜ {authError}
                  </div>
                )}

                <button
                  id="btn-submit-hero-auth"
                  type="submit"
                  className="emerald-action-btn w-full py-3.5 font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserPlus className="w-5 h-5" />
                  {authTab === 'signup'
                    ? `Swear ${activeTrackMeta.name} Oath & Set Sail!`
                    : `Resume ${activeTrackMeta.name} Campaign!`}
                </button>
              </form>
            </div>

            <div className="mt-4 pt-3 border-t-2 border-[#7c5325]/40 grid grid-cols-3 gap-2 text-center text-xs font-display font-bold text-[#4a2c11]">
              <div className="flex flex-col items-center gap-1">
                <Compass className="w-4 h-4 text-[#8b1e1e]" />
                <span>Golden Wayfinder</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Wand2 className="w-4 h-4 text-[#196f3d]" />
                <span>Step-by-Step Tutor</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Shield className="w-4 h-4 text-[#6e471b]" />
                <span>Royal Armory</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};
