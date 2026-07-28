import React, { useState, useEffect } from 'react';
import { useGame } from '../../context/GameContext';
import { cookingRecipes, allMaterials, rarityNames } from '../../data/gameData';
import { UtensilsCrossed, Sparkles } from 'lucide-react';

export const CookingView: React.FC = () => {
  const { hubTab, playerInventory, activeBuffs, cookRecipeById } = useGame();
  const [craftableOnly, setCraftableOnly] = useState(false);
  const [rarityFilter, setRarityFilter] = useState('all');
  const [cookingRecipe, setCookingRecipe] = useState<typeof cookingRecipes[0] | null>(null);
  const [cookProgress, setCookProgress] = useState(0);

  useEffect(() => {
    if (cookingRecipe) {
      const interval = setInterval(() => {
        setCookProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 10;
        });
      }, 120);

      return () => clearInterval(interval);
    }
  }, [cookingRecipe]);

  const filteredRecipes = cookingRecipes.filter((recipe) => {
    if (rarityFilter !== 'all' && recipe.rarity !== Number(rarityFilter)) {
      return false;
    }
    if (craftableOnly) {
      for (const mat in recipe.req) {
        const available = playerInventory.materials[mat] || 0;
        if (available < recipe.req[mat]) return false;
      }
    }
    return true;
  });

  const activeRecipe = activeBuffs
    ? cookingRecipes.find((r) => r.id === activeBuffs.recipeId)
    : null;

  const handleCook = (id: string) => {
    const recipeObj = cookingRecipes.find((r) => r.id === id);
    if (!recipeObj) return;

    const success = cookRecipeById(id);
    if (success) {
      setCookingRecipe(recipeObj);
      setCookProgress(0);
    } else {
      alert('Materiais insuficientes para cozinhar esta receita!');
    }
  };

  const getRarityCardStyles = (rarity: number) => {
    switch (rarity) {
      case 2: // Incomum
        return {
          card: 'bg-[#05110d]/90 border-emerald-600/60 hover:border-emerald-400 shadow-emerald-950/30',
          badge: 'text-emerald-400',
        };
      case 3: // Raro
        return {
          card: 'bg-[#050c18]/90 border-blue-500/60 hover:border-blue-400 shadow-blue-950/30',
          badge: 'text-blue-400',
        };
      case 4: // Épico
        return {
          card: 'bg-[#0d0518]/90 border-purple-500/60 hover:border-purple-400 shadow-purple-950/30',
          badge: 'text-purple-400',
        };
      case 5: // Lendário
        return {
          card: 'bg-[#180e05]/90 border-amber-500/70 hover:border-amber-400 shadow-amber-950/40',
          badge: 'text-amber-400',
        };
      case 6: // Relíquia
        return {
          card: 'bg-[#180509]/90 border-rose-500/70 hover:border-rose-400 shadow-rose-950/40',
          badge: 'text-rose-400',
        };
      default: // Comum (1)
        return {
          card: 'bg-[#080d1a]/80 border-slate-800 hover:border-slate-600 shadow-slate-950/20',
          badge: 'text-slate-400',
        };
    }
  };

  if (hubTab !== 'cook') return null;

  return (
    <div className="w-full h-full flex flex-col gap-4 overflow-y-auto pr-1">
      {/* Header */}
      <div className="border-b border-slate-800/80 pb-3 flex flex-wrap justify-between items-center gap-2 shrink-0">
        <div className="flex flex-col">
          <h2 className="text-lg font-black text-slate-100 uppercase tracking-wider flex items-center gap-2">
            <UtensilsCrossed className="w-5 h-5 text-amber-400" />
            COZINHA DA MASMORRA
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Prepare pratos elaborados para conceder bônus poderosos na próxima expedição.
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

      {/* Active Buff Banner */}
      {activeRecipe && (
        <div className="bg-emerald-950/30 border border-emerald-500/50 rounded-xl p-3 flex items-center justify-between shrink-0 shadow-lg">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            <span className="text-xs font-bold text-emerald-300 uppercase">
              Buff Ativo: {activeRecipe.icon} {activeRecipe.name} ({activeRecipe.desc})
            </span>
          </div>
          <span className="text-[10px] font-bold text-emerald-400 uppercase bg-emerald-500/20 px-2 py-0.5 rounded">
            Aplicado na Próxima Batalha
          </span>
        </div>
      )}

      {/* Controls Bar */}
      <div className="bg-[#080d1a] border border-slate-800/80 p-3 rounded-xl flex flex-wrap justify-between items-center gap-3 shrink-0">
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
      </div>

      {/* Recipes Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
        {filteredRecipes.map((recipe) => {
          let canCook = true;
          const reqs = Object.entries(recipe.req);

          for (const [mat, need] of reqs) {
            const available = playerInventory.materials[mat] || 0;
            if (available < need) canCook = false;
          }

          const styles = getRarityCardStyles(recipe.rarity);

          return (
            <div
              key={recipe.id}
              className={`border rounded-2xl p-4 flex flex-col justify-between gap-3.5 transition-all shadow-lg ${styles.card}`}
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center gap-3">
                  <span className="text-3xl shrink-0">{recipe.icon}</span>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-black text-slate-100 uppercase truncate">
                      {recipe.name}
                    </span>
                    <span className={`text-[9px] font-extrabold uppercase tracking-wider ${styles.badge}`}>
                      Raridade: {rarityNames[recipe.rarity]}
                    </span>
                  </div>
                </div>

                <p className="text-[11px] font-extrabold text-amber-300 bg-amber-500/10 border border-amber-500/20 p-2 rounded-xl">
                  {recipe.desc}
                </p>

                {/* Material requirements */}
                <div className="flex flex-col gap-1 border-t border-slate-800/80 pt-2">
                  <span className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider">
                    INGREDIENTES:
                  </span>
                  {reqs.map(([matId, need]) => {
                    const matObj = allMaterials.find((m) => m.id === matId);
                    const has = playerInventory.materials[matId] || 0;
                    const isEnough = has >= need;
                    return (
                      <div
                        key={matId}
                        className="flex justify-between items-center text-[10px] font-extrabold"
                      >
                        <span className="text-slate-300 truncate">
                          {matObj ? matObj.name : matId}
                        </span>
                        <span
                          className={isEnough ? 'text-emerald-400' : 'text-rose-400'}
                        >
                          {has} / {need}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                onClick={() => handleCook(recipe.id)}
                disabled={!canCook}
                className={`w-full py-2.5 rounded-xl font-extrabold text-xs uppercase tracking-wider transition-all ${
                  canCook
                    ? 'bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-500/60 text-emerald-300 shadow-md shadow-emerald-500/10'
                    : 'bg-slate-900/60 border border-slate-800/80 text-slate-600 cursor-not-allowed'
                }`}
              >
                COZINHAR
              </button>
            </div>
          );
        })}
      </div>

      {/* COOKING ANIMATION MODAL */}
      {cookingRecipe && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-slate-900 border border-amber-500/40 rounded-2xl p-6 shadow-2xl flex flex-col items-center gap-5 text-center">
            {cookProgress < 100 ? (
              <div className="flex flex-col items-center gap-4 py-4">
                <div className="relative w-24 h-24 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border-4 border-amber-500/30 animate-ping" />
                  <span className="text-6xl animate-bounce">🍲</span>
                  <span className="absolute -bottom-2 text-2xl animate-pulse">🔥</span>
                </div>
                <div className="flex flex-col gap-1.5 w-full">
                  <h3 className="text-sm font-black text-amber-400 uppercase tracking-wider">
                    PREPARANDO REFEIÇÃO...
                  </h3>
                  <div className="w-full h-2 bg-slate-950 border border-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-400 transition-all duration-100"
                      style={{ width: `${cookProgress}%` }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4 py-2 animate-fade-in">
                <div className="w-20 h-20 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-4xl shadow-xl shadow-emerald-500/30">
                  {cookingRecipe.icon}
                </div>

                <div className="flex flex-col gap-1">
                  <h3 className="text-base font-black text-emerald-400 uppercase tracking-wider">
                    Prato Preparado com Sucesso!
                  </h3>
                  <span className="text-xs font-bold text-slate-100 uppercase">
                    {cookingRecipe.name}
                  </span>
                  <p className="text-xs text-amber-300 font-bold bg-amber-500/10 border border-amber-500/30 p-2 rounded-xl mt-1">
                    ✨ {cookingRecipe.desc}
                  </p>
                </div>

                <button
                  onClick={() => setCookingRecipe(null)}
                  className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-emerald-500/20"
                >
                  Saborear Prato
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
