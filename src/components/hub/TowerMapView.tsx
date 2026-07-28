import React from 'react';
import { useGame } from '../../context/GameContext';
import { Swords, Check, Flag, Lock } from 'lucide-react';

export const TowerMapView: React.FC = () => {
  const { hubTab, maxUnlockedFloor, isLoopMode, setIsLoopMode, selectFloorNode } = useGame();

  if (hubTab !== 'dungeon') return null;

  return (
    <div className="w-full h-full flex flex-col gap-4 overflow-hidden">
      {/* Top Header Bar */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 flex flex-wrap justify-between items-center gap-3 shrink-0 shadow-lg">
        <div className="flex flex-col">
          <h3 className="text-sm font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
            <Swords className="w-4 h-4 text-amber-400" />
            Mapa da Masmorra Obscura
          </h3>
          <span className="text-[11px] text-slate-400 mt-0.5">
            Explore as profundezas com cuidado. A morte na masmorra é definitiva!
          </span>
        </div>
      </div>

      {/* Tower Map Scroll Container */}
      <div className="flex-1 bg-slate-950/90 border border-slate-800 rounded-xl p-6 overflow-y-auto relative flex flex-col items-center">
        {/* Center Connecting Line */}
        <div className="absolute top-0 bottom-0 w-0.5 border-r-2 border-dashed border-slate-800 z-0" />

        {/* Node Rows 1..20 */}
        <div className="flex flex-col gap-6 w-full max-w-xl z-10 py-4">
          {Array.from({ length: 20 }, (_, i) => i + 1).map((floor) => {
            const isCleared = floor < maxUnlockedFloor;
            const isCurrent = floor === maxUnlockedFloor;
            const isLocked = floor > maxUnlockedFloor;
            const isLeftSide = floor % 2 === 1;
            const biome = floor <= 10 ? 'Campos Verdes' : 'Cavernas Sombrias';

            return (
              <div
                key={floor}
                className={`flex w-full ${isLeftSide ? 'justify-start' : 'justify-end'}`}
              >
                <button
                  onClick={() => !isLocked && selectFloorNode(floor)}
                  disabled={isLocked}
                  className={`w-64 p-3 rounded-xl border flex items-center justify-between text-left transition-all ${
                    isCurrent
                      ? 'bg-amber-950/40 border-amber-400 shadow-xl shadow-amber-500/20 scale-[1.03] cursor-pointer'
                      : isCleared
                      ? 'bg-slate-900/90 border-emerald-500/40 hover:border-emerald-400 cursor-pointer'
                      : 'bg-slate-950/60 border-slate-800/80 opacity-40 cursor-not-allowed'
                  }`}
                >
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-bold text-amber-300 truncate uppercase">
                      Andar {floor} - {biome}
                    </span>
                    <span className="text-[10px] text-amber-400 tracking-widest mt-0.5">
                      {'★'.repeat(Math.min(5, Math.ceil(floor / 4)))}
                    </span>
                  </div>

                  <div
                    className={`w-9 h-9 rounded-full border-2 flex items-center justify-center text-sm font-bold shrink-0 ${
                      isCleared
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                        : isCurrent
                        ? 'bg-amber-500/20 border-amber-400 text-amber-400 animate-pulse'
                        : 'bg-slate-900 border-slate-800 text-slate-600'
                    }`}
                  >
                    {isCleared ? (
                      <Check className="w-4 h-4 stroke-[3]" />
                    ) : isCurrent ? (
                      <Flag className="w-4 h-4" />
                    ) : (
                      <Lock className="w-4 h-4" />
                    )}
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
