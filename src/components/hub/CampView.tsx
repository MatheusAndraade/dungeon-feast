import React, { useState } from 'react';
import { useGame } from '../../context/GameContext';
import { Hero, DetailTabType } from '../../types/game';
import { classActiveSkills, classPassiveSkills, raceModifiers, equipmentDB, equipGridTypeNames } from '../../data/gameData';
import { Shield, Zap, X, UserCheck, Star, Sparkles, Award, Check, Lock, Coins } from 'lucide-react';

interface CampViewProps {
  onOpenEquipModal: (heroId: number, slotType: number) => void;
}

export const CampView: React.FC<CampViewProps> = ({ onOpenEquipModal }) => {
  const {
    hubTab,
    allHeroes,
    myTeam,
    persistentFormation,
    selectedHero,
    setSelectedHero,
    selectedDetailTab,
    setSelectedDetailTab,
    selectedFormationIndex,
    handleFormationClick,
    removeFromTeam,
    addToTeam,
    autoAssembleTeam,
    equipActiveSkillToHero,
    equipPassiveSkillToHero,
    learnSkillForHero,
    playerSilver,
  } = useGame();

  if (hubTab !== 'camp') return null;

  // Owned heroes always sorted by highest stars first, then level
  const owned = allHeroes.filter((h) => h.unlocked);
  owned.sort((a, b) => b.stars - a.stars || b.level - a.level || a.id - b.id);

  const activeHero = selectedHero || (owned.length > 0 ? owned[0] : null);

  // Helper for Hero Stats
  const calculateTotalHeroStats = (hero: Hero) => {
    let totalHp = hero.maxHp;
    let totalMp = hero.maxMp || 50;
    let totalAtk = hero.atk;
    let totalMag = hero.mag || 10;
    let totalDef = hero.def;
    let totalRes = hero.res || 10;
    let totalSpd = hero.spd;
    let totalCrt = hero.crt || 5;

    for (let i = 0; i <= 8; i++) {
      const eq = hero.equip[i];
      if (eq) {
        const base = equipmentDB.find((b) => b.id === eq.baseId);
        if (base) {
          const mult = 1 + eq.quality * 0.25;
          if (base.stats.hp) totalHp += Math.floor(base.stats.hp * mult);
          if (base.stats.atk) totalAtk += Math.floor(base.stats.atk * mult);
          if (base.stats.def) totalDef += Math.floor(base.stats.def * mult);
          if (base.stats.spd) totalSpd += Math.floor(base.stats.spd * mult);
        }
      }
    }

    return { totalHp, totalMp, totalAtk, totalMag, totalDef, totalRes, totalSpd, totalCrt };
  };

  const getHeroClassActiveSkills = (hero: Hero) => {
    let baseClass = hero.charClass;
    if (baseClass === 'Guerreira') baseClass = 'Guerreiro';
    if (baseClass === 'Ladrã') baseClass = 'Ladrão';
    if (baseClass === 'Arqueira') baseClass = 'Arqueiro';
    if (baseClass === 'Maga') baseClass = 'Mago';
    if (baseClass === 'Curandeira') baseClass = 'Curandeiro';
    if (baseClass === 'Bárbara') baseClass = 'Bárbaro';

    return classActiveSkills[baseClass] || classActiveSkills['Cavaleiro'] || [];
  };

  const getHeroClassPassiveSkills = (hero: Hero) => {
    let baseClass = hero.charClass;
    if (baseClass === 'Guerreira') baseClass = 'Guerreiro';
    if (baseClass === 'Ladrã') baseClass = 'Ladrão';
    if (baseClass === 'Arqueira') baseClass = 'Arqueiro';
    if (baseClass === 'Maga') baseClass = 'Mago';
    if (baseClass === 'Curandeira') baseClass = 'Curandeiro';
    if (baseClass === 'Bárbara') baseClass = 'Bárbaro';

    return classPassiveSkills[baseClass] || classPassiveSkills['Cavaleiro'] || [];
  };

  return (
    <div className="w-full h-full flex flex-col md:flex-row gap-4 overflow-hidden">
      {/* Left Roster & Team Area */}
      <div className="flex-1 flex flex-col gap-3 min-w-0 h-full overflow-hidden">
        {/* Roster Container */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 flex flex-col gap-3 flex-1 min-h-0">
          {/* Roster Top Centered Title Bar */}
          <div className="flex items-center justify-center shrink-0 border-b border-slate-800/80 pb-2.5">
            <h2 className="text-xs font-extrabold text-amber-400 uppercase tracking-widest flex items-center justify-center gap-2 text-center w-full">
              <UserCheck className="w-4 h-4 text-amber-400" />
              <span>AVENTUREIROS DISPONÍVEIS</span>
            </h2>
          </div>

          {/* Heroes Grid with ample padding so borders don't clip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 overflow-y-auto p-2.5 flex-1 content-start items-start auto-rows-max">
            {owned.map((hero) => {
              const isSelected = activeHero?.id === hero.id;
              return (
                <div
                  key={hero.id}
                  onClick={() => setSelectedHero(hero)}
                  className={`relative h-36 p-2 rounded-xl border-2 flex flex-col items-center justify-between text-center cursor-pointer transition-all select-none ${
                    isSelected
                      ? 'bg-amber-950/30 border-amber-400 shadow-lg shadow-amber-500/20'
                      : hero.inTeam
                      ? 'bg-emerald-950/20 border-emerald-500/50 hover:border-emerald-400'
                      : 'bg-slate-900/80 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  {/* Status Badge */}
                  {hero.inTeam ? (
                    <span className="absolute top-1.5 right-1.5 text-[8px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                      Na Equipe
                    </span>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        addToTeam(hero.id);
                      }}
                      className="absolute top-1.5 right-1.5 text-[8px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/40 hover:bg-amber-500/40"
                    >
                      + Escalar
                    </button>
                  )}

                  <div className="w-10 h-10 rounded-full bg-slate-950 border border-slate-700 flex items-center justify-center text-xl mt-2 shrink-0">
                    {hero.icon}
                  </div>

                  <div className="flex flex-col items-center gap-0.5 w-full min-w-0">
                    <div className="text-[9px] text-amber-400 tracking-widest">
                      {'★'.repeat(hero.stars || 1)}
                    </div>

                    <span className="text-xs font-bold text-slate-100 truncate w-full px-1">
                      {hero.name}
                    </span>

                    <span className="text-[10px] text-slate-400 font-medium">Nv. {hero.level}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Team Current & Formation Row (Redesigned for perfect balance) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 shrink-0">
          {/* Active Team Slots (8 cols on md) */}
          <div className="md:col-span-8 bg-[#080d1a] border border-slate-800/80 rounded-2xl p-3.5 flex flex-col justify-between gap-3 shadow-lg">
            <div className="flex justify-between items-center border-b border-slate-800/60 pb-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block animate-pulse shadow-sm shadow-emerald-400/80" />
                <span className="text-xs font-black text-slate-100 uppercase tracking-widest">
                  EQUIPE ATUAL ({myTeam.length}/5)
                </span>
              </div>
              <button
                onClick={autoAssembleTeam}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-extrabold text-[10px] uppercase rounded-xl transition-all shadow-sm cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 text-amber-400 fill-current" /> AUTO MONTAR
              </button>
            </div>

            <div className="flex justify-center items-center gap-2 sm:gap-3 w-full my-auto py-3 sm:py-4">
              {[0, 1, 2, 3, 4].map((idx) => {
                const hero = myTeam[idx];
                return (
                  <div
                    key={idx}
                    className={`relative w-16 h-20 sm:w-20 sm:h-24 rounded-2xl border-2 flex flex-col items-center justify-center cursor-pointer transition-all ${
                      hero
                        ? 'bg-[#051122] border-sky-500/70 hover:border-amber-400 shadow-md shadow-sky-950/40'
                        : 'bg-[#040711]/60 border-dashed border-slate-800/80 hover:border-slate-700'
                    }`}
                    onClick={() => hero && setSelectedHero(hero)}
                  >
                    {hero ? (
                      <>
                        <span className="text-2xl sm:text-3xl">{hero.icon}</span>
                        <span className="text-[10px] sm:text-xs font-black text-slate-100 truncate w-full px-1 text-center mt-1">
                          {hero.name}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFromTeam(hero.id);
                          }}
                          className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-rose-600 text-slate-950 font-black text-[11px] flex items-center justify-center hover:bg-rose-500 shadow-lg shadow-rose-600/40 border border-rose-400 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5 stroke-[3]" />
                        </button>
                      </>
                    ) : (
                      <span className="text-slate-600 font-black text-lg">+</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mini 3x3 Grid Formation Preview (4 cols on md) */}
          <div className="md:col-span-4 bg-[#080d1a] border border-slate-800/80 rounded-2xl p-3.5 flex flex-col items-center justify-between gap-2 shrink-0 shadow-lg">
            <span className="text-xs font-black text-amber-400 uppercase tracking-widest text-center border-b border-slate-800/60 pb-2 w-full">
              PADRÃO DE BATALHA
            </span>
            <div className="grid grid-cols-3 gap-2 my-auto">
              {Array.from({ length: 9 }).map((_, i) => {
                const heroId = persistentFormation[i];
                const hero = heroId ? allHeroes.find((x) => x.id === heroId) : null;
                const isSelected = selectedFormationIndex === i;

                return (
                  <button
                    key={i}
                    onClick={() => handleFormationClick(i)}
                    className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl border text-lg sm:text-xl flex items-center justify-center transition-all ${
                      isSelected
                        ? 'bg-amber-500/30 border-amber-400 shadow-md shadow-amber-500/30 scale-105'
                        : hero
                        ? 'bg-sky-950/40 border-sky-500/80 text-sky-300 shadow-sm'
                        : 'bg-slate-900/60 border-dashed border-slate-800 text-slate-700'
                    }`}
                  >
                    {hero ? hero.icon : ''}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Right Hero Inspect Detail Panel */}
      <div className="w-full md:w-80 lg:w-96 bg-[#080d1a] border border-slate-800/80 rounded-2xl p-4 flex flex-col gap-3.5 shrink-0 h-full overflow-y-auto shadow-xl">
        {activeHero ? (
          <>
            {/* Header Card (Image 2 style) */}
            <div className="bg-[#040711] border border-slate-800 rounded-2xl p-3.5 flex flex-col items-center text-center relative gap-1 shadow-md">
              <div className="w-20 h-20 rounded-2xl bg-slate-900 border-2 border-amber-500/60 flex items-center justify-center text-4xl shadow-lg shadow-amber-500/10 mb-1">
                {activeHero.icon}
              </div>

              <h3 className="text-base font-black text-slate-100 tracking-wide uppercase">
                {activeHero.name}
              </h3>

              <div className="text-xs text-amber-400 tracking-widest my-0.5">
                {'★'.repeat(activeHero.stars || 1)}
              </div>

              <div className="flex items-center justify-center gap-2 mt-0.5">
                <span className="bg-slate-900 border border-slate-800 text-slate-300 text-[10px] font-black px-2.5 py-0.5 rounded-lg uppercase">
                  {activeHero.charClass}
                </span>
                <span className="bg-slate-900 border border-slate-800 text-emerald-400 text-[10px] font-black px-2.5 py-0.5 rounded-lg uppercase">
                  Nível {activeHero.level || 1}
                </span>
              </div>

              {/* EXP Bar */}
              <div className="w-full bg-slate-950 border border-slate-800/80 rounded-full h-1.5 mt-2 overflow-hidden">
                <div
                  className="h-full bg-amber-400 transition-all duration-300"
                  style={{
                    width: `${Math.min(100, (activeHero.exp / activeHero.maxExp) * 100)}%`,
                  }}
                />
              </div>
            </div>

            {/* Inspect Tabs Bar */}
            <div className="grid grid-cols-3 gap-1.5">
              {(['stats', 'equipment', 'skills'] as DetailTabType[]).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setSelectedDetailTab(tab)}
                  className={`py-2 px-1 rounded-xl text-[10px] font-black uppercase transition-all tracking-wider ${
                    selectedDetailTab === tab
                      ? 'bg-amber-500/20 border border-amber-400 text-amber-300 shadow-md shadow-amber-500/10'
                      : 'bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab === 'stats' ? '📊 Estatísticas' : tab === 'equipment' ? '🛡️ Equipamentos' : '📖 Habilidades'}
                </button>
              ))}
            </div>

            {/* Tab Contents */}
            <div className="flex-1 flex flex-col gap-2 min-h-0 overflow-y-auto">
              {selectedDetailTab === 'stats' && (
                <div className="flex flex-col gap-3">
                  {/* Combat Attributes (Matching Image 1 & Image 2) */}
                  <div className="bg-[#040711] border border-slate-800/80 rounded-2xl p-3.5 flex flex-col gap-2.5">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center border-b border-slate-800/60 pb-1.5">
                      ATRIBUTOS DE COMBATE
                    </span>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {(() => {
                        const { totalHp, totalMp, totalAtk, totalMag, totalDef, totalRes, totalSpd, totalCrt } = calculateTotalHeroStats(activeHero);
                        return (
                          <>
                            <div className="bg-[#080d1a] border border-slate-800/80 p-2.5 rounded-xl flex justify-between items-center">
                              <span className="text-slate-300 font-bold">❤️ Max HP</span>
                              <strong className="text-emerald-400 font-black">{totalHp}</strong>
                            </div>
                            <div className="bg-[#080d1a] border border-slate-800/80 p-2.5 rounded-xl flex justify-between items-center">
                              <span className="text-slate-300 font-bold">🧪 Max MP</span>
                              <strong className="text-sky-400 font-black">{totalMp}</strong>
                            </div>
                            <div className="bg-[#080d1a] border border-slate-800/80 p-2.5 rounded-xl flex justify-between items-center">
                              <span className="text-slate-300 font-bold">⚔️ Ataque</span>
                              <strong className="text-rose-400 font-black">{totalAtk}</strong>
                            </div>
                            <div className="bg-[#080d1a] border border-slate-800/80 p-2.5 rounded-xl flex justify-between items-center">
                              <span className="text-slate-300 font-bold">🔮 Magia</span>
                              <strong className="text-purple-400 font-black">{totalMag}</strong>
                            </div>
                            <div className="bg-[#080d1a] border border-slate-800/80 p-2.5 rounded-xl flex justify-between items-center">
                              <span className="text-slate-300 font-bold">🛡️ Defesa</span>
                              <strong className="text-amber-400 font-black">{totalDef}</strong>
                            </div>
                            <div className="bg-[#080d1a] border border-slate-800/80 p-2.5 rounded-xl flex justify-between items-center">
                              <span className="text-slate-300 font-bold">✨ Resist.</span>
                              <strong className="text-indigo-400 font-black">{totalRes}</strong>
                            </div>
                            <div className="bg-[#080d1a] border border-slate-800/80 p-2.5 rounded-xl flex justify-between items-center">
                              <span className="text-slate-300 font-bold">⚡ Velocidade</span>
                              <strong className="text-yellow-400 font-black">{totalSpd}</strong>
                            </div>
                            <div className="bg-[#080d1a] border border-slate-800/80 p-2.5 rounded-xl flex justify-between items-center">
                              <span className="text-slate-300 font-bold">💥 Crítico</span>
                              <strong className="text-orange-400 font-black">{totalCrt}%</strong>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              )}

              {selectedDetailTab === 'equipment' && (
                <div className="flex flex-col gap-2 bg-[#040711] border border-slate-800/80 rounded-2xl p-3">
                  <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest text-center border-b border-slate-800/60 pb-1.5">
                    SLOTS DE EQUIPAMENTO
                  </span>

                  {/* 3-Column Paper Doll Layout matching Imagem 2 */}
                  <div className="flex flex-col gap-3 py-1">
                    {(() => {
                      const slotIconMap: Record<string, string> = {
                        Capacete: '🪖',
                        Colar: '📿',
                        Amuleto: '🔮',
                        Arma: '⚔️',
                        Peitoral: '🎽',
                        Escudo: '🛡️',
                        Calças: '👖',
                        Anel: '💍',
                        Botas: '🥾',
                      };

                      const renderSlotCell = (slotIdx: number, slotLabel: string) => {
                        const eq = activeHero.equip ? activeHero.equip[slotIdx] : null;
                        const baseItem = eq ? equipmentDB.find((b) => b.id === eq.baseId) : null;
                        const icon = slotIconMap[slotLabel] || '🛡️';

                        return (
                          <div className="flex flex-col items-center gap-1 w-full">
                            <span className="text-[10px] font-black text-amber-400/90 uppercase tracking-wider text-center">
                              {slotLabel}
                            </span>
                            <button
                              onClick={() => onOpenEquipModal(activeHero.id, slotIdx)}
                              className={`w-full h-16 sm:h-18 rounded-xl border flex flex-col items-center justify-center p-1 transition-all cursor-pointer ${
                                eq && baseItem
                                  ? 'bg-[#080d1a] border-amber-500 hover:border-amber-400 shadow-md shadow-amber-500/10'
                                  : 'bg-[#060913] border-dashed border-slate-800 hover:border-slate-600'
                              }`}
                            >
                              {eq && baseItem ? (
                                <div className="flex flex-col items-center justify-center gap-0.5 w-full min-w-0">
                                  <span className="text-base sm:text-lg">{icon}</span>
                                  <span className="text-[9px] font-black text-amber-200 truncate w-full text-center px-0.5">
                                    {baseItem.name}
                                  </span>
                                  <span className="text-[8px] font-bold text-sky-400">
                                    +{eq.quality}
                                  </span>
                                </div>
                              ) : (
                                <div className="flex flex-col items-center justify-center gap-0.5 opacity-60 hover:opacity-100">
                                  <span className="text-base sm:text-lg">{icon}</span>
                                  <span className="text-[8px] font-bold text-slate-500">
                                    Vazio
                                  </span>
                                </div>
                              )}
                            </button>
                          </div>
                        );
                      };

                      return (
                        <div className="flex flex-col gap-2 w-full my-auto">
                          {/* Row 1: [Colar] [Capacete] [Amuleto] */}
                          <div className="grid grid-cols-3 gap-2">
                            {renderSlotCell(7, 'Colar')}
                            {renderSlotCell(2, 'Capacete')}
                            {renderSlotCell(6, 'Amuleto')}
                          </div>

                          {/* Row 2: [Arma] [Peitoral] [Escudo] */}
                          <div className="grid grid-cols-3 gap-2">
                            {renderSlotCell(0, 'Arma')}
                            {renderSlotCell(3, 'Peitoral')}
                            {renderSlotCell(1, 'Escudo')}
                          </div>

                          {/* Row 3: [Anel] [Calças] [Anel] */}
                          <div className="grid grid-cols-3 gap-2">
                            {renderSlotCell(8, 'Anel')}
                            {renderSlotCell(4, 'Calças')}
                            {renderSlotCell(8, 'Anel')}
                          </div>

                          {/* Row 4: [ ] [Botas] [ ] */}
                          <div className="grid grid-cols-3 gap-2">
                            <div />
                            {renderSlotCell(5, 'Botas')}
                            <div />
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}

              {selectedDetailTab === 'skills' && (
                <div className="flex flex-col gap-4">
                  {/* Active Skills Section */}
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between border-b border-slate-800/80 pb-1.5 gap-2">
                      <span className="text-xs font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5 whitespace-nowrap">
                        <Zap className="w-3.5 h-3.5" /> Habilidades Ativas
                      </span>
                      <span className="text-[11px] font-black text-amber-300 bg-amber-950/60 border border-amber-500/30 px-2.5 py-1 rounded-full whitespace-nowrap shrink-0 inline-flex items-center justify-center leading-none">
                        {(activeHero.equippedActiveSkills || []).length} / 2 Equipadas
                      </span>
                    </div>

                    <div className="flex flex-col gap-2.5">
                      {getHeroClassActiveSkills(activeHero).map((sk) => {
                        const isEquipped = (activeHero.equippedActiveSkills || []).includes(sk.id);
                        const isLearned = (activeHero.unlockedSkills || []).includes(sk.id) || ((sk.reqLevel || 1) === 1 && (sk.silverCost || 0) === 0);
                        const prereqSkill = sk.prereqId ? getHeroClassActiveSkills(activeHero).find((s) => s.id === sk.prereqId) : null;
                        const isPrereqMet = !sk.prereqId || (activeHero.unlockedSkills || []).includes(sk.prereqId);
                        const isLevelMet = activeHero.level >= (sk.reqLevel || 1);
                        const isAvailableToLearn = !isLearned && isLevelMet && isPrereqMet;
                        const isLocked = !isLearned && (!isLevelMet || !isPrereqMet);

                        const silverCost = sk.silverCost || 0;
                        const canAfford = playerSilver >= silverCost;

                        return (
                          <div
                            key={sk.id}
                            className={`p-3 rounded-xl border flex flex-col gap-2.5 transition-all ${
                              isEquipped
                                ? 'bg-[#181105] border-amber-400 shadow-md shadow-amber-500/10'
                                : isLearned
                                ? 'bg-[#040711] border-slate-800/90'
                                : isAvailableToLearn
                                ? 'bg-amber-950/20 border-amber-500/40 shadow-sm'
                                : 'bg-slate-950/80 border-slate-900/80 opacity-60'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2.5">
                              <div className="flex items-center gap-3 min-w-0 flex-1">
                                <span className={`text-2xl shrink-0 p-2 rounded-xl border ${
                                  isLocked ? 'bg-slate-900/50 border-slate-800 grayscale' : 'bg-slate-900 border-slate-800 shadow-inner'
                                }`}>
                                  {sk.icon}
                                </span>
                                <div className="flex flex-col min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className={`text-xs font-black truncate ${isLocked ? 'text-slate-400' : 'text-slate-100'}`}>
                                      {sk.name}
                                    </span>
                                    <span className="text-[8px] font-black uppercase px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/40">
                                      Ativa
                                    </span>
                                    <span className="text-[9px] font-extrabold text-sky-400 bg-sky-950/60 border border-sky-800/50 px-1.5 py-0.5 rounded">
                                      💧 {sk.mpCost} MP
                                    </span>
                                  </div>
                                  <span className="text-[10px] text-slate-400 leading-snug mt-1">{sk.desc}</span>
                                </div>
                              </div>
                            </div>

                            {/* Status & Action Footer */}
                            <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 mt-0.5">
                              <div className="flex items-center gap-1.5 text-[10px] font-extrabold">
                                {isEquipped ? (
                                  <span className="text-amber-400 flex items-center gap-1">
                                    <Check className="w-3 h-3 stroke-[3]" /> Equipada
                                  </span>
                                ) : isLearned ? (
                                  <span className="text-emerald-400 flex items-center gap-1">
                                    <Check className="w-3 h-3 stroke-[3]" /> Aprendida
                                  </span>
                                ) : isAvailableToLearn ? (
                                  <span className="text-amber-300 flex items-center gap-1">
                                    <Sparkles className="w-3 h-3" /> Nível {sk.reqLevel} Alcançado
                                  </span>
                                ) : (
                                  <span className="text-slate-500 flex items-center gap-1">
                                    <Lock className="w-3 h-3" />
                                    {!isLevelMet
                                      ? `Requer Nível ${sk.reqLevel}`
                                      : `Requer: ${prereqSkill?.name || 'Habilidade Anterior'}`}
                                  </span>
                                )}
                              </div>

                              <div>
                                {isEquipped ? (
                                  <button
                                    onClick={() => equipActiveSkillToHero(activeHero.id, sk.id)}
                                    className="px-3 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/50 text-[10px] font-extrabold hover:bg-amber-500/30 transition-all cursor-pointer"
                                  >
                                    Desequipar
                                  </button>
                                ) : isLearned ? (
                                  <button
                                    onClick={() => equipActiveSkillToHero(activeHero.id, sk.id)}
                                    className="px-3 py-1 rounded-lg bg-sky-600 text-slate-950 text-[10px] font-black hover:bg-sky-500 transition-all cursor-pointer"
                                  >
                                    Equipar
                                  </button>
                                ) : isAvailableToLearn ? (
                                  <button
                                    onClick={() => learnSkillForHero(activeHero.id, sk.id, silverCost)}
                                    disabled={!canAfford}
                                    className={`px-3 py-1 rounded-lg text-[10px] font-black transition-all flex items-center gap-1.5 ${
                                      canAfford
                                        ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-md shadow-emerald-500/20 cursor-pointer'
                                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                    }`}
                                  >
                                    <Coins className="w-3 h-3" />
                                    Aprender ({silverCost.toLocaleString()} Prata)
                                  </button>
                                ) : (
                                  <button
                                    disabled
                                    className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-600 text-[10px] font-bold cursor-not-allowed flex items-center gap-1"
                                  >
                                    <Lock className="w-3 h-3" /> Bloqueada
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Passive Skills Section */}
                  <div className="flex flex-col gap-2 pt-2">
                    <div className="flex items-center justify-between border-b border-slate-800/80 pb-1.5 gap-2">
                      <span className="text-xs font-black text-sky-400 uppercase tracking-widest flex items-center gap-1.5 whitespace-nowrap">
                        <Shield className="w-3.5 h-3.5" /> Habilidades Passivas
                      </span>
                      <span className="text-[11px] font-black text-sky-300 bg-sky-950/60 border border-sky-500/30 px-2.5 py-1 rounded-full whitespace-nowrap shrink-0 inline-flex items-center justify-center leading-none">
                        {(activeHero.equippedPassiveSkills || []).length} / 2 Equipadas
                      </span>
                    </div>

                    <div className="flex flex-col gap-2.5">
                      {getHeroClassPassiveSkills(activeHero).map((sk) => {
                        const isEquipped = (activeHero.equippedPassiveSkills || []).includes(sk.id);
                        const isLearned = (activeHero.unlockedSkills || []).includes(sk.id) || ((sk.reqLevel || 1) === 1 && (sk.silverCost || 0) === 0);
                        const prereqSkill = sk.prereqId ? getHeroClassPassiveSkills(activeHero).find((s) => s.id === sk.prereqId) : null;
                        const isPrereqMet = !sk.prereqId || (activeHero.unlockedSkills || []).includes(sk.prereqId);
                        const isLevelMet = activeHero.level >= (sk.reqLevel || 1);
                        const isAvailableToLearn = !isLearned && isLevelMet && isPrereqMet;
                        const isLocked = !isLearned && (!isLevelMet || !isPrereqMet);

                        const silverCost = sk.silverCost || 0;
                        const canAfford = playerSilver >= silverCost;

                        return (
                          <div
                            key={sk.id}
                            className={`p-3 rounded-xl border flex flex-col gap-2.5 transition-all ${
                              isEquipped
                                ? 'bg-[#051118] border-sky-400 shadow-md shadow-sky-500/10'
                                : isLearned
                                ? 'bg-[#040711] border-slate-800/90'
                                : isAvailableToLearn
                                ? 'bg-sky-950/30 border-sky-500/40 shadow-sm'
                                : 'bg-slate-950/80 border-slate-900/80 opacity-60'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2.5">
                              <div className="flex items-center gap-3 min-w-0 flex-1">
                                <span className={`text-2xl shrink-0 p-2 rounded-xl border ${
                                  isLocked ? 'bg-slate-900/50 border-slate-800 grayscale' : 'bg-slate-900 border-slate-800 shadow-inner'
                                }`}>
                                  {sk.icon}
                                </span>
                                <div className="flex flex-col min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className={`text-xs font-black truncate ${isLocked ? 'text-slate-400' : 'text-slate-100'}`}>
                                      {sk.name}
                                    </span>
                                    <span className="text-[8px] font-black uppercase px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-400 border border-sky-500/40">
                                      Passiva
                                    </span>
                                  </div>
                                  <span className="text-[10px] text-slate-400 leading-snug mt-1">{sk.desc}</span>
                                </div>
                              </div>
                            </div>

                            {/* Status & Action Footer */}
                            <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 mt-0.5">
                              <div className="flex items-center gap-1.5 text-[10px] font-extrabold">
                                {isEquipped ? (
                                  <span className="text-sky-400 flex items-center gap-1">
                                    <Check className="w-3 h-3 stroke-[3]" /> Equipada
                                  </span>
                                ) : isLearned ? (
                                  <span className="text-emerald-400 flex items-center gap-1">
                                    <Check className="w-3 h-3 stroke-[3]" /> Aprendida
                                  </span>
                                ) : isAvailableToLearn ? (
                                  <span className="text-sky-300 flex items-center gap-1">
                                    <Sparkles className="w-3 h-3" /> Nível {sk.reqLevel} Alcançado
                                  </span>
                                ) : (
                                  <span className="text-slate-500 flex items-center gap-1">
                                    <Lock className="w-3 h-3" />
                                    {!isLevelMet
                                      ? `Requer Nível ${sk.reqLevel}`
                                      : `Requer: ${prereqSkill?.name || 'Habilidade Anterior'}`}
                                  </span>
                                )}
                              </div>

                              <div>
                                {isEquipped ? (
                                  <button
                                    onClick={() => equipPassiveSkillToHero(activeHero.id, sk.id)}
                                    className="px-3 py-1 rounded-lg bg-sky-500/20 text-sky-300 border border-sky-500/50 text-[10px] font-extrabold hover:bg-sky-500/30 transition-all cursor-pointer"
                                  >
                                    Desequipar
                                  </button>
                                ) : isLearned ? (
                                  <button
                                    onClick={() => equipPassiveSkillToHero(activeHero.id, sk.id)}
                                    className="px-3 py-1 rounded-lg bg-sky-600 text-slate-950 text-[10px] font-black hover:bg-sky-500 transition-all cursor-pointer"
                                  >
                                    Equipar
                                  </button>
                                ) : isAvailableToLearn ? (
                                  <button
                                    onClick={() => learnSkillForHero(activeHero.id, sk.id, silverCost)}
                                    disabled={!canAfford}
                                    className={`px-3 py-1 rounded-lg text-[10px] font-black transition-all flex items-center gap-1.5 ${
                                      canAfford
                                        ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-md shadow-emerald-500/20 cursor-pointer'
                                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                    }`}
                                  >
                                    <Coins className="w-3 h-3" />
                                    Aprender ({silverCost.toLocaleString()} Prata)
                                  </button>
                                ) : (
                                  <button
                                    disabled
                                    className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-600 text-[10px] font-bold cursor-not-allowed flex items-center gap-1"
                                  >
                                    <Lock className="w-3 h-3" /> Bloqueada
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-xs text-slate-500 font-bold uppercase">
            Selecione um Aventureiro.
          </div>
        )}
      </div>
    </div>
  );
};
