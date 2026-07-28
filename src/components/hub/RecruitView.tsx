import React, { useState, useEffect } from 'react';
import { useGame } from '../../context/GameContext';
import { ScrollText, Coins, Sparkles, Check, Flame, ShieldAlert, Award, Compass } from 'lucide-react';

interface RecruitedItem {
  id?: number;
  name: string;
  sub?: string;
  race?: string;
  charClass?: string;
  stars: number;
  icon: string;
  hp?: number;
  atk?: number;
  def?: number;
}

export const RecruitView: React.FC = () => {
  const { hubTab, playerGold, performRecruitment } = useGame();

  // Summoning states
  const [summonStage, setSummonStage] = useState<'idle' | 'charging' | 'complete'>('idle');
  const [chargeProgress, setChargeProgress] = useState(0);
  const [recruitedList, setRecruitedList] = useState<RecruitedItem[]>([]);

  // Charge bar animation effect
  useEffect(() => {
    if (summonStage === 'charging') {
      const interval = setInterval(() => {
        setChargeProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setTimeout(() => {
              setSummonStage('complete');
            }, 300);
            return 100;
          }
          return prev + 10;
        });
      }, 40);

      return () => clearInterval(interval);
    }
  }, [summonStage]);

  const handleRecruit = (count: number) => {
    const list = performRecruitment(count);
    if (list.length > 0) {
      setRecruitedList(list);
      setChargeProgress(0);
      setSummonStage('charging');
    } else {
      alert('Ouro insuficiente para recrutar!');
    }
  };

  if (hubTab !== 'recruit') return null;

  const handleFinishRecruit = () => {
    setSummonStage('idle');
    setRecruitedList([]);
  };

  const getRarityGlow = (stars: number) => {
    switch (stars) {
      case 5:
        return {
          border: 'border-amber-400 bg-amber-950/60 shadow-2xl shadow-amber-500/40 animate-pulse',
          text: 'text-amber-300 font-black',
          badge: 'bg-gradient-to-r from-amber-500 to-yellow-300 text-slate-950 font-black',
          label: 'LENDÁRIO! 🌟',
        };
      case 4:
        return {
          border: 'border-purple-500 bg-purple-950/40 shadow-xl shadow-purple-500/30',
          text: 'text-purple-300 font-extrabold',
          badge: 'bg-purple-600 text-slate-100 font-bold',
          label: 'ÉPICO! ✨',
        };
      case 3:
        return {
          border: 'border-sky-500 bg-sky-950/40 shadow-lg shadow-sky-500/20',
          text: 'text-sky-300 font-bold',
          badge: 'bg-sky-600 text-slate-100 font-bold',
          label: 'RARO',
        };
      case 2:
        return {
          border: 'border-emerald-500 bg-emerald-950/30',
          text: 'text-emerald-300 font-bold',
          badge: 'bg-emerald-700 text-slate-100 font-semibold',
          label: 'INCOMUM',
        };
      default:
        return {
          border: 'border-slate-800 bg-slate-900/90',
          text: 'text-slate-300 font-semibold',
          badge: 'bg-slate-800 text-slate-400 font-medium',
          label: 'COMUM',
        };
    }
  };

  return (
    <div className="w-full h-full flex flex-col gap-5 overflow-y-auto pr-1">
      {/* Main Grid: Summon Options + Odds Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left 2 Columns: Recruitment Summon Options */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between shadow-2xl">
            {/* Ambient Background Aura */}
            <div className="absolute -top-12 -left-12 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Banner Top Title */}
            <div className="flex items-center gap-4 mb-6 relative z-10 border-b border-slate-800/80 pb-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-3xl shadow-lg shadow-amber-500/20 shrink-0">
                📜
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> MURAL DE RECRUTAMENTO
                </span>
                <p className="text-xs text-slate-400 mt-1">
                  Invoque novos aventureiros. Novos recrutas entram imediatamente no seu acampamento.
                </p>
              </div>
            </div>

            {/* Summon Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 relative z-10">
              {[
                { count: 1, cost: 10, label: 'Invocação Simples', icon: '🗡️', badge: '1 AVENTUREIRO' },
                { count: 5, cost: 50, label: 'Esquadrão Rápido', icon: '🛡️', badge: '5 AVENTUREIROS' },
                { count: 10, cost: 100, label: 'Invocação Lendária', icon: '👑', badge: '10 AVENTUREIROS • BÔNUS' },
              ].map(({ count, cost, label, icon, badge }) => {
                const canAfford = playerGold >= cost;

                return (
                  <div
                    key={count}
                    className={`bg-slate-900/90 border rounded-xl p-4 flex flex-col justify-between items-center text-center transition-all relative group shadow-lg ${
                      canAfford && summonStage === 'idle'
                        ? 'border-slate-700/80 hover:border-amber-400/80 hover:bg-slate-800/90 hover:scale-[1.02]'
                        : 'border-slate-800/60 opacity-50'
                    }`}
                  >
                    {/* Top Pill Badge */}
                    <span className="text-[9px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider bg-slate-950 border border-slate-800 text-amber-400 mb-2">
                      {badge}
                    </span>

                    <div className="text-3xl my-2 group-hover:scale-110 transition-transform">{icon}</div>

                    <span className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-1">
                      {label}
                    </span>

                    <div className="flex items-center gap-1 text-xs font-black text-amber-400 mb-3 bg-amber-950/40 border border-amber-500/30 px-2.5 py-1 rounded-lg">
                      <Coins className="w-3.5 h-3.5" />
                      <span>{cost} Ouro</span>
                    </div>

                    <button
                      onClick={() => handleRecruit(count)}
                      disabled={!canAfford || summonStage !== 'idle'}
                      className={`w-full py-2 px-3 rounded-lg font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md ${
                        canAfford && summonStage === 'idle'
                          ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20 active:scale-95'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Recrutar {count}x</span>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Tip Footer */}
            <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center gap-2 text-xs text-slate-400 relative z-10">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                <strong>Dica:</strong> Invocações de 10x garantem maior probabilidade de aventureiros de 4 e 5 estrelas!
              </span>
            </div>
          </div>
        </div>

        {/* Right 1 Column: Rarity Odds & Info Panel */}
        <div className="flex flex-col gap-4">
          <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-5 flex flex-col gap-3.5 shadow-xl">
            <h3 className="text-xs font-extrabold text-amber-400 uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" />
              Probabilidades de Invocação
            </h3>

            <div className="flex flex-col gap-2 text-xs">
              {[
                { stars: 1, label: 'Comum', chance: '72%', color: 'text-slate-300 bg-slate-900 border-slate-800', icon: '⚪' },
                { stars: 2, label: 'Incomum', chance: '20%', color: 'text-emerald-300 bg-emerald-950/30 border-emerald-500/30', icon: '🟢' },
                { stars: 3, label: 'Raro', chance: '6.5%', color: 'text-sky-300 bg-sky-950/40 border-sky-500/40', icon: '🔹' },
                { stars: 4, label: 'Épico', chance: '1.3%', color: 'text-purple-300 bg-purple-950/40 border-purple-500/40', icon: '✨' },
                { stars: 5, label: 'Lendário', chance: '0.2%', color: 'text-amber-300 bg-amber-950/40 border-amber-500/40', icon: '🌟' },
              ].map(({ stars, label, chance, color, icon }) => (
                <div
                  key={stars}
                  className={`flex justify-between items-center p-2.5 rounded-xl border ${color}`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm">{icon}</span>
                    <div className="flex flex-col">
                      <span className="font-extrabold uppercase text-[11px]">{label}</span>
                      <span className="text-[10px] text-amber-400">{'★'.repeat(stars)}</span>
                    </div>
                  </div>
                  <span className="font-black text-xs uppercase">{chance}</span>
                </div>
              ))}
            </div>

            <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl flex items-start gap-2.5 text-[11px] text-slate-400">
              <Compass className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              <span>
                Todos os aventureiros recrutados podem ser evoluídos, equipados com relíquias forjadas e colocados na sua formação de combate.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* SUMMON ANIMATION MODAL */}
      {summonStage !== 'idle' && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-4">
          {/* CHARGING STAGE */}
          {summonStage === 'charging' && (
            <div className="flex flex-col items-center gap-6 max-w-md text-center">
              <div className="relative w-36 h-36 flex items-center justify-center">
                {/* Rotating Magic Circle Rings */}
                <div className="absolute inset-0 rounded-full border-4 border-dashed border-amber-400/60 animate-spin" style={{ animationDuration: '6s' }} />
                <div className="absolute inset-2 rounded-full border-2 border-dashed border-sky-400/40 animate-spin" style={{ animationDuration: '4s', animationDirection: 'reverse' }} />
                <div className="w-24 h-24 rounded-full bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center text-4xl shadow-2xl shadow-amber-500/50 animate-pulse">
                  🔮
                </div>
              </div>

              <div className="flex flex-col gap-2 w-full">
                <h3 className="text-lg font-black text-amber-400 uppercase tracking-widest animate-pulse">
                  CONVOCANDO PORTAL MÍSTICO...
                </h3>
                <div className="w-full h-2.5 bg-slate-900 border border-slate-700 rounded-full overflow-hidden p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 rounded-full transition-all duration-75 shadow-lg shadow-amber-500/50"
                    style={{ width: `${chargeProgress}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* REVEALED HEROES STAGE */}
          {summonStage === 'complete' && (
            <div className="w-full max-w-2xl bg-slate-900/95 border border-amber-500/50 rounded-2xl p-6 shadow-2xl flex flex-col items-center justify-center gap-5 my-auto">
              <div className="flex flex-col items-center justify-center w-full border-b border-slate-800 pb-3 text-center">
                <h3 className="text-lg font-black text-amber-400 uppercase tracking-widest flex items-center justify-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400 animate-spin" />
                  Aventureiros Recrutados!
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Seus novos aliados já foram adicionados ao seu Acampamento.
                </p>
              </div>

              {/* Centered Cards Grid */}
              <div className="flex flex-wrap items-center justify-center gap-3.5 w-full max-h-[60vh] overflow-y-auto p-2">
                {recruitedList.map((hero, idx) => {
                  const glow = getRarityGlow(hero.stars);

                  return (
                    <div
                      key={idx}
                      className={`w-36 min-h-[190px] rounded-xl border-2 p-3 flex flex-col items-center justify-between text-center transition-all shadow-xl animate-fade-in ${glow.border}`}
                    >
                      <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${glow.badge}`}>
                        {glow.label}
                      </span>

                      <div className="w-12 h-12 rounded-full bg-slate-950/80 border border-slate-700/80 flex items-center justify-center text-2xl my-2 shadow-inner">
                        {hero.icon}
                      </div>

                      <div className="flex flex-col items-center gap-0.5 w-full min-w-0">
                        <span className={`text-xs font-black uppercase truncate max-w-full ${glow.text}`}>
                          {hero.name}
                        </span>
                        <span className="text-[10px] font-bold text-slate-300 truncate max-w-full">
                          {hero.charClass || 'Guerreiro'}
                        </span>
                        <span className="text-[10px] text-amber-400 font-bold tracking-widest my-0.5">
                          {'★'.repeat(hero.stars || 1)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                onClick={handleFinishRecruit}
                className="w-full max-w-sm py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-amber-500/30 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Receber Aventureiros</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
