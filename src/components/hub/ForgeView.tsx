import React, { useState } from 'react';
import { useGame } from '../../context/GameContext';
import { equipmentDB, allMaterials, equipTypeNames, equipTypeIcons, rarityNames } from '../../data/gameData';
import { Hammer } from 'lucide-react';

export const ForgeView: React.FC = () => {
  const { hubTab, playerSilver, playerInventory, craftEquipById } = useGame();
  const [typeFilter, setTypeFilter] = useState('all');
  const [rarityFilter, setRarityFilter] = useState('all');
  const [craftableOnly, setCraftableOnly] = useState(false);
  const [forgingItem, setForgingItem] = useState<typeof equipmentDB[0] | null>(null);
  const [forgeProgress, setForgeProgress] = useState(0);

  React.useEffect(() => {
    if (forgingItem) {
      const interval = setInterval(() => {
        setForgeProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 12;
        });
      }, 100);

      return () => clearInterval(interval);
    }
  }, [forgingItem]);

  const filteredEquipments = equipmentDB.filter((eq) => {
    if (typeFilter !== 'all' && eq.type !== Number(typeFilter)) return false;
    if (rarityFilter !== 'all' && eq.rarity !== Number(rarityFilter)) return false;

    if (craftableOnly) {
      if (playerSilver < eq.cost) return false;
      for (const mat in eq.req) {
        if ((playerInventory.materials[mat] || 0) < eq.req[mat]) return false;
      }
    }
    return true;
  });

  const handleCraft = (id: string) => {
    const equipObj = equipmentDB.find((e) => e.id === id);
    if (!equipObj) return;

    const success = craftEquipById(id);
    if (success) {
      setForgingItem(equipObj);
      setForgeProgress(0);
    } else {
      alert('Recursos insuficientes para forjar este equipamento!');
    }
  };

  const getRarityCardStyles = (rarity: number) => {
    switch (rarity) {
      case 2: // Incomum
        return {
          card: 'bg-[#05110d]/90 border-emerald-600/60 hover:border-emerald-400 shadow-emerald-950/30',
          badge: 'text-emerald-400',
          iconBg: 'bg-emerald-950/60 border-emerald-700/50 text-emerald-400',
        };
      case 3: // Raro
        return {
          card: 'bg-[#050c18]/90 border-blue-500/60 hover:border-blue-400 shadow-blue-950/30',
          badge: 'text-blue-400',
          iconBg: 'bg-blue-950/60 border-blue-700/50 text-blue-400',
        };
      case 4: // Épico
        return {
          card: 'bg-[#0d0518]/90 border-purple-500/60 hover:border-purple-400 shadow-purple-950/30',
          badge: 'text-purple-400',
          iconBg: 'bg-purple-950/60 border-purple-700/50 text-purple-400',
        };
      case 5: // Lendário
        return {
          card: 'bg-[#180e05]/90 border-amber-500/70 hover:border-amber-400 shadow-amber-950/40',
          badge: 'text-amber-400',
          iconBg: 'bg-amber-950/60 border-amber-600/50 text-amber-400',
        };
      case 6: // Relíquia
        return {
          card: 'bg-[#180509]/90 border-rose-500/70 hover:border-rose-400 shadow-rose-950/40',
          badge: 'text-rose-400',
          iconBg: 'bg-rose-950/60 border-rose-600/50 text-rose-400',
        };
      default: // Comum (1)
        return {
          card: 'bg-[#080d1a]/80 border-slate-800 hover:border-slate-600 shadow-slate-950/20',
          badge: 'text-slate-400',
          iconBg: 'bg-slate-900 border-slate-800 text-slate-300',
        };
    }
  };

  if (hubTab !== 'forge') return null;

  return (
    <div className="w-full h-full flex flex-col gap-4 overflow-y-auto pr-1">
      {/* Header */}
      <div className="border-b border-slate-800/80 pb-3 flex flex-wrap justify-between items-center gap-2 shrink-0">
        <div className="flex flex-col">
          <h2 className="text-lg font-black text-slate-100 uppercase tracking-wider flex items-center gap-2">
            <Hammer className="w-5 h-5 text-amber-400" />
            FORJA DE EQUIPAMENTOS
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Crie armas, armaduras e relíquias de todas as raridades (Todos saem no Refino 1).
          </p>
        </div>

        <label className="flex items-center gap-2 text-xs font-bold text-slate-300 uppercase cursor-pointer">
          <input
            type="checkbox"
            checked={craftableOnly}
            onChange={(e) => setCraftableOnly(e.target.checked)}
            className="accent-amber-500 w-4 h-4 rounded cursor-pointer"
          />
          <span>APENAS FABRICÁVEIS</span>
        </label>
      </div>

      {/* Controls Bar */}
      <div className="bg-[#080d1a] border border-slate-800/80 p-3 rounded-xl flex flex-wrap justify-between items-center gap-3 shrink-0">
        {/* Rarity Pill Buttons */}
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'TODOS' },
            { id: '1', label: '⚪ COMUM' },
            { id: '2', label: '🟢 INCOMUM' },
            { id: '3', label: '🔵 RARO' },
            { id: '4', label: '🟣 ÉPICO' },
            { id: '5', label: '🟠 LENDÁRIO' },
            { id: '6', label: '⭐ RELÍQUIA' },
          ].map((r) => (
            <button
              key={r.id}
              onClick={() => setRarityFilter(r.id)}
              className={`px-3 py-1.5 rounded-full text-[10px] font-extrabold uppercase transition-all cursor-pointer ${
                rarityFilter === r.id
                  ? 'bg-amber-500/20 border border-amber-400 text-amber-300 shadow-sm'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="bg-slate-900 border border-slate-700 text-slate-200 text-xs font-bold py-1.5 px-3 rounded-lg outline-none cursor-pointer"
        >
          <option value="all">Todos os Tipos</option>
          <option value="0">Armas</option>
          <option value="1">Escudos</option>
          <option value="2">Capacetes</option>
          <option value="3">Peitorais</option>
          <option value="4">Calças</option>
          <option value="5">Botas</option>
          <option value="6">Capas</option>
          <option value="7">Colares</option>
          <option value="8">Anéis</option>
        </select>
      </div>

      {/* Equipment Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
        {filteredEquipments.map((eq) => {
          let canCraft = true;

          // Material checks
          const matEntries = Object.entries(eq.req);
          for (const [mat, need] of matEntries) {
            const has = playerInventory.materials[mat] || 0;
            if (has < need) canCraft = false;
          }

          if (playerSilver < eq.cost) canCraft = false;

          const styles = getRarityCardStyles(eq.rarity);

          return (
            <div
              key={eq.id}
              className={`border rounded-2xl p-4 flex flex-col justify-between gap-3.5 transition-all shadow-lg ${styles.card}`}
            >
              <div className="flex flex-col gap-3">
                {/* Header */}
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl border flex items-center justify-center text-xl shrink-0 ${styles.iconBg}`}>
                    {equipTypeIcons[eq.type] || '🛡️'}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-black text-slate-100 uppercase truncate">
                      {eq.name}
                    </span>
                    <span className={`text-[9px] font-extrabold uppercase tracking-wider ${styles.badge}`}>
                      {rarityNames[eq.rarity]} • {equipTypeNames[eq.type]} • REFINO 1
                    </span>
                  </div>
                </div>

                {/* Stats */}
                <div className="bg-[#030610]/90 border border-slate-800/80 p-2 rounded-xl flex flex-wrap gap-2 text-[10px] font-black">
                  {eq.stats.atk && <span className="text-rose-400">⚔️ ATK +{eq.stats.atk}</span>}
                  {eq.stats.def && <span className="text-sky-400">🛡️ DEF +{eq.stats.def}</span>}
                  {eq.stats.hp && <span className="text-emerald-400">❤️ HP +{eq.stats.hp}</span>}
                </div>

                {/* Required Materials */}
                <div className="flex flex-col gap-1.5 border-t border-slate-800/80 pt-2.5">
                  <span className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider">
                    MATERIAIS NECESSÁRIOS:
                  </span>

                  {matEntries.map(([matId, need]) => {
                    const matObj = allMaterials.find((m) => m.id === matId);
                    const has = playerInventory.materials[matId] || 0;
                    const reqNeed = Number(need);
                    const pct = Math.min(100, (has / reqNeed) * 100);
                    const isEnough = has >= reqNeed;

                    return (
                      <div key={matId} className="flex flex-col gap-1 text-[10px]">
                        <div className="flex justify-between font-extrabold">
                          <span className="text-slate-300 truncate">
                            {matObj ? matObj.name : matId}
                          </span>
                          <span className={isEnough ? 'text-emerald-400' : 'text-rose-400'}>
                            {has} / {need}
                          </span>
                        </div>
                        <div className="w-full h-1 bg-slate-950 border border-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${isEnough ? 'bg-emerald-400' : 'bg-rose-500'}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}

                  {/* Silver Cost */}
                  <div className="flex flex-col gap-0.5 text-[10px] pt-1">
                    <div className="flex justify-between font-extrabold">
                      <span className="text-slate-400">🥈 Prata</span>
                      <span className={playerSilver >= eq.cost ? 'text-emerald-400' : 'text-rose-400'}>
                        {playerSilver} / {eq.cost}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleCraft(eq.id)}
                disabled={!canCraft}
                className={`w-full py-2.5 rounded-xl font-extrabold text-xs uppercase tracking-wider transition-all ${
                  canCraft
                    ? 'bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-500/60 text-emerald-300 shadow-md shadow-emerald-500/10'
                    : 'bg-slate-900/60 border border-slate-800/80 text-slate-600 cursor-not-allowed'
                }`}
              >
                FORJAR ITEM
              </button>
            </div>
          );
        })}
      </div>

      {/* FORGE ANIMATION MODAL */}
      {forgingItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-slate-900 border border-amber-500/40 rounded-2xl p-6 shadow-2xl flex flex-col items-center gap-5 text-center">
            {forgeProgress < 100 ? (
              <div className="flex flex-col items-center gap-4 py-4">
                <div className="relative w-28 h-28 flex items-center justify-center">
                  <span className="text-6xl animate-bounce">⚒️</span>
                  <span className="absolute -top-1 -right-1 text-3xl animate-ping">💥</span>
                  <span className="absolute -bottom-2 text-2xl animate-pulse">🔥</span>
                </div>
                <div className="flex flex-col gap-1.5 w-full">
                  <h3 className="text-sm font-black text-amber-400 uppercase tracking-wider">
                    FORJANDO EQUIPAMENTO...
                  </h3>
                  <div className="w-full h-2 bg-slate-950 border border-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-100"
                      style={{ width: `${forgeProgress}%` }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4 py-2">
                <div className="w-20 h-20 rounded-2xl bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center text-4xl shadow-xl shadow-amber-500/30">
                  {equipTypeIcons[forgingItem.type] || '🛡️'}
                </div>

                <div className="flex flex-col gap-1">
                  <h3 className="text-base font-black text-amber-400 uppercase tracking-wider">
                    Equipamento Forjado!
                  </h3>
                  <span className="text-xs font-bold text-slate-100 uppercase">
                    {forgingItem.name} (+1 Refino)
                  </span>
                  <div className="flex justify-center gap-2 mt-1 bg-slate-950 border border-slate-800 p-2 rounded-xl text-[11px] font-bold">
                    {forgingItem.stats.atk && <span className="text-rose-400">⚔️ ATK +{forgingItem.stats.atk}</span>}
                    {forgingItem.stats.def && <span className="text-sky-400">🛡️ DEF +{forgingItem.stats.def}</span>}
                    {forgingItem.stats.hp && <span className="text-emerald-400">❤️ HP +{forgingItem.stats.hp}</span>}
                  </div>
                </div>

                <button
                  onClick={() => setForgingItem(null)}
                  className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-amber-500/20"
                >
                  Guardar na Mochila
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
