import { Check, Coins, Lock, Shield, ShoppingBag, Sparkles, Wand2, X } from 'lucide-react';
import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { EQUIPMENT_ITEMS, SPELLS, computeHeroStats } from '../data/questsAndItems';
import { playSfx } from '../utils/soundEffects';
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
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="max-w-5xl w-full parchment-panel p-5 sm:p-6 max-h-[92vh] overflow-y-auto">
        {/* Medieval Armory Header */}
        <div className="flex items-center justify-between gap-3 pb-4 border-b-2 border-[#7c5325]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full wax-seal flex items-center justify-center">
              <Shield className="w-5 h-5 text-amber-100" />
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-[#241407]">
                The Royal Armory &amp; Grimoire Vault
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-[#5c381e]">
                Don enchanted helms, surcoats, runeblades, and spells forged in thy trials!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3.5 py-1.5 rounded royal-wood-panel text-amber-300 font-display font-extrabold text-sm flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-amber-400" />
              {player.gold} Gold
            </div>
            <button
              id="btn-close-armory"
              type="button"
              onClick={() => setIsArmoryOpen(false)}
              className="p-2 rounded royal-wood-panel text-amber-200 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column: Torchlit Castle Stone Pedestal */}
          <div className="lg:col-span-4 castle-stone-panel p-5 flex flex-col items-center justify-between">
            <div className="text-center">
              <span className="px-3 py-0.5 rounded wax-seal text-xs font-display font-bold">
                Rank {player.level} Champion
              </span>
              <h3 className="text-xl font-display font-extrabold text-amber-200 mt-1.5">
                {player.username}
              </h3>
            </div>

            <div className="my-3">
              <HeroAvatarSvg
                avatar={player.avatar}
                equipped={player.equipped}
                size={172}
                showPet={true}
              />
            </div>

            <div className="w-full space-y-2 rounded bg-[#16120f] border-2 border-[#6b5b4b] p-3.5">
              <div className="flex justify-between text-xs font-display font-bold text-amber-100">
                <span>❤️ Vitality</span>
                <span className="text-emerald-400">{stats.maxHp} HP</span>
              </div>
              <div className="flex justify-between text-xs font-display font-bold text-amber-100">
                <span>⚔️ Arcane Might</span>
                <span className="text-amber-400">{stats.spellPower} Pwr</span>
              </div>
              <div className="flex justify-between text-xs font-display font-bold text-amber-100">
                <span>🛡️ Plate Ward</span>
                <span className="text-sky-300">{stats.defense} Def</span>
              </div>
              <div className="pt-1.5 border-t border-stone-700 flex justify-between text-xs font-display font-bold text-amber-100">
                <span>✨ Active Spell</span>
                <span className="text-amber-300">{stats.activeSpell.name}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Medieval Guild Ledger Tabs */}
          <div className="lg:col-span-8 flex flex-col">
            <div className="flex flex-wrap gap-2 mb-4">
              <button
                type="button"
                onClick={() => {
                  playSfx('click');
                  setTab('gear');
                  setShopNotice(null);
                }}
                className={`px-4 py-2 rounded font-display font-bold text-xs sm:text-sm flex items-center gap-2 border-2 cursor-pointer transition ${
                  tab === 'gear'
                    ? 'bg-[#8b1e1e] text-amber-100 border-[#2e0505] shadow'
                    : 'vellum-card text-[#241407] hover:bg-[#ead3a3]'
                }`}
              >
                <Shield className="w-4 h-4" />
                Arms &amp; Armor ({player.unlockedItemIds.length}/{EQUIPMENT_ITEMS.length})
              </button>

              <button
                type="button"
                onClick={() => {
                  playSfx('click');
                  setTab('spells');
                  setShopNotice(null);
                }}
                className={`px-4 py-2 rounded font-display font-bold text-xs sm:text-sm flex items-center gap-2 border-2 cursor-pointer transition ${
                  tab === 'spells'
                    ? 'bg-[#8b1e1e] text-amber-100 border-[#2e0505] shadow'
                    : 'vellum-card text-[#241407] hover:bg-[#ead3a3]'
                }`}
              >
                <Wand2 className="w-4 h-4" />
                Grimoire Spells ({player.unlockedSpellIds.length}/{SPELLS.length})
              </button>

              <button
                type="button"
                onClick={() => {
                  playSfx('click');
                  setTab('shop');
                  setShopNotice(null);
                }}
                className={`px-4 py-2 rounded font-display font-bold text-xs sm:text-sm flex items-center gap-2 border-2 cursor-pointer transition ${
                  tab === 'shop'
                    ? 'bg-[#8b1e1e] text-amber-100 border-[#2e0505] shadow'
                    : 'vellum-card text-[#241407] hover:bg-[#ead3a3]'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                Quartermaster’s Forge Shop
              </button>
            </div>

            {shopNotice && (
              <div className="mb-3 p-3 rounded bg-[#dcfce7] border-2 border-[#166534] text-[#052e16] text-sm font-bold">
                ⚜ {shopNotice}
              </div>
            )}

            {/* TAB 1: ARMS & ARMOR */}
            {tab === 'gear' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[430px] overflow-y-auto pr-1">
                {EQUIPMENT_ITEMS.map((item) => {
                  const unlocked = player.unlockedItemIds.includes(item.id);
                  const isEquipped = player.equipped[item.slot] === item.id;
                  return (
                    <div
                      key={item.id}
                      className={`rounded-md p-3.5 border-2 flex flex-col justify-between ${
                        isEquipped
                          ? 'bg-[#3f2411] border-[#d49b35] text-amber-100 shadow'
                          : unlocked
                          ? 'vellum-card text-[#241407]'
                          : 'bg-[#d7b77a]/55 border-[#8c6230]/50 text-[#5c381e] opacity-80'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-display font-extrabold uppercase px-2 py-0.5 rounded bg-black/15">
                            {item.slot} • {item.rarity}
                          </span>
                          <span
                            className="w-5 h-5 rounded-sm border border-black/60"
                            style={{ backgroundColor: item.visualColor }}
                          />
                        </div>
                        <h4 className="font-display font-extrabold text-base mt-1">{item.name}</h4>
                        <p className="font-manuscript text-sm opacity-90 mt-0.5">
                          {item.description}
                        </p>
                        <div className="flex flex-wrap gap-2 mt-2 text-[11px] font-bold text-emerald-700">
                          {item.hpBonus > 0 && (
                            <span className={isEquipped ? 'text-emerald-300' : ''}>
                              +{item.hpBonus} HP
                            </span>
                          )}
                          {item.powerBonus > 0 && (
                            <span className={isEquipped ? 'text-amber-300' : ''}>
                              +{item.powerBonus} Pwr
                            </span>
                          )}
                          {item.defenseBonus > 0 && (
                            <span className={isEquipped ? 'text-sky-300' : ''}>
                              +{item.defenseBonus} Def
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-3">
                        {unlocked ? (
                          <button
                            type="button"
                            onClick={() => {
                              playSfx('click');
                              equipItem(item.id);
                            }}
                            className={`w-full py-2 font-display font-bold text-xs cursor-pointer ${
                              isEquipped ? 'emerald-action-btn' : 'royal-gold-btn'
                            }`}
                          >
                            {isEquipped ? '✓ Equipped (Unequip)' : 'Don Equipment'}
                          </button>
                        ) : (
                          <div className="w-full py-2 rounded bg-black/10 font-display font-bold text-xs flex items-center justify-center gap-1">
                            <Lock className="w-3.5 h-3.5" />
                            Win in Trials or Forge Shop
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 2: GRIMOIRE SPELLS */}
            {tab === 'spells' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[430px] overflow-y-auto pr-1">
                {SPELLS.map((sp) => {
                  const unlocked = player.unlockedSpellIds.includes(sp.id);
                  const active = player.selectedSpellId === sp.id;
                  return (
                    <div
                      key={sp.id}
                      className={`rounded-md p-3.5 border-2 flex flex-col justify-between ${
                        active
                          ? 'bg-[#3f2411] border-[#d49b35] text-amber-100'
                          : unlocked
                          ? 'vellum-card text-[#241407]'
                          : 'bg-[#d7b77a]/55 border-[#8c6230]/50 text-[#5c381e] opacity-80'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs font-display font-bold">
                          <span className="uppercase">{sp.track} Incantation</span>
                          <span className={active ? 'text-amber-300' : 'text-[#196f3d]'}>
                            +{sp.powerBonus} Might
                          </span>
                        </div>
                        <h4 className="font-display font-extrabold text-base mt-1 flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4" style={{ color: sp.colorHex }} />
                          {sp.name}
                        </h4>
                        <p className="font-manuscript text-sm opacity-90 mt-1">
                          {sp.description}
                        </p>
                      </div>

                      <div className="mt-3">
                        {unlocked ? (
                          <button
                            type="button"
                            onClick={() => {
                              playSfx('click');
                              selectSpell(sp.id);
                            }}
                            className={`w-full py-2 font-display font-bold text-xs cursor-pointer ${
                              active ? 'emerald-action-btn' : 'royal-gold-btn'
                            }`}
                          >
                            {active ? '✓ Prepared in Grimoire' : 'Prepare Spell'}
                          </button>
                        ) : (
                          <div className="w-full py-2 rounded bg-black/10 font-display font-bold text-xs flex items-center justify-center gap-1">
                            <Lock className="w-3.5 h-3.5" />
                            Complete Guild Trials
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 3: QUARTERMASTER'S FORGE SHOP */}
            {tab === 'shop' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[430px] overflow-y-auto pr-1">
                {EQUIPMENT_ITEMS.filter((i) => i.priceGold > 0).map((item) => {
                  const owned = player.unlockedItemIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className="vellum-card p-3.5 flex flex-col justify-between text-[#241407]"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs font-display font-bold">
                          <span className="uppercase text-[#7c2d12]">{item.slot}</span>
                          <span className="bg-[#3f2411] text-amber-300 px-2.5 py-0.5 rounded">
                            🪙 {item.priceGold} Gold
                          </span>
                        </div>
                        <h4 className="font-display font-extrabold text-base mt-1">
                          {item.name}
                        </h4>
                        <p className="font-manuscript text-sm text-[#4a2c11] mt-0.5">
                          {item.description}
                        </p>
                        <div className="flex gap-2 mt-2 text-[11px] font-bold text-[#196f3d]">
                          {item.hpBonus > 0 && <span>+{item.hpBonus} HP</span>}
                          {item.powerBonus > 0 && <span>+{item.powerBonus} Pwr</span>}
                          {item.defenseBonus > 0 && <span>+{item.defenseBonus} Def</span>}
                        </div>
                      </div>

                      <div className="mt-3">
                        {owned ? (
                          <div className="w-full py-2 rounded bg-[#dcfce7] border border-[#166534] text-[#052e16] font-display font-bold text-xs flex items-center justify-center gap-1">
                            <Check className="w-4 h-4" />
                            In Thy Vault
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              const res = buyShopItem(item.id);
                              setShopNotice(res.message);
                            }}
                            className="royal-gold-btn w-full py-2 font-bold text-xs cursor-pointer"
                          >
                            Commission ({item.priceGold} Gold)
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
