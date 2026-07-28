import React from 'react';
import { useGame } from '../../context/GameContext';
import { allMaterials, equipmentDB, equipTypeNames, rarityNames } from '../../data/gameData';
import { Backpack, Package, Shield, Trash2 } from 'lucide-react';

export const InventoryView: React.FC = () => {
  const { hubTab, playerInventory, discardEquipInstance, allHeroes } = useGame();
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  if (hubTab !== 'inventory') return null;

  const isEquipped = (instanceId: string) => {
    return allHeroes.some((h) =>
      h.equip && Object.values(h.equip).some((eq) => eq?.instanceId === instanceId)
    );
  };

  const unequippedEquipments = playerInventory.equipments.filter(
    (eq) => !isEquipped(eq.instanceId)
  );

  const activeMaterials = Object.entries(playerInventory.materials).filter(
    ([_, qty]) => (qty as number) > 0
  );

  return (
    <div className="w-full h-full flex flex-col gap-5 overflow-y-auto pr-1">
      {/* Header */}
      <div className="border-b border-slate-800 pb-3 flex justify-between items-center shrink-0">
        <div className="flex flex-col">
          <h2 className="text-lg font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
            <Backpack className="w-5 h-5 text-amber-400" />
            Mochila do Aventureiro
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Gerencie seus ingredientes, materiais e equipamentos forjados.
          </p>
        </div>
      </div>

      {/* Materials Section */}
      <div className="flex flex-col gap-3">
        <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider border-b border-slate-800 pb-1.5 flex items-center gap-2">
          <Package className="w-4 h-4 text-amber-400" />
          Ingredientes e Materiais
        </h3>

        {activeMaterials.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
            {activeMaterials.map(([id, qty]) => {
              const mat = allMaterials.find((m) => m.id === id);
              return (
                <div
                  key={id}
                  className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex flex-col items-center gap-1 text-center"
                >
                  <span className="text-2xl">{mat ? mat.icon : '📦'}</span>
                  <span className="text-xs font-bold text-slate-200 truncate w-full">
                    {mat ? mat.name : id}
                  </span>
                  <span className="text-[10px] font-bold text-amber-400">
                    Qtd: {qty}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-4 bg-slate-950/40 border border-slate-800/80 rounded-xl text-xs text-slate-500 font-bold uppercase text-center">
            Nenhum material coletado até o momento.
          </div>
        )}
      </div>

      {/* Forged Equipments Section */}
      <div className="flex flex-col gap-3">
        <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider border-b border-slate-800 pb-1.5 flex items-center gap-2">
          <Shield className="w-4 h-4 text-amber-400" />
          Equipamentos na Mochila
        </h3>

        {unequippedEquipments.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5">
            {unequippedEquipments.map((eq) => {
              const base = equipmentDB.find((b) => b.id === eq.baseId);
              if (!base) return null;

              const mult = 1 + eq.quality * 0.25;
              const atk = base.stats.atk ? Math.floor(base.stats.atk * mult) : 0;
              const def = base.stats.def ? Math.floor(base.stats.def * mult) : 0;
              const hp = base.stats.hp ? Math.floor(base.stats.hp * mult) : 0;
              const spd = base.stats.spd ? Math.floor(base.stats.spd * mult) : 0;

              return (
                <div
                  key={eq.instanceId}
                  className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex flex-col justify-between items-center text-center relative group hover:border-slate-700 transition-all gap-2"
                >
                  <div className="w-full flex flex-col items-center">
                    <span className="text-xs font-extrabold text-amber-300 truncate w-full">
                      {base.name}
                    </span>
                    <span className="text-[10px] font-bold text-sky-400">
                      Refino: +{eq.quality}
                    </span>
                    <span className="text-[9px] text-slate-400 uppercase font-semibold">
                      {rarityNames[base.rarity]} • {equipTypeNames[base.type]}
                    </span>
                  </div>

                  {/* Equipment Stats List */}
                  <div className="w-full bg-[#040711] border border-slate-800/80 rounded-lg p-1.5 flex flex-wrap justify-center gap-1.5 text-[10px] font-extrabold">
                    {atk > 0 && <span className="text-rose-400">⚔️ +{atk}</span>}
                    {def > 0 && <span className="text-sky-400">🛡️ +{def}</span>}
                    {hp > 0 && <span className="text-emerald-400">❤️ +{hp}</span>}
                    {spd > 0 && <span className="text-amber-400">⚡ +{spd}</span>}
                  </div>

                  {/* Discard Button with 2-step confirmation */}
                  {deletingId === eq.instanceId ? (
                    <div className="w-full mt-1 flex gap-1">
                      <button
                        onClick={() => {
                          discardEquipInstance(eq.instanceId);
                          setDeletingId(null);
                        }}
                        className="flex-1 py-1 px-1.5 bg-rose-600 hover:bg-rose-500 text-white font-black text-[10px] uppercase rounded-lg transition-all animate-pulse cursor-pointer shadow-md"
                      >
                        Certeza?
                      </button>
                      <button
                        onClick={() => setDeletingId(null)}
                        className="py-1 px-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-[10px] uppercase rounded-lg cursor-pointer"
                      >
                        X
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDeletingId(eq.instanceId)}
                      className="w-full mt-1 py-1 px-2 bg-rose-950/40 hover:bg-rose-900/80 border border-rose-800/60 hover:border-rose-600 text-rose-300 font-bold text-[10px] uppercase rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Descartar</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-4 bg-slate-950/40 border border-slate-800/80 rounded-xl text-xs text-slate-500 font-bold uppercase text-center">
            Nenhum equipamento forjado na mochila.
          </div>
        )}
      </div>
    </div>
  );
};
