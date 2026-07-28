import React, { useState } from 'react';
import { useGame } from '../../context/GameContext';
import { equipmentDB, allMaterials } from '../../data/gameData';
import { Sparkles, ArrowRight } from 'lucide-react';

export const RefineView: React.FC = () => {
  const { hubTab, playerSilver, playerInventory, refineEquipInstance } = useGame();
  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(null);
  const [refiningTarget, setRefiningTarget] = useState<{ name: string; oldLvl: number; newLvl: number } | null>(null);
  const [refineProgress, setRefineProgress] = useState(0);

  React.useEffect(() => {
    if (refiningTarget) {
      const interval = setInterval(() => {
        setRefineProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 15;
        });
      }, 90);

      return () => clearInterval(interval);
    }
  }, [refiningTarget]);

  const equipments = playerInventory.equipments;

  // Auto select first item if none selected
  const activeInstanceId =
    selectedInstanceId && equipments.some((e) => e.instanceId === selectedInstanceId)
      ? selectedInstanceId
      : equipments.length > 0
      ? equipments[0].instanceId
      : null;

  const selectedItem = equipments.find((e) => e.instanceId === activeInstanceId);
  const baseItem = selectedItem ? equipmentDB.find((b) => b.id === selectedItem.baseId) : null;

  // Refine cost calculations
  let matId = 'osso_lascado';
  let matQty = selectedItem ? selectedItem.quality * 2 : 0;
  let silverCost = selectedItem ? selectedItem.quality * 50 : 0;

  if (baseItem) {
    if (baseItem.rarity === 2) { matId = 'minerio_ferro'; matQty = selectedItem!.quality * 2; }
    else if (baseItem.rarity === 3) { matId = 'cristal_arcano'; matQty = selectedItem!.quality + 1; }
    else if (baseItem.rarity === 4) { matId = 'escama_dura'; matQty = selectedItem!.quality; }
    else if (baseItem.rarity === 5) { matId = 'alma_guardiao'; matQty = selectedItem!.quality; }
    else if (baseItem.rarity === 6) { matId = 'coracao_torre'; matQty = 1; }
  }

  const matObj = allMaterials.find((m) => m.id === matId);
  const playerHasMat = playerInventory.materials[matId] || 0;
  const canRefine =
    selectedItem &&
    selectedItem.quality < 5 &&
    playerHasMat >= matQty &&
    playerSilver >= silverCost;

  const handleRefine = () => {
    if (!activeInstanceId || !selectedItem || !baseItem) return;
    const oldLevel = selectedItem.quality;
    const success = refineEquipInstance(activeInstanceId);
    if (success) {
      setRefiningTarget({
        name: baseItem.name,
        oldLvl: oldLevel,
        newLvl: oldLevel + 1,
      });
      setRefineProgress(0);
    } else {
      alert('Recursos ou Prata insuficientes para realizar o refino!');
    }
  };

  if (hubTab !== 'refine') return null;

  return (
    <div className="w-full h-full flex flex-col gap-4 overflow-hidden">
      {/* Header */}
      <div className="border-b border-slate-800 pb-3 flex flex-col shrink-0">
        <h2 className="text-lg font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-400" />
          Oficina de Refino
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Aprimore seus equipamentos usando materiais raros e Prata.
        </p>
      </div>

      {/* Main Split Layout */}
      <div className="flex-1 flex flex-col md:flex-row gap-4 min-h-0 overflow-hidden">
        {/* Left Equipments List */}
        <div className="w-full md:w-72 bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex flex-col gap-2 overflow-y-auto shrink-0">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800 pb-2">
            Selecione o Equipamento
          </span>

          {equipments.length > 0 ? (
            <div className="flex flex-col gap-1.5">
              {equipments.map((eq) => {
                const base = equipmentDB.find((b) => b.id === eq.baseId);
                if (!base) return null;
                const isSelected = eq.instanceId === activeInstanceId;

                return (
                  <button
                    key={eq.instanceId}
                    onClick={() => setSelectedInstanceId(eq.instanceId)}
                    className={`p-2.5 rounded-xl border flex justify-between items-center text-xs font-bold transition-all text-left ${
                      isSelected
                        ? 'bg-amber-950/30 border-amber-400 text-amber-300 shadow-md'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span className="truncate w-36 uppercase">{base.name}</span>
                    <span className="text-sky-400 font-extrabold shrink-0">
                      +{eq.quality}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="p-4 text-xs text-slate-500 font-bold uppercase text-center">
              Nenhum equipamento na mochila.
            </div>
          )}
        </div>

        {/* Right Detail & Action Panel */}
        <div className="flex-1 bg-slate-950/80 border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4 overflow-y-auto">
          {selectedItem && baseItem ? (
            <>
              <div className="flex flex-col gap-4">
                {/* Header item preview */}
                <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
                  <span className="text-3xl">✨</span>
                  <div className="flex flex-col">
                    <h3 className="text-sm font-extrabold text-amber-300 uppercase">
                      {baseItem.name}
                    </h3>
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-400 mt-1">
                      <span>Nível Atual:</span>
                      <span className="text-sky-400 font-extrabold">Refino +{selectedItem.quality}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                      <span className="text-emerald-400 font-extrabold">Refino +{selectedItem.quality + 1}</span>
                    </div>
                  </div>
                </div>

                {selectedItem.quality >= 5 ? (
                  <div className="p-4 bg-amber-950/20 border border-amber-500/40 rounded-xl text-center text-xs font-bold text-amber-400 uppercase">
                    Equipamento no Refino Máximo (+5)!
                  </div>
                ) : (
                  <>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      O refino aprimora os atributos do equipamento permanentemente em +25% por nível de refino.
                    </p>

                    {/* Stat Improvements Box */}
                    <div className="bg-[#080d1a] border border-slate-800/80 rounded-xl p-3.5 flex flex-col gap-2.5">
                      <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest border-b border-slate-800/60 pb-1.5 flex items-center gap-1.5">
                        <span>⚡</span> EVOLUÇÃO DE ATRIBUTOS COM REFINO:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-0.5">
                        {baseItem.stats.atk && (() => {
                          const curr = Math.floor(baseItem.stats.atk * (1 + selectedItem.quality * 0.25));
                          const next = Math.floor(baseItem.stats.atk * (1 + (selectedItem.quality + 1) * 0.25));
                          const diff = next - curr;
                          return (
                            <div className="bg-[#040711] border border-slate-800/80 p-2.5 rounded-xl flex justify-between items-center text-xs font-bold">
                              <span className="text-slate-300 flex items-center gap-1">⚔️ ATK</span>
                              <div className="flex items-center gap-1.5 font-extrabold">
                                <span className="text-slate-400">{curr}</span>
                                <span className="text-amber-400">➔</span>
                                <span className="text-emerald-400">{next}</span>
                                {diff > 0 && <span className="text-[10px] text-emerald-400/90 font-black">({`+${diff}`})</span>}
                              </div>
                            </div>
                          );
                        })()}
                        {baseItem.stats.def && (() => {
                          const curr = Math.floor(baseItem.stats.def * (1 + selectedItem.quality * 0.25));
                          const next = Math.floor(baseItem.stats.def * (1 + (selectedItem.quality + 1) * 0.25));
                          const diff = next - curr;
                          return (
                            <div className="bg-[#040711] border border-slate-800/80 p-2.5 rounded-xl flex justify-between items-center text-xs font-bold">
                              <span className="text-slate-300 flex items-center gap-1">🛡️ DEF</span>
                              <div className="flex items-center gap-1.5 font-extrabold">
                                <span className="text-slate-400">{curr}</span>
                                <span className="text-amber-400">➔</span>
                                <span className="text-emerald-400">{next}</span>
                                {diff > 0 && <span className="text-[10px] text-emerald-400/90 font-black">({`+${diff}`})</span>}
                              </div>
                            </div>
                          );
                        })()}
                        {baseItem.stats.hp && (() => {
                          const curr = Math.floor(baseItem.stats.hp * (1 + selectedItem.quality * 0.25));
                          const next = Math.floor(baseItem.stats.hp * (1 + (selectedItem.quality + 1) * 0.25));
                          const diff = next - curr;
                          return (
                            <div className="bg-[#040711] border border-slate-800/80 p-2.5 rounded-xl flex justify-between items-center text-xs font-bold">
                              <span className="text-slate-300 flex items-center gap-1">❤️ Max HP</span>
                              <div className="flex items-center gap-1.5 font-extrabold">
                                <span className="text-slate-400">{curr}</span>
                                <span className="text-amber-400">➔</span>
                                <span className="text-emerald-400">{next}</span>
                                {diff > 0 && <span className="text-[10px] text-emerald-400/90 font-black">({`+${diff}`})</span>}
                              </div>
                            </div>
                          );
                        })()}
                        {baseItem.stats.spd && (() => {
                          const curr = Math.floor(baseItem.stats.spd * (1 + selectedItem.quality * 0.25));
                          const next = Math.floor(baseItem.stats.spd * (1 + (selectedItem.quality + 1) * 0.25));
                          const diff = next - curr;
                          return (
                            <div className="bg-[#040711] border border-slate-800/80 p-2.5 rounded-xl flex justify-between items-center text-xs font-bold">
                              <span className="text-slate-300 flex items-center gap-1">⚡ SPD</span>
                              <div className="flex items-center gap-1.5 font-extrabold">
                                <span className="text-slate-400">{curr}</span>
                                <span className="text-amber-400">➔</span>
                                <span className="text-emerald-400">{next}</span>
                                {diff > 0 && <span className="text-[10px] text-emerald-400/90 font-black">({`+${diff}`})</span>}
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>

                    {/* Cost Box */}
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex flex-col gap-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Custo de Refino
                      </span>

                      <div className="flex justify-between items-center text-xs font-bold">
                        <span className="text-slate-300 flex items-center gap-1.5">
                          <span>{matObj ? matObj.icon : '📦'}</span>
                          <span>{matObj ? matObj.name : matId}:</span>
                        </span>
                        <span className={playerHasMat >= matQty ? 'text-emerald-400' : 'text-rose-400'}>
                          {playerHasMat} / {matQty}
                        </span>
                      </div>

                      <div className="flex justify-between items-center text-xs font-bold">
                        <span className="text-slate-300">🥈 Prata:</span>
                        <span className={playerSilver >= silverCost ? 'text-emerald-400' : 'text-rose-400'}>
                          {playerSilver} / {silverCost}
                        </span>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {selectedItem.quality < 5 && (
                <button
                  onClick={handleRefine}
                  disabled={!canRefine}
                  className={`w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all ${
                    canRefine
                      ? 'bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/50 text-emerald-300 shadow-lg'
                      : 'bg-slate-900 border border-slate-800 text-slate-600 cursor-not-allowed'
                  }`}
                >
                  Refinar Equipamento (+{selectedItem.quality + 1})
                </button>
              )}
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-xs text-slate-500 font-bold uppercase">
              Selecione um equipamento na lista para refinar.
            </div>
          )}
        </div>
      </div>

      {/* REFINE ANIMATION MODAL */}
      {refiningTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-slate-900 border border-sky-500/40 rounded-2xl p-6 shadow-2xl flex flex-col items-center gap-5 text-center">
            {refineProgress < 100 ? (
              <div className="flex flex-col items-center gap-4 py-4">
                <div className="relative w-28 h-28 flex items-center justify-center">
                  <span className="text-6xl animate-pulse">🔮</span>
                  <span className="absolute inset-0 rounded-full border-4 border-sky-400/40 animate-spin" style={{ animationDuration: '3s' }} />
                  <span className="absolute -top-2 text-2xl animate-ping">⚡</span>
                </div>
                <div className="flex flex-col gap-1.5 w-full">
                  <h3 className="text-sm font-black text-sky-400 uppercase tracking-wider">
                    CANALIZANDO REFINO MÍSTICO...
                  </h3>
                  <div className="w-full h-2 bg-slate-950 border border-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-sky-500 to-emerald-400 transition-all duration-100"
                      style={{ width: `${refineProgress}%` }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4 py-2">
                <div className="w-20 h-20 rounded-full bg-sky-500/20 border-2 border-sky-400 flex items-center justify-center text-4xl shadow-xl shadow-sky-500/30 animate-bounce">
                  ✨
                </div>

                <div className="flex flex-col gap-1">
                  <h3 className="text-base font-black text-sky-300 uppercase tracking-wider">
                    Refino Avançado com Sucesso!
                  </h3>
                  <span className="text-xs font-bold text-slate-100 uppercase">
                    {refiningTarget.name}
                  </span>
                  <div className="flex items-center justify-center gap-2 text-xs font-black mt-1">
                    <span className="text-slate-400">+{refiningTarget.oldLvl}</span>
                    <span className="text-amber-400">➔</span>
                    <span className="text-emerald-400 font-extrabold text-sm">+{refiningTarget.newLvl} REFINO</span>
                  </div>
                </div>

                <button
                  onClick={() => setRefiningTarget(null)}
                  className="w-full py-2.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-sky-500/20"
                >
                  Concluir Refino
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
