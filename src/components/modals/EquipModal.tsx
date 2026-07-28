import React from 'react';
import { useGame } from '../../context/GameContext';
import { equipmentDB, equipTypeNames } from '../../data/gameData';
import { EquippedItem } from '../../types/game';
import { Shield, X, Trash2 } from 'lucide-react';

interface EquipModalProps {
  heroId: number | null;
  slotType: number | null;
  onClose: () => void;
}

export const EquipModal: React.FC<EquipModalProps> = ({ heroId, slotType, onClose }) => {
  const { allHeroes, playerInventory, equipItemToHero, unequipItemFromHero } = useGame();

  if (heroId === null || slotType === null) return null;

  const hero = allHeroes.find((h) => h.id === heroId);
  if (!hero) return null;

  const slotName = equipTypeNames[slotType] || 'Item';

  const currentlyEquipped = hero.equip ? hero.equip[slotType] : null;
  const currentBase = currentlyEquipped ? equipmentDB.find((b) => b.id === currentlyEquipped.baseId) : null;

  const currMult = currentlyEquipped ? 1 + currentlyEquipped.quality * 0.25 : 1;
  const currAtk = currentBase && currentBase.stats.atk ? Math.floor(currentBase.stats.atk * currMult) : 0;
  const currDef = currentBase && currentBase.stats.def ? Math.floor(currentBase.stats.def * currMult) : 0;
  const currHp = currentBase && currentBase.stats.hp ? Math.floor(currentBase.stats.hp * currMult) : 0;
  const currSpd = currentBase && currentBase.stats.spd ? Math.floor(currentBase.stats.spd * currMult) : 0;

  // Filter items in inventory of this type that aren't equipped on any hero
  const availableEquipments = playerInventory.equipments.filter((eq) => {
    const base = equipmentDB.find((b) => b.id === eq.baseId);
    if (!base || base.type !== slotType) return false;

    // check if equipped elsewhere
    const isEquipped = allHeroes.some((h) =>
      Object.values(h.equip).some(
        (e) => (e as EquippedItem | null)?.instanceId === eq.instanceId
      )
    );
    return !isEquipped;
  });

  const handleEquip = (instanceId: string) => {
    equipItemToHero(heroId, slotType, instanceId);
    onClose();
  };

  const handleUnequip = () => {
    unequipItemFromHero(heroId, slotType);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="relative w-full max-w-md bg-[#090d18] border border-amber-500/50 rounded-2xl p-5 shadow-2xl flex flex-col gap-3.5 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Shield className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <h3 className="text-sm font-black text-amber-400 uppercase tracking-wider">
                EQUIPAR {slotName}
              </h3>
              <span className="text-xs text-slate-400 font-medium">
                Selecione o equipamento para {hero.name}
              </span>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200 transition-colors p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* CURRENTLY EQUIPPED ITEM DISPLAY (Minimalist: only shows available items when empty/unequipped) */}
        {currentlyEquipped && currentBase ? (
          <div className="bg-[#0f0918] border border-amber-500/60 rounded-xl p-4 flex flex-col gap-3 shadow-lg shadow-amber-950/30 my-1">
            <div className="flex justify-between items-center border-b border-amber-500/30 pb-2">
              <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                <span>🛡️</span> EQUIPAMENTO ATUAL:
              </span>
              <span className="text-[10px] font-extrabold text-sky-300 bg-sky-950/80 border border-sky-700/60 px-2.5 py-0.5 rounded-lg">
                Refino +{currentlyEquipped.quality}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm font-black text-amber-200 uppercase tracking-wide">
                {currentBase.name}
              </span>
              <button
                onClick={handleUnequip}
                className="px-3 py-1.5 bg-rose-950 hover:bg-rose-900 border border-rose-700 text-rose-300 font-extrabold text-xs uppercase rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Desequipar</span>
              </button>
            </div>

            {/* Current Item Stats */}
            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-800/60">
              {currAtk > 0 && (
                <span className="text-xs font-black text-rose-400 bg-rose-950/50 border border-rose-800/50 px-2 py-1 rounded-lg">
                  ⚔️ ATK +{currAtk}
                </span>
              )}
              {currDef > 0 && (
                <span className="text-xs font-black text-sky-400 bg-sky-950/50 border border-sky-800/50 px-2 py-1 rounded-lg">
                  🛡️ DEF +{currDef}
                </span>
              )}
              {currHp > 0 && (
                <span className="text-xs font-black text-emerald-400 bg-emerald-950/50 border border-emerald-800/50 px-2 py-1 rounded-lg">
                  ❤️ HP +{currHp}
                </span>
              )}
              {currSpd > 0 && (
                <span className="text-xs font-black text-amber-400 bg-amber-950/50 border border-amber-800/50 px-2 py-1 rounded-lg">
                  ⚡ SPD +{currSpd}
                </span>
              )}
            </div>
            
            <p className="text-[11px] text-slate-400 italic mt-1 text-center bg-slate-950/60 p-2 rounded-lg border border-slate-800/60">
              💡 Para equipar outro item desta categoria, primeiro clique em &quot;Desequipar&quot;.
            </p>
          </div>
        ) : (
          <>
            {/* Item List Header */}
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider pt-1">
              EQUIPAMENTOS DISPONÍVEIS NA MOCHILA:
            </div>

            {/* Available Items List */}
            <div className="flex flex-col gap-2.5 max-h-60 overflow-y-auto pr-1">
              {availableEquipments.length > 0 ? (
                availableEquipments.map((eq) => {
                  const base = equipmentDB.find((b) => b.id === eq.baseId);
                  if (!base) return null;

                  const qualityMult = 1 + eq.quality * 0.25;
                  const calcAtk = base.stats.atk ? Math.floor(base.stats.atk * qualityMult) : 0;
                  const calcDef = base.stats.def ? Math.floor(base.stats.def * qualityMult) : 0;
                  const calcHp = base.stats.hp ? Math.floor(base.stats.hp * qualityMult) : 0;
                  const calcSpd = base.stats.spd ? Math.floor(base.stats.spd * qualityMult) : 0;

                  return (
                    <div
                      key={eq.instanceId}
                      className="bg-[#050813] border border-slate-800 hover:border-amber-500/60 p-3 rounded-xl flex justify-between items-center gap-3 transition-all shadow-sm"
                    >
                      <div className="flex flex-col gap-1 min-w-0 flex-1">
                        <span className="text-xs font-black text-slate-100 uppercase truncate">
                          {base.name}
                        </span>
                        <span className="text-[10px] font-bold text-sky-400">
                          Refino +{eq.quality}
                        </span>

                        {/* Stats Badges */}
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          {calcAtk > 0 && (
                            <span className="text-[9px] font-extrabold text-rose-400 bg-rose-950/40 border border-rose-800/40 px-1.5 py-0.5 rounded">
                              ⚔️ ATK +{calcAtk}
                            </span>
                          )}
                          {calcDef > 0 && (
                            <span className="text-[9px] font-extrabold text-sky-400 bg-sky-950/40 border border-sky-800/40 px-1.5 py-0.5 rounded">
                              🛡️ DEF +{calcDef}
                            </span>
                          )}
                          {calcHp > 0 && (
                            <span className="text-[9px] font-extrabold text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 px-1.5 py-0.5 rounded">
                              ❤️ HP +{calcHp}
                            </span>
                          )}
                          {calcSpd > 0 && (
                            <span className="text-[9px] font-extrabold text-amber-400 bg-amber-950/40 border border-amber-800/40 px-1.5 py-0.5 rounded">
                              ⚡ SPD +{calcSpd}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => handleEquip(eq.instanceId)}
                        className="px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/25 border border-emerald-500/60 text-emerald-300 font-extrabold text-xs uppercase rounded-xl transition-all shrink-0 cursor-pointer"
                      >
                        EQUIPAR
                      </button>
                    </div>
                  );
                })
              ) : (
                <div className="p-5 bg-[#050813] border border-dashed border-slate-800 rounded-xl text-center text-xs font-bold text-slate-500 uppercase">
                  Nenhum item deste tipo disponível na mochila.
                </div>
              )}
            </div>
          </>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col gap-2 pt-2 border-t border-slate-800/80">
          <button
            onClick={onClose}
            className="w-full py-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-300 font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer"
          >
            FECHAR
          </button>
        </div>
      </div>
    </div>
  );
};
