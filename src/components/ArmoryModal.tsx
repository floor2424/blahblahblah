import { Check, Coins, Lock, Shield, ShoppingBag, Sparkles, Wand2, X } from 'lucide-react';
import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { EQUIPMENT_ITEMS, SPELLS, computeHeroStats } from '../data/questsAndItems';
import { HeroAvatarSvg } from './HeroAvatarSvg';

export const ArmoryModal: React.FC = () => {
  const {
    player,
    isArmoryOpen,
    setIsArmoryOpen,
    equipItem,
    buyShopItem,
    selectSpell,
  } = useGame();

  const [tab, setTab] = useState<'gear' | 'spells' | 'shop'>('gear');
  const [shopNotice, setShopNotice] = useState<string | null>(null);

  if (!player || !isArmoryOpen) return null;

  const stats = computeHeroStats(player);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="max-w-5xl w-full parchment-panel rounded-3xl p-5 sm:p-6 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-4 border-b-2 border-amber-900/15">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2b180a] flex items-center gap-2">
              <Shield className="w-7 h-7 text-blue-700" />
              Royal Armory, Spellbook &amp; Harbor Shop
            </h2>
            <p className="text-sm font-bold text-slate-700">
              Equip unlocked helmets, robes, blades, and spells—every piece appears right on your Hero!
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3.5 py-1.5 rounded-2xl bg-amber-400/90 border-2 border-amber-900 text-amber-950 font-extrabold text-sm flex items-center gap-1.5">
              <Coins className="w-4 h-4" />
              {player.gold} Gold
            </div>
            <button
              id="btn-close-armory"
              type="button"
              onClick={() => setIsArmoryOpen(false)}
              className="p-2 rounded-xl bg-amber-900/10 hover:bg-amber-900/20 text-amber-950 cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column: Live Hero Equipment Stage & Total Stats */}
          <div className="lg:col-span-4 rounded-3xl bg-gradient-to-b from-sky-200 via-emerald-100 to-amber-100 border-3 border-amber-800/70 p-5 flex flex-col items-center justify-between shadow-inner">
            <div className="text-center">
              <span className="px-3 py-0.5 rounded-full bg-amber-500 text-amber-950 text-xs font-extrabold">
                Level {player.level} Hero
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 mt-1">{player.username}</h3>
            </div>

            <div className="my-3">
              <HeroAvatarSvg
                avatar={player.avatar}
                equipped={player.equipped}
                size={175}
                showPet={true}
              />
            </div>

            <div className="w-full space-y-2 bg-white/85 rounded-2xl p-3.5 border-2 border-amber-800/25">
              <div className="flex justify-between text-xs font-extrabold text-slate-800">
                <span>❤️ Max Health</span>
                <span className="text-emerald-700">{stats.maxHp} HP</span>
              </div>
              <div className="flex justify-between text-xs font-extrabold text-slate-800">
                <span>⚡ Spell Power</span>
                <span className="text-amber-700">{stats.spellPower} Pwr</span>
              </div>
              <div className="flex justify-between text-xs font-extrabold text-slate-800">
                <span>🛡️ Armor Defense</span>
                <span className="text-blue-700">{stats.defense} Def</span>
              </div>
              <div className="pt-1.5 border-t border-amber-900/15 flex justify-between text-xs font-extrabold text-slate-800">
                <span>✨ Active Spell</span>
                <span className="text-teal-800">{stats.activeSpell.name}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Tabs + Cards */}
          <div className="lg:col-span-8 flex flex-col">
            <div className="flex flex-wrap gap-2 mb-4">
              <button
                type="button"
                onClick={() => {
                  setTab('gear');
                  setShopNotice(null);
                }}
                className={`px-4 py-2 rounded-2xl font-extrabold text-sm flex items-center gap-2 cursor-pointer transition ${
                  tab === 'gear'
                    ? 'bg-amber-500 text-amber-950 border-2 border-amber-900 shadow'
                    : 'bg-white/75 text-slate-800 border-2 border-amber-800/25 hover:bg-white'
                }`}
              >
                <Shield className="w-4 h-4" />
                Armor &amp; Weapons ({player.unlockedItemIds.length}/{EQUIPMENT_ITEMS.length})
              </button>

              <button
                type="button"
                onClick={() => {
                  setTab('spells');
                  setShopNotice(null);
                }}
                className={`px-4 py-2 rounded-2xl font-extrabold text-sm flex items-center gap-2 cursor-pointer transition ${
                  tab === 'spells'
                    ? 'bg-amber-500 text-amber-950 border-2 border-amber-900 shadow'
                    : 'bg-white/75 text-slate-800 border-2 border-amber-800/25 hover:bg-white'
                }`}
              >
                <Wand2 className="w-4 h-4" />
                Spellbook ({player.unlockedSpellIds.length}/{SPELLS.length})
              </button>

              <button
                type="button"
                onClick={() => {
                  setTab('shop');
                  setShopNotice(null);
                }}
                className={`px-4 py-2 rounded-2xl font-extrabold text-sm flex items-center gap-2 cursor-pointer transition ${
                  tab === 'shop'
                    ? 'bg-amber-500 text-amber-950 border-2 border-amber-900 shadow'
                    : 'bg-white/75 text-slate-800 border-2 border-amber-800/25 hover:bg-white'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                Harbor Gold Shop
              </button>
            </div>

            {shopNotice && (
              <div className="mb-3 p-3 rounded-2xl bg-emerald-100 border-2 border-emerald-600 text-emerald-950 text-sm font-extrabold">
                ✨ {shopNotice}
              </div>
            )}

            {/* TAB 1: GEAR & ARMOR */}
            {tab === 'gear' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[430px] overflow-y-auto pr-1">
                {EQUIPMENT_ITEMS.map((item) => {
                  const unlocked = player.unlockedItemIds.includes(item.id);
                  const isEquipped = player.equipped[item.slot] === item.id;
                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl p-3.5 border-2 flex flex-col justify-between ${
                        isEquipped
                          ? 'bg-amber-100 border-amber-700 shadow-xs'
                          : unlocked
                          ? 'bg-white/90 border-amber-800/30'
                          : 'bg-slate-100/80 border-slate-300 opacity-75'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-900/10 text-amber-950">
                            {item.slot} • {item.rarity}
                          </span>
                          <span
                            className="w-5 h-5 rounded-full border border-slate-800"
                            style={{ backgroundColor: item.visualColor }}
                          />
                        </div>
                        <h4 className="font-extrabold text-base text-slate-900 mt-1">
                          {item.name}
                        </h4>
                        <p className="text-xs font-semibold text-slate-600 mt-0.5">
                          {item.description}
                        </p>
                        <div className="flex flex-wrap gap-2 mt-2 text-[11px] font-extrabold text-emerald-800">
                          {item.hpBonus > 0 && <span>+{item.hpBonus} HP</span>}
                          {item.powerBonus > 0 && <span>+{item.powerBonus} Pwr</span>}
                          {item.defenseBonus > 0 && <span>+{item.defenseBonus} Def</span>}
                        </div>
                      </div>

                      <div className="mt-3">
                        {unlocked ? (
                          <button
                            type="button"
                            onClick={() => equipItem(item.id)}
                            className={`w-full py-2 rounded-xl font-extrabold text-xs cursor-pointer transition ${
                              isEquipped
                                ? 'bg-emerald-600 text-white'
                                : 'bg-amber-400 hover:bg-amber-500 text-amber-950'
                            }`}
                          >
                            {isEquipped ? '✓ Equipped (Tap to Unequip)' : 'Equip on Hero'}
                          </button>
                        ) : (
                          <div className="w-full py-2 rounded-xl bg-slate-200 text-slate-600 font-extrabold text-xs flex items-center justify-center gap-1">
                            <Lock className="w-3.5 h-3.5" />
                            Unlock via Quests or Harbor Shop
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 2: SPELLBOOK */}
            {tab === 'spells' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[430px] overflow-y-auto pr-1">
                {SPELLS.map((sp) => {
                  const unlocked = player.unlockedSpellIds.includes(sp.id);
                  const active = player.selectedSpellId === sp.id;
                  return (
                    <div
                      key={sp.id}
                      className={`rounded-2xl p-3.5 border-2 flex flex-col justify-between ${
                        active
                          ? 'bg-amber-100 border-amber-700'
                          : unlocked
                          ? 'bg-white/90 border-amber-800/30'
                          : 'bg-slate-100/80 border-slate-300 opacity-75'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs font-extrabold">
                          <span className="uppercase text-amber-900">{sp.track} Spell</span>
                          <span className="text-emerald-700">+{sp.powerBonus} Power</span>
                        </div>
                        <h4 className="font-extrabold text-base text-slate-900 mt-1 flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4" style={{ color: sp.colorHex }} />
                          {sp.name}
                        </h4>
                        <p className="text-xs font-semibold text-slate-600 mt-1">
                          {sp.description}
                        </p>
                      </div>

                      <div className="mt-3">
                        {unlocked ? (
                          <button
                            type="button"
                            onClick={() => selectSpell(sp.id)}
                            className={`w-full py-2 rounded-xl font-extrabold text-xs cursor-pointer ${
                              active
                                ? 'bg-emerald-600 text-white'
                                : 'bg-amber-400 hover:bg-amber-500 text-amber-950'
                            }`}
                          >
                            {active ? '✓ Active Combat Spell' : 'Select for Battle'}
                          </button>
                        ) : (
                          <div className="w-full py-2 rounded-xl bg-slate-200 text-slate-600 font-extrabold text-xs flex items-center justify-center gap-1">
                            <Lock className="w-3.5 h-3.5" />
                            Beat Practice Trials to Unlock
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 3: HARBOR GOLD SHOP */}
            {tab === 'shop' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[430px] overflow-y-auto pr-1">
                {EQUIPMENT_ITEMS.filter((i) => i.priceGold > 0).map((item) => {
                  const owned = player.unlockedItemIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl p-3.5 bg-white/95 border-2 border-amber-800/35 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs font-extrabold">
                          <span className="uppercase text-amber-800">{item.slot}</span>
                          <span className="text-amber-950 bg-amber-200 px-2 py-0.5 rounded-full">
                            🪙 {item.priceGold} Gold
                          </span>
                        </div>
                        <h4 className="font-extrabold text-base text-slate-900 mt-1">
                          {item.name}
                        </h4>
                        <p className="text-xs font-semibold text-slate-600 mt-0.5">
                          {item.description}
                        </p>
                        <div className="flex gap-2 mt-2 text-[11px] font-extrabold text-emerald-800">
                          {item.hpBonus > 0 && <span>+{item.hpBonus} HP</span>}
                          {item.powerBonus > 0 && <span>+{item.powerBonus} Pwr</span>}
                          {item.defenseBonus > 0 && <span>+{item.defenseBonus} Def</span>}
                        </div>
                      </div>

                      <div className="mt-3">
                        {owned ? (
                          <div className="w-full py-2 rounded-xl bg-emerald-100 text-emerald-900 font-extrabold text-xs flex items-center justify-center gap-1">
                            <Check className="w-4 h-4" />
                            Owned in Armory
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              const res = buyShopItem(item.id);
                              setShopNotice(res.message);
                            }}
                            className="royal-gold-btn w-full py-2 rounded-xl font-extrabold text-xs cursor-pointer"
                          >
                            Buy &amp; Equip ({item.priceGold} Gold)
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
