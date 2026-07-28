import React from 'react';
import { allMaterials } from '../../data/gameData';
import { Package, Check } from 'lucide-react';

interface LootModalProps {
  lootItems: { id: string; qty: number }[];
  onCollect: () => void;
}

export const LootModal: React.FC<LootModalProps> = ({ lootItems, onCollect }) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-sm bg-slate-900 border border-amber-500/40 rounded-2xl p-6 shadow-2xl flex flex-col items-center gap-5 text-center">
        <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-3xl shadow-lg shadow-amber-500/10">
          🎒
        </div>

        <div className="flex flex-col">
          <h3 className="text-base font-bold text-amber-400 uppercase tracking-wider flex items-center justify-center gap-2">
            <Package className="w-5 h-5 text-amber-400" />
            Bolsa de Espólios
          </h3>
          <span className="text-xs text-slate-400 mt-1">
            Recompensas obtidas na vitória!
          </span>
        </div>

        <div className="flex flex-wrap justify-center gap-2 w-full max-h-48 overflow-y-auto">
          {lootItems.length > 0 ? (
            lootItems.map((item) => {
              const mat = allMaterials.find((m) => m.id === item.id);
              return (
                <div
                  key={item.id}
                  className="bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl flex items-center gap-2 text-xs font-bold text-slate-200"
                >
                  <span className="text-base">{mat ? mat.icon : '📦'}</span>
                  <span>{mat ? mat.name : item.id}</span>
                  <span className="text-amber-400">x{item.qty}</span>
                </div>
              );
            })
          ) : (
            <div className="text-xs text-slate-500 font-bold uppercase py-2">
              Nenhum item adicional recolhido.
            </div>
          )}
        </div>

        <button
          onClick={onCollect}
          className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
        >
          <Check className="w-4 h-4 stroke-[3]" />
          <span>Recolher Espólios</span>
        </button>
      </div>
    </div>
  );
};
