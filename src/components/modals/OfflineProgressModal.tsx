import React from 'react';
import { Sparkles, Coins, Swords, Clock, Package, Award } from 'lucide-react';
import { allMaterials } from '../../data/gameData';

export interface OfflineRewardSummary {
  elapsedSeconds: number;
  stagesCleared: number;
  startFloor: number;
  endFloor: number;
  silverGained: number;
  goldGained: number;
  expGained: number;
  materialsGained: Record<string, number>;
}

interface OfflineProgressModalProps {
  summary: OfflineRewardSummary;
  onClose: () => void;
}

export const OfflineProgressModal: React.FC<OfflineProgressModalProps> = ({ summary, onClose }) => {
  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
    if (mins > 0) return `${mins}m ${secs}s`;
    return `${secs}s`;
  };

  const matEntries = Object.entries(summary.materialsGained).filter(([, qty]) => qty > 0);

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-[#080d1a] border-2 border-amber-500/60 rounded-2xl w-full max-w-lg p-6 flex flex-col gap-5 shadow-2xl shadow-amber-500/20 relative overflow-hidden">
        {/* Glowing background header effect */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-amber-500 via-sky-500 to-amber-500" />

        {/* Modal Header */}
        <div className="flex flex-col items-center text-center gap-1 mt-1">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-3xl shadow-lg shadow-amber-500/20 mb-1">
            🏛️
          </div>
          <h2 className="text-xl font-black text-amber-400 uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            Progresso em Segundo Plano
          </h2>
          <p className="text-xs text-slate-300 max-w-xs">
            Sua equipe continuou lutando e explorando as masmorras enquanto você esteve ausente!
          </p>
        </div>

        {/* Highlight Stats Cards Grid */}
        <div className="grid grid-cols-2 gap-3">
          {/* Time Away */}
          <div className="bg-[#040711] border border-slate-800 rounded-xl p-3 flex items-center gap-3">
            <div className="p-2 bg-sky-950/80 border border-sky-800/50 rounded-lg text-sky-400">
              <Clock className="w-5 h-5" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Tempo Ausente</span>
              <span className="text-sm font-black text-sky-300 truncate">{formatTime(summary.elapsedSeconds)}</span>
            </div>
          </div>

          {/* Stages Cleared */}
          <div className="bg-[#040711] border border-slate-800 rounded-xl p-3 flex items-center gap-3">
            <div className="p-2 bg-amber-950/80 border border-amber-800/50 rounded-lg text-amber-400">
              <Swords className="w-5 h-5" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Fases Vencidas</span>
              <span className="text-sm font-black text-amber-400 truncate">+{summary.stagesCleared} Fases</span>
            </div>
          </div>

          {/* Floor Progression */}
          <div className="bg-[#040711] border border-slate-800 rounded-xl p-3 flex items-center gap-3">
            <div className="p-2 bg-emerald-950/80 border border-emerald-800/50 rounded-lg text-emerald-400">
              <Award className="w-5 h-5" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Progresso de Andar</span>
              <span className="text-xs font-black text-emerald-300 truncate">
                Andar {summary.startFloor} → {summary.endFloor}
              </span>
            </div>
          </div>

          {/* EXP Gained */}
          <div className="bg-[#040711] border border-slate-800 rounded-xl p-3 flex items-center gap-3">
            <div className="p-2 bg-indigo-950/80 border border-indigo-800/50 rounded-lg text-indigo-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] font-bold text-slate-400 uppercase">EXP Por Herói</span>
              <span className="text-sm font-black text-indigo-300 truncate">+{summary.expGained.toLocaleString()} EXP</span>
            </div>
          </div>
        </div>

        {/* Currency Rewards */}
        <div className="bg-slate-950 border border-amber-500/30 rounded-xl p-3 flex items-center justify-around">
          <div className="flex items-center gap-2">
            <span className="text-xl">💎</span>
            <div className="flex flex-col">
              <span className="text-[9px] font-extrabold text-slate-400 uppercase">Prata Ganha</span>
              <span className="text-sm font-black text-sky-300">+{summary.silverGained.toLocaleString()}</span>
            </div>
          </div>
          <div className="w-[1px] h-8 bg-slate-800" />
          <div className="flex items-center gap-2">
            <Coins className="w-5 h-5 text-amber-400 shrink-0" />
            <div className="flex flex-col">
              <span className="text-[9px] font-extrabold text-slate-400 uppercase">Ouro Ganho</span>
              <span className="text-sm font-black text-amber-400">+{summary.goldGained}</span>
            </div>
          </div>
        </div>

        {/* Materials Collected (if any) */}
        {matEntries.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Package className="w-3.5 h-3.5" /> Materiais Coletados:
            </span>
            <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto bg-slate-950/60 p-2 rounded-xl border border-slate-800/80">
              {matEntries.map(([matId, qty]) => {
                const matDef = allMaterials.find((m) => m.id === matId);
                return (
                  <div
                    key={matId}
                    className="flex items-center gap-1.5 bg-slate-900 border border-slate-700/80 px-2 py-1 rounded-lg text-xs font-bold text-slate-200"
                  >
                    <span>{matDef?.icon || '📦'}</span>
                    <span>{matDef?.name || matId}</span>
                    <span className="text-amber-400 font-black">+{qty}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Collect Action Button */}
        <button
          onClick={onClose}
          className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-sm uppercase rounded-xl shadow-lg shadow-amber-500/20 transition-all cursor-pointer flex items-center justify-center gap-2 mt-1"
        >
          <Sparkles className="w-4 h-4 fill-current" />
          Coletar Recompensas
        </button>
      </div>
    </div>
  );
};
