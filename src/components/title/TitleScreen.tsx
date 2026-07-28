import React, { useState } from 'react';
import { useGame } from '../../context/GameContext';
import { getSaves } from '../../services/storage';
import { DEFAULT_AVATAR_ICONS } from '../../data/gameData';
import { Shield, Play, FolderOpen, Trash2, Plus, ArrowLeft, Check, X } from 'lucide-react';

export const TitleScreen: React.FC = () => {
  const { screen, setScreen, startNewGame, loadGameById, deleteSaveById } = useGame();
  const [showNewGameModal, setShowNewGameModal] = useState(false);
  const [newSaveName, setNewSaveName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('🛡️');
  const [savesList, setSavesList] = useState(getSaves());

  React.useEffect(() => {
    if (screen === 'title' || screen === 'load' || screen === 'delete') {
      setSavesList(getSaves());
    }
  }, [screen]);

  if (screen !== 'title' && screen !== 'load' && screen !== 'delete') {
    return null;
  }

  const handleDeleteSave = (id: string) => {
    deleteSaveById(id);
    setSavesList(getSaves());
  };

  const handleConfirmNewGame = (e: React.FormEvent) => {
    e.preventDefault();
    startNewGame(newSaveName, selectedIcon);
    setShowNewGameModal(false);
  };

  return (
    <div className="relative w-full h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center overflow-hidden font-mono select-none">
      {/* Background Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-950/30 via-slate-950/80 to-slate-950 pointer-events-none" />

      {/* Main Title Menu */}
      {screen === 'title' && (
        <div className="relative z-10 flex flex-col items-center gap-8 max-w-md w-full px-4 text-center">
          {/* Logo & Banner */}
          <div className="flex flex-col items-center gap-3 animate-fade-in">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 p-0.5 shadow-2xl shadow-amber-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center border border-amber-500/30">
                <Shield className="w-10 h-10 text-amber-400" />
              </div>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-wider text-amber-400 uppercase drop-shadow-[0_4px_12px_rgba(245,158,11,0.3)]">
              Dungeon Feast
            </h1>
            <p className="text-xs uppercase tracking-widest text-slate-400 border-b border-slate-800 pb-2 w-full">
              Tactical Grid RPG
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-3.5 w-full max-w-xs">
            <button
              onClick={() => setShowNewGameModal(true)}
              className="group relative flex items-center justify-center gap-3 w-full py-3.5 px-6 bg-slate-900/90 hover:bg-slate-800 border border-amber-500/40 hover:border-amber-400 text-amber-300 font-bold text-sm tracking-wider uppercase rounded-xl transition-all shadow-lg hover:shadow-amber-500/20 active:translate-y-0.5"
            >
              <Play className="w-4 h-4 text-amber-400 fill-amber-400/20 group-hover:scale-110 transition-transform" />
              <span>Novo Jogo</span>
            </button>

            <button
              onClick={() => setScreen('load')}
              className="group relative flex items-center justify-center gap-3 w-full py-3.5 px-6 bg-slate-900/80 hover:bg-slate-800 border border-slate-700 hover:border-slate-500 text-slate-200 font-bold text-sm tracking-wider uppercase rounded-xl transition-all hover:shadow-lg active:translate-y-0.5"
            >
              <FolderOpen className="w-4 h-4 text-slate-400 group-hover:text-slate-200 transition-colors" />
              <span>Carregar Jogo</span>
            </button>

            <button
              onClick={() => setScreen('delete')}
              className="group relative flex items-center justify-center gap-3 w-full py-3.5 px-6 bg-rose-950/30 hover:bg-rose-950/50 border border-rose-800/40 hover:border-rose-600 text-rose-300 font-bold text-sm tracking-wider uppercase rounded-xl transition-all active:translate-y-0.5"
            >
              <Trash2 className="w-4 h-4 text-rose-400 group-hover:scale-110 transition-transform" />
              <span>Deletar Save</span>
            </button>
          </div>
        </div>
      )}

      {/* New Game Modal */}
      {showNewGameModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-lg bg-slate-900 border border-amber-500/40 rounded-2xl p-6 shadow-2xl flex flex-col gap-6">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h2 className="text-lg font-bold text-amber-400 tracking-wider uppercase flex items-center gap-2">
                <Plus className="w-5 h-5 text-amber-400" />
                Criar Nova Aventura
              </h2>
              <button
                onClick={() => setShowNewGameModal(false)}
                className="text-slate-400 hover:text-slate-200 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmNewGame} className="flex flex-col gap-5">
              {/* Icon Selector */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Escolha o Emblema do Aventureiro:
                </label>
                <div className="flex justify-center gap-3">
                  {DEFAULT_AVATAR_ICONS.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setSelectedIcon(icon)}
                      className={`w-12 h-12 rounded-xl text-2xl flex items-center justify-center border transition-all ${
                        selectedIcon === icon
                          ? 'bg-amber-950/60 border-amber-400 shadow-md shadow-amber-500/30 scale-110'
                          : 'bg-slate-950 border-slate-800 hover:border-slate-600 text-slate-400'
                      }`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>

              {/* Name Input */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Nome do Seu Aventureiro:
                </label>
                <input
                  type="text"
                  value={newSaveName}
                  onChange={(e) => setNewSaveName(e.target.value)}
                  placeholder="Ex: Aventureiro Destemido"
                  maxLength={24}
                  className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 text-amber-300 placeholder:text-slate-600 px-4 py-3 rounded-xl text-center text-sm font-bold uppercase tracking-wide outline-none transition-all"
                />
              </div>

              {/* Action buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewGameModal(false)}
                  className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider rounded-xl transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Iniciar Aventura</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Load or Delete Game List */}
      {(screen === 'load' || screen === 'delete') && (
        <div className="relative z-10 flex flex-col items-center gap-6 max-w-xl w-full px-4">
          <div className="flex items-center justify-between w-full border-b border-slate-800 pb-3">
            <h2 className="text-xl font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
              {screen === 'load' ? (
                <>
                  <FolderOpen className="w-5 h-5" /> Carregar Jogo
                </>
              ) : (
                <>
                  <Trash2 className="w-5 h-5 text-rose-400" /> Deletar Jogo
                </>
              )}
            </h2>
            <button
              onClick={() => setScreen('title')}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-bold uppercase rounded-lg transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar</span>
            </button>
          </div>

          <div className="flex flex-col gap-3 w-full">
            {[0, 1, 2].map((slotIdx) => {
              const save = savesList[slotIdx];
              return (
                <div
                  key={slotIdx}
                  className={`relative flex items-center justify-between p-4 rounded-xl border transition-all ${
                    save
                      ? 'bg-slate-900/90 border-slate-700 hover:border-amber-500/60 shadow-lg'
                      : 'bg-slate-950/60 border-slate-800/80'
                  }`}
                >
                  {save ? (
                    <>
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-slate-950 border border-amber-500/40 flex items-center justify-center text-2xl shrink-0">
                          {save.icon || '🛡️'}
                        </div>
                        <div className="flex flex-col text-left">
                          <span className="text-sm font-bold text-amber-300 tracking-wide uppercase">
                            {save.name}
                          </span>
                          <span className="text-xs text-slate-400 font-mono">
                            Andar {save.floor} • 🪙 {save.gold} Ouro • 🥈 {save.silver} Prata
                          </span>
                        </div>
                      </div>

                      {screen === 'load' ? (
                        <button
                          onClick={() => loadGameById(save.id)}
                          className="px-4 py-2 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-300 font-bold text-xs uppercase tracking-wider rounded-lg transition-all"
                        >
                          Carregar
                        </button>
                      ) : (
                        <button
                          onClick={() => handleDeleteSave(save.id)}
                          className="px-4 py-2 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/50 text-rose-300 font-bold text-xs uppercase tracking-wider rounded-lg transition-all"
                        >
                          Deletar
                        </button>
                      )}
                    </>
                  ) : (
                    <div className="flex items-center gap-3 text-slate-600 py-2">
                      <div className="w-10 h-10 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center text-sm">
                        +
                      </div>
                      <span className="text-xs font-bold uppercase tracking-wider">
                        Slot Vazio {slotIdx + 1}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
