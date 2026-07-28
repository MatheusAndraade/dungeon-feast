import React from 'react';
import { useGame } from '../../context/GameContext';
import { HubTabType } from '../../types/game';
import {
  Tent,
  ScrollText,
  Backpack,
  UtensilsCrossed,
  Hammer,
  Sparkles,
  Swords,
  LogOut,
  Shield,
  Coins,
  Gem,
} from 'lucide-react';

interface HubLayoutProps {
  children: React.ReactNode;
}

export const HubLayout: React.FC<HubLayoutProps> = ({ children }) => {
  const {
    screen,
    hubTab,
    setHubTab,
    saveName,
    saveIcon,
    playerSilver,
    playerGold,
    returnToTitle,
  } = useGame();

  if (screen !== 'hub') return null;

  const navItems: { id: HubTabType; label: string; icon: React.ReactNode }[] = [
    { id: 'camp', label: 'Acampamento', icon: <Tent className="w-5 h-5 text-amber-400" /> },
    { id: 'recruit', label: 'Recrutar', icon: <ScrollText className="w-5 h-5 text-amber-400" /> },
    { id: 'inventory', label: 'Mochila', icon: <Backpack className="w-5 h-5 text-amber-400" /> },
    { id: 'cook', label: 'Cozinhar', icon: <UtensilsCrossed className="w-5 h-5 text-amber-400" /> },
    { id: 'forge', label: 'Forjar', icon: <Hammer className="w-5 h-5 text-amber-400" /> },
    { id: 'refine', label: 'Refinar', icon: <Sparkles className="w-5 h-5 text-amber-400" /> },
  ];

  return (
    <div className="w-screen h-screen bg-slate-950 text-slate-100 flex p-3 md:p-5 gap-3 md:gap-5 font-mono select-none overflow-hidden">
      {/* Side Navigation Bar */}
      <aside className="w-64 md:w-72 lg:w-80 bg-slate-900/95 border border-slate-800 rounded-2xl p-4 md:p-5 flex flex-col gap-4 shrink-0 shadow-2xl">
        {/* Save Status Header Box */}
        <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-3.5 flex flex-col gap-3">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-xl shrink-0">
              {saveIcon || '🛡️'}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm md:text-base font-extrabold text-amber-300 truncate uppercase">
                {saveName}
              </span>
              <span className="text-xs text-emerald-400 flex items-center gap-1.5 font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Pronto pra Batalha
              </span>
            </div>
          </div>

          {/* Currencies Grid */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-2 text-center flex flex-col items-center justify-center">
              <span className="text-xs text-slate-400 flex items-center gap-1 uppercase font-semibold">
                <Gem className="w-3.5 h-3.5 text-slate-300" /> Prata
              </span>
              <span className="text-sm md:text-base font-black text-slate-100">{playerSilver}</span>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-2 text-center flex flex-col items-center justify-center">
              <span className="text-xs text-slate-400 flex items-center gap-1 uppercase font-semibold">
                <Coins className="w-3.5 h-3.5 text-amber-400" /> Ouro
              </span>
              <span className="text-sm md:text-base font-black text-amber-400">{playerGold}</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex flex-col gap-2">
          {navItems.map((item) => {
            const isActive = hubTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setHubTab(item.id)}
                className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs md:text-sm font-extrabold uppercase tracking-wider transition-all text-left ${
                  isActive
                    ? 'bg-amber-500/20 border border-amber-500/50 text-amber-300 shadow-md shadow-amber-500/10'
                    : 'bg-slate-950/50 hover:bg-slate-800/80 border border-slate-800/50 text-slate-300 hover:text-slate-100'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Play / Dungeon Tower Button */}
        <button
          onClick={() => setHubTab('dungeon')}
          className={`mt-auto flex items-center justify-center gap-3 py-4 px-5 rounded-xl text-base font-black uppercase tracking-widest transition-all ${
            hubTab === 'dungeon'
              ? 'bg-gradient-to-r from-amber-400 to-amber-600 text-slate-950 shadow-xl shadow-amber-500/30 scale-[1.02]'
              : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-lg shadow-amber-500/20 active:translate-y-0.5'
          }`}
        >
          <Swords className="w-6 h-6 fill-slate-950" />
          <span>JOGAR</span>
        </button>

        {/* Exit Button */}
        <button
          onClick={returnToTitle}
          className="flex items-center justify-center gap-2 py-2.5 px-3 bg-rose-950/30 hover:bg-rose-950/60 border border-rose-800/40 text-rose-300 text-xs font-bold uppercase rounded-xl transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span>Sair para o Menu</span>
        </button>
      </aside>

      {/* Main Hub Content Panel */}
      <main className="flex-1 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 md:p-6 overflow-hidden flex flex-col shadow-2xl relative">
        {children}
      </main>
    </div>
  );
};
