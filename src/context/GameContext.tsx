import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  ActiveBuff,
  DetailTabType,
  Hero,
  HubTabType,
  Inventory,
  SaveSlot,
  ScreenType,
  EquippedItem,
} from '../types/game';
import {
  iconMap,
  rawHeroes,
  cookingRecipes,
  equipmentDB,
  raceModifiers,
  classActiveSkills,
  classPassiveSkills,
  bestiary,
  allMaterials,
} from '../data/gameData';
import { getSaves, saveGame, deleteSave } from '../services/storage';
import { OfflineRewardSummary } from '../components/modals/OfflineProgressModal';

interface GameContextType {
  screen: ScreenType;
  setScreen: (screen: ScreenType) => void;
  hubTab: HubTabType;
  setHubTab: (tab: HubTabType) => void;
  currentSaveId: string | null;
  saveName: string;
  saveIcon: string;
  playerSilver: number;
  playerGold: number;
  currentFloor: number;
  setCurrentFloor: React.Dispatch<React.SetStateAction<number>>;
  maxUnlockedFloor: number;
  setMaxUnlockedFloor: React.Dispatch<React.SetStateAction<number>>;
  currentStage: number;
  setCurrentStage: React.Dispatch<React.SetStateAction<number>>;
  playerInventory: Inventory;
  activeBuffs: ActiveBuff | null;
  allHeroes: Hero[];
  myTeam: Hero[];
  persistentFormation: (number | null)[];
  selectedHero: Hero | null;
  setSelectedHero: (hero: Hero | null) => void;
  selectedDetailTab: DetailTabType;
  setSelectedDetailTab: (tab: DetailTabType) => void;
  selectedFormationIndex: number | null;
  setSelectedFormationIndex: (idx: number | null) => void;
  isLoopMode: boolean;
  setIsLoopMode: (loop: boolean) => void;
  offlineRewardSummary: OfflineRewardSummary | null;
  closeOfflineSummary: () => void;

  startNewGame: (name: string, icon: string) => void;
  loadGameById: (id: string) => void;
  deleteSaveById: (id: string) => void;
  saveCurrentState: () => void;
  performRecruitment: (count: number) => { name: string; stars: number; icon: string }[];
  addToTeam: (heroId: number) => boolean;
  removeFromTeam: (heroId: number) => void;
  autoAssembleTeam: () => void;
  handleFormationClick: (index: number) => void;
  cookRecipeById: (recipeId: string) => boolean;
  craftEquipById: (equipBaseId: string) => boolean;
  refineEquipInstance: (instanceId: string) => boolean;
  equipItemToHero: (heroId: number, slotType: number, instanceId: string) => void;
  unequipItemFromHero: (heroId: number, slotType: number) => void;
  discardEquipInstance: (instanceId: string) => void;
  equipActiveSkillToHero: (heroId: number, skillId: string) => void;
  equipPassiveSkillToHero: (heroId: number, skillId: string) => void;
  learnSkillForHero: (heroId: number, skillId: string, silverCost: number) => boolean;
  selectFloorNode: (floor: number) => void;
  returnToTitle: () => void;
  applyBattleVictory: (
    silverGained: number,
    goldGained: number,
    lootItems: { id: string; qty: number }[],
    updatedHeroesList?: Hero[]
  ) => void;
  clearActiveBuff: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

const classBaseStats: Record<string, { hp: number; mp: number; atk: number; mag: number; def: number; res: number; spd: number; crt: number }> = {
  Bárbaro: { hp: 150, mp: 50, atk: 22, mag: 5, def: 12, res: 8, spd: 10, crt: 10 },
  Bárbara: { hp: 150, mp: 50, atk: 22, mag: 5, def: 12, res: 8, spd: 10, crt: 10 },
  Cavaleiro: { hp: 160, mp: 60, atk: 16, mag: 8, def: 22, res: 15, spd: 8, crt: 5 },
  Ladrão: { hp: 110, mp: 70, atk: 18, mag: 6, def: 10, res: 8, spd: 18, crt: 15 },
  Ladrã: { hp: 110, mp: 70, atk: 18, mag: 6, def: 10, res: 8, spd: 18, crt: 15 },
  Arqueiro: { hp: 115, mp: 75, atk: 19, mag: 8, def: 10, res: 10, spd: 15, crt: 12 },
  Arqueira: { hp: 115, mp: 75, atk: 19, mag: 8, def: 10, res: 10, spd: 15, crt: 12 },
  Mago: { hp: 95, mp: 140, atk: 6, mag: 24, def: 8, res: 18, spd: 11, crt: 8 },
  Maga: { hp: 95, mp: 140, atk: 6, mag: 24, def: 8, res: 18, spd: 11, crt: 8 },
  Curandeiro: { hp: 110, mp: 120, atk: 8, mag: 20, def: 12, res: 18, spd: 10, crt: 5 },
  Curandeira: { hp: 110, mp: 120, atk: 8, mag: 20, def: 12, res: 18, spd: 10, crt: 5 },
};

const rarityMultiplier: Record<number, number> = {
  1: 1.0,
  2: 1.25,
  3: 1.5,
  4: 1.8,
  5: 2.2,
};

export const buildInitialHeroesDatabase = (): Hero[] => {
  return rawHeroes.map((data) => {
    const stars = data[5];
    const cClass = data[4];
    const race = data[3];

    const base = classBaseStats[cClass] || { hp: 120, mp: 80, atk: 14, mag: 10, def: 12, res: 10, spd: 10, crt: 5 };
    const rMod = raceModifiers[race] || { hp: 1, mp: 1, atk: 1, mag: 1, def: 1, res: 1, spd: 1, crt: 0 };
    const mult = rarityMultiplier[stars] || 1.0;

    const hp = Math.round(base.hp * mult * rMod.hp);
    const mp = Math.round(base.mp * mult * rMod.mp);
    const atk = Math.round(base.atk * mult * rMod.atk);
    const mag = Math.round(base.mag * mult * rMod.mag);
    const def = Math.round(base.def * mult * rMod.def);
    const res = Math.round(base.res * mult * rMod.res);
    const spd = Math.round(base.spd * mult * rMod.spd);
    const crt = Math.round(base.crt + (rMod.crt || 0));

    // Get level 1 skills for class (auto unlocked)
    const level1Actives = (classActiveSkills[cClass] || []).filter((s) => (s.reqLevel || 1) === 1).map((s) => s.id);
    const level1Passives = (classPassiveSkills[cClass] || []).filter((s) => (s.reqLevel || 1) === 1).map((s) => s.id);
    const startingUnlocked = [...level1Actives, ...level1Passives];

    return {
      id: data[0],
      name: data[1],
      sub: data[2],
      race: race,
      charClass: cClass,
      stars: stars,
      icon: iconMap[cClass] || '👤',
      level: 1,
      exp: 0,
      maxExp: 100,
      hp: hp,
      maxHp: hp,
      mp: mp,
      maxMp: mp,
      atk: atk,
      mag: mag,
      def: def,
      res: res,
      spd: spd,
      crt: crt,
      unlocked: false,
      inTeam: false,
      equip: { 0: null, 1: null, 2: null, 3: null, 4: null, 5: null, 6: null, 7: null, 8: null },
      equippedActiveSkills: level1Actives.slice(0, 2),
      equippedPassiveSkills: level1Passives.slice(0, 2),
      unlockedSkills: startingUnlocked,
    };
  });
};

export const GameProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [screen, setScreen] = useState<ScreenType>('title');
  const [hubTab, setHubTab] = useState<HubTabType>('camp');
  const [currentSaveId, setCurrentSaveId] = useState<string | null>(null);
  const [saveName, setSaveName] = useState<string>('Aventureiro');
  const [saveIcon, setSaveIcon] = useState<string>('🛡️');
  const [playerSilver, setPlayerSilver] = useState<number>(500);
  const [playerGold, setPlayerGold] = useState<number>(0);
  const [currentFloor, setCurrentFloor] = useState<number>(1);
  const [maxUnlockedFloor, setMaxUnlockedFloor] = useState<number>(1);
  const [currentStage, setCurrentStage] = useState<number>(1);
  const [playerInventory, setPlayerInventory] = useState<Inventory>({
    materials: {},
    equipments: [],
  });
  const [activeBuffs, setActiveBuffs] = useState<ActiveBuff | null>(null);
  const [allHeroes, setAllHeroes] = useState<Hero[]>(buildInitialHeroesDatabase);
  const [myTeam, setMyTeam] = useState<Hero[]>([]);
  const [persistentFormation, setPersistentFormation] = useState<(number | null)[]>(
    Array(9).fill(null)
  );
  const [selectedHero, setSelectedHero] = useState<Hero | null>(null);
  const [selectedDetailTab, setSelectedDetailTab] = useState<DetailTabType>('stats');
  const [selectedFormationIndex, setSelectedFormationIndex] = useState<number | null>(null);
  const [isLoopMode, setIsLoopMode] = useState<boolean>(false);
  const [offlineRewardSummary, setOfflineRewardSummary] = useState<OfflineRewardSummary | null>(null);

  const closeOfflineSummary = () => {
    setOfflineRewardSummary(null);
  };

  const calculateOfflineRewards = (slot: SaveSlot, activeTeam: Hero[], db: Hero[]) => {
    if (!slot.lastSavedTimestamp || activeTeam.length === 0) return;

    const elapsedSeconds = Math.floor((Date.now() - slot.lastSavedTimestamp) / 1000);
    if (elapsedSeconds < 15) return;

    const cappedSeconds = Math.min(28800, elapsedSeconds);
    const stagesCleared = Math.floor(cappedSeconds / 10);
    if (stagesCleared <= 0) return;

    const startFloor = slot.floor || 1;
    let currF = startFloor;
    let currS = (slot.stage || 1) + stagesCleared;

    while (currS > 10) {
      currS -= 10;
      currF++;
    }

    const endFloor = currF;
    const maxUnlocked = Math.max(slot.maxUnlockedFloor || 1, endFloor);

    const silverGained = stagesCleared * (startFloor * 5 + 12);
    const goldGained = Math.floor(stagesCleared / 5);
    const expGained = stagesCleared * (startFloor * 10 + 20);

    const materialsGained: Record<string, number> = {};
    const block = bestiary.find((b) => startFloor >= b.start && startFloor <= b.end) || bestiary[0];
    const drops = block ? block.drops : [];

    if (drops && drops.length > 0) {
      const numDrops = Math.floor(stagesCleared / 3);
      for (let i = 0; i < numDrops; i++) {
        const randDrop = drops[Math.floor(Math.random() * drops.length)];
        if (randDrop) {
          materialsGained[randDrop.id] = (materialsGained[randDrop.id] || 0) + 1;
        }
      }
    }

    setPlayerSilver((prev) => prev + silverGained);
    setPlayerGold((prev) => prev + goldGained);
    setCurrentFloor(endFloor);
    setMaxUnlockedFloor(maxUnlocked);
    setCurrentStage(currS);

    setPlayerInventory((prev) => {
      const updatedMats = { ...prev.materials };
      for (const [matId, qty] of Object.entries(materialsGained)) {
        updatedMats[matId] = (updatedMats[matId] || 0) + qty;
      }
      return { ...prev, materials: updatedMats };
    });

    activeTeam.forEach((h) => {
      let curExp = h.exp + expGained;
      let curLvl = h.level;
      let curMaxExp = h.maxExp;
      let curMaxHp = h.maxHp;
      let curAtk = h.atk;
      let curDef = h.def;

      while (curExp >= curMaxExp) {
        curExp -= curMaxExp;
        curLvl++;
        curMaxExp = curLvl * 100;
        curMaxHp += h.stars * 15;
        curAtk += h.stars * 3;
        curDef += h.stars * 2;
      }

      h.level = curLvl;
      h.exp = curExp;
      h.maxExp = curMaxExp;
      h.maxHp = curMaxHp;
      h.hp = Math.min(curMaxHp, h.hp + Math.floor(curMaxHp * 0.2));
      h.atk = curAtk;
      h.def = curDef;
    });

    setOfflineRewardSummary({
      elapsedSeconds,
      stagesCleared,
      startFloor,
      endFloor,
      silverGained,
      goldGained,
      expGained,
      materialsGained,
    });
  };

  const saveCurrentState = () => {
    if (!currentSaveId) return;
    const saveData: SaveSlot = {
      id: currentSaveId,
      name: saveName,
      icon: saveIcon,
      silver: playerSilver,
      gold: playerGold,
      floor: currentFloor,
      maxUnlockedFloor: maxUnlockedFloor,
      stage: currentStage,
      date: new Date().toLocaleDateString(),
      inventory: playerInventory,
      activeBuffs: activeBuffs,
      persistentFormation: persistentFormation,
      lastSavedTimestamp: Date.now(),
      heroesState: allHeroes.map((h) => ({
        id: h.id,
        unlocked: h.unlocked,
        inTeam: h.inTeam,
        level: h.level,
        exp: h.exp,
        hp: h.hp,
        maxHp: h.maxHp,
        mp: h.mp,
        maxMp: h.maxMp,
        atk: h.atk,
        mag: h.mag,
        def: h.def,
        res: h.res,
        spd: h.spd,
        crt: h.crt,
        equip: h.equip,
        equippedActiveSkills: h.equippedActiveSkills || [],
        equippedPassiveSkills: h.equippedPassiveSkills || [],
      })),
    };
    saveGame(saveData);
  };

  const startNewGame = (name: string, icon: string) => {
    const db = buildInitialHeroesDatabase();
    const ones = db.filter((h) => h.stars === 1).sort(() => Math.random() - 0.5);
    const starters = ones.slice(0, 3);
    starters.forEach((h) => {
      h.unlocked = true;
      h.inTeam = true;
    });

    const formation = Array(9).fill(null);
    const defaultPositions = [2, 5, 8];
    starters.forEach((h, i) => {
      formation[defaultPositions[i]] = h.id;
    });

    const newId = 'save_' + Date.now();
    const finalName = name.trim() ? name.trim() : 'Aventureiro Principal';
    const finalIcon = icon || '🛡️';

    setAllHeroes(db);
    setMyTeam(starters);
    setPersistentFormation(formation);
    setSaveName(finalName);
    setSaveIcon(finalIcon);
    setPlayerSilver(500);
    setPlayerGold(0);
    setCurrentFloor(1);
    setMaxUnlockedFloor(1);
    setCurrentStage(1);
    setPlayerInventory({ materials: {}, equipments: [] });
    setActiveBuffs(null);
    setCurrentSaveId(newId);
    setSelectedHero(starters[0]);
    setHubTab('camp');
    setScreen('hub');

    const saveData: SaveSlot = {
      id: newId,
      name: finalName,
      icon: finalIcon,
      silver: 500,
      gold: 0,
      floor: 1,
      maxUnlockedFloor: 1,
      stage: 1,
      date: new Date().toLocaleDateString(),
      inventory: { materials: {}, equipments: [] },
      activeBuffs: null,
      persistentFormation: formation,
      lastSavedTimestamp: Date.now(),
      heroesState: db.map((h) => ({
        id: h.id,
        unlocked: h.unlocked,
        inTeam: h.inTeam,
        level: h.level,
        exp: h.exp,
        hp: h.hp,
        maxHp: h.maxHp,
        mp: h.mp,
        maxMp: h.maxMp,
        atk: h.atk,
        mag: h.mag,
        def: h.def,
        res: h.res,
        spd: h.spd,
        crt: h.crt,
        equip: h.equip,
        equippedActiveSkills: h.equippedActiveSkills || [],
        equippedPassiveSkills: h.equippedPassiveSkills || [],
      })),
    };
    saveGame(saveData);
  };

  const loadGameById = (id: string) => {
    const saves = getSaves();
    const slot = saves.find((s) => s.id === id);
    if (!slot) return;

    const db = buildInitialHeroesDatabase();
    setCurrentSaveId(slot.id);
    setSaveName(slot.name);
    setSaveIcon(slot.icon || '🛡️');
    setPlayerSilver(slot.silver || 0);
    setPlayerGold(slot.gold || 0);
    setCurrentFloor(slot.floor || 1);
    setMaxUnlockedFloor(slot.maxUnlockedFloor || 1);
    setCurrentStage(slot.stage || 1);
    setPlayerInventory(slot.inventory || { materials: {}, equipments: [] });
    setActiveBuffs(slot.activeBuffs || null);

    if (slot.heroesState) {
      slot.heroesState.forEach((saved) => {
        const h = db.find((x) => x.id === saved.id);
        if (h) {
          Object.assign(h, saved);
          if (!h.equip) {
            h.equip = { 0: null, 1: null, 2: null, 3: null, 4: null, 5: null, 6: null, 7: null, 8: null };
          }
        }
      });
    }

    setAllHeroes(db);
    const activeTeam = db.filter((h) => h.inTeam);
    setMyTeam(activeTeam);

    const formation = slot.persistentFormation || Array(9).fill(null);
    formation.forEach((heroId, i) => {
      if (heroId && !activeTeam.some((x) => x.id === heroId)) {
        formation[i] = null;
      }
    });

    if (activeTeam.length > 0 && formation.every((x) => x === null)) {
      const positions = [2, 5, 8, 1, 4, 7, 0, 3, 6];
      activeTeam.forEach((h, i) => {
        if (i < positions.length) formation[positions[i]] = h.id;
      });
    }

    setPersistentFormation(formation);
    setSelectedHero(activeTeam.length > 0 ? activeTeam[0] : db.find((h) => h.unlocked) || null);
    setHubTab('camp');
    setScreen('hub');

    // Calculate background/offline progress rewards
    calculateOfflineRewards(slot, activeTeam, db);
  };

  // Background ticker while in Hub
  useEffect(() => {
    if (screen !== 'hub' || myTeam.length === 0 || !currentSaveId) return;

    const interval = setInterval(() => {
      setCurrentStage((prevStage) => {
        if (prevStage >= 10) {
          setCurrentFloor((prevFloor) => {
            const nextF = prevFloor + 1;
            setMaxUnlockedFloor((maxF) => Math.max(maxF, nextF));
            return nextF;
          });
          return 1;
        }
        return prevStage + 1;
      });

      const silverReward = currentFloor * 4 + 5;
      setPlayerSilver((s) => s + silverReward);

      setAllHeroes((prevHeroes) =>
        prevHeroes.map((h) => {
          if (!h.inTeam) return h;
          let curExp = h.exp + currentFloor * 8;
          let curLvl = h.level;
          let curMaxExp = h.maxExp;
          let curMaxHp = h.maxHp;
          let curAtk = h.atk;
          let curDef = h.def;

          while (curExp >= curMaxExp) {
            curExp -= curMaxExp;
            curLvl++;
            curMaxExp = curLvl * 100;
            curMaxHp += h.stars * 15;
            curAtk += h.stars * 3;
            curDef += h.stars * 2;
          }

          return {
            ...h,
            level: curLvl,
            exp: curExp,
            maxExp: curMaxExp,
            maxHp: curMaxHp,
            atk: curAtk,
            def: curDef,
          };
        })
      );
    }, 10000);

    return () => clearInterval(interval);
  }, [screen, myTeam, currentFloor, currentSaveId]);

  // Periodic Auto-save every 15s
  useEffect(() => {
    if (!currentSaveId || screen === 'title') return;
    const saveTimer = setInterval(() => {
      saveCurrentState();
    }, 15000);
    return () => clearInterval(saveTimer);
  }, [currentSaveId, screen, playerSilver, playerGold, currentFloor, currentStage, allHeroes, playerInventory]);

  const deleteSaveById = (id: string) => {
    deleteSave(id);
  };

  const performRecruitment = (count: number) => {
    const cost = count === 1 ? 10 : count === 5 ? 50 : 100;
    if (playerGold < cost) {
      return [];
    }

    setPlayerGold((prev) => prev - cost);

    const recruitedList: {
      id: number;
      name: string;
      sub: string;
      race: string;
      charClass: string;
      stars: number;
      icon: string;
      hp: number;
      atk: number;
      def: number;
    }[] = [];

    const updatedHeroes = [...allHeroes];
    for (let i = 0; i < count; i++) {
      const rand = Math.random() * 100;
      let stars = 1;
      if (rand < 72) stars = 1;
      else if (rand < 92) stars = 2;
      else if (rand < 98.5) stars = 3;
      else if (rand < 99.8) stars = 4;
      else stars = 5;

      let candidates = updatedHeroes.filter((h) => h.stars === stars && !h.unlocked);
      if (candidates.length === 0) {
        candidates = updatedHeroes.filter((h) => h.stars === stars);
      }
      if (candidates.length === 0) {
        candidates = updatedHeroes;
      }

      const picked = candidates[Math.floor(Math.random() * candidates.length)];
      picked.unlocked = true;

      recruitedList.push({
        id: picked.id,
        name: picked.name,
        sub: picked.sub || '',
        race: picked.race || 'Humano',
        charClass: picked.charClass || 'Guerreiro',
        stars: picked.stars || 1,
        icon: picked.icon || '🛡️',
        hp: picked.maxHp || 100,
        atk: picked.atk || 20,
        def: picked.def || 10,
      });
    }

    setAllHeroes(updatedHeroes);
    setTimeout(() => saveCurrentState(), 50);
    return recruitedList;
  };

  const addToTeam = (heroId: number): boolean => {
    if (myTeam.length >= 5) return false;
    const hero = allHeroes.find((h) => h.id === heroId);
    if (!hero) return false;

    hero.inTeam = true;
    const newTeam = [...myTeam, hero];
    setMyTeam(newTeam);

    const emptyIdx = persistentFormation.findIndex((x) => x === null);
    if (emptyIdx !== -1) {
      const newForm = [...persistentFormation];
      newForm[emptyIdx] = hero.id;
      setPersistentFormation(newForm);
    }

    setTimeout(() => saveCurrentState(), 50);
    return true;
  };

  const removeFromTeam = (heroId: number) => {
    const hero = allHeroes.find((h) => h.id === heroId);
    if (hero) hero.inTeam = false;

    setMyTeam((prev) => prev.filter((h) => h.id !== heroId));
    setPersistentFormation((prev) => prev.map((id) => (id === heroId ? null : id)));
    setTimeout(() => saveCurrentState(), 50);
  };

  const autoAssembleTeam = () => {
    setAllHeroes((prev) => {
      const copy = [...prev];
      copy.forEach((h) => (h.inTeam = false));
      const unlocked = copy.filter((h) => h.unlocked);
      unlocked.sort((a, b) => (b.stars !== a.stars ? b.stars - a.stars : b.level - a.level));
      const chosen = unlocked.slice(0, 5);
      chosen.forEach((h) => (h.inTeam = true));

      const chosenIds = new Set(chosen.map((h) => h.id));

      // Keep existing positions in persistentFormation for heroes that remain chosen
      setPersistentFormation((prevForm) => {
        const updatedForm = prevForm.map((id) => (id !== null && chosenIds.has(id) ? id : null));

        // Find chosen heroes that are not yet placed in the formation
        const unplacedHeroes = chosen.filter((h) => !updatedForm.includes(h.id));

        // Fill empty slots with unplaced chosen heroes, prioritizing standard formation positions
        const positionPriority = [2, 5, 8, 1, 4, 7, 0, 3, 6];
        unplacedHeroes.forEach((h) => {
          const emptySlot = positionPriority.find((pos) => updatedForm[pos] === null) ?? updatedForm.findIndex((x) => x === null);
          if (emptySlot !== -1 && emptySlot !== undefined) {
            updatedForm[emptySlot] = h.id;
          }
        });

        return updatedForm;
      });

      setMyTeam(chosen);
      if (chosen.length > 0) setSelectedHero(chosen[0]);
      return copy;
    });
    setTimeout(() => saveCurrentState(), 50);
  };

  const handleFormationClick = (index: number) => {
    if (selectedFormationIndex === null) {
      if (persistentFormation[index] !== null) {
        setSelectedFormationIndex(index);
      }
    } else {
      const newForm = [...persistentFormation];
      const temp = newForm[selectedFormationIndex];
      newForm[selectedFormationIndex] = newForm[index];
      newForm[index] = temp;
      setPersistentFormation(newForm);
      setSelectedFormationIndex(null);
      setTimeout(() => saveCurrentState(), 50);
    }
  };

  const cookRecipeById = (recipeId: string): boolean => {
    const recipe = cookingRecipes.find((r) => r.id === recipeId);
    if (!recipe) return false;

    for (const mat in recipe.req) {
      const available = playerInventory.materials[mat] || 0;
      if (available < recipe.req[mat]) return false;
    }

    setPlayerInventory((prev) => {
      const newMats = { ...prev.materials };
      for (const mat in recipe.req) {
        newMats[mat] -= recipe.req[mat];
      }
      return { ...prev, materials: newMats };
    });

    setActiveBuffs({ recipeId: recipe.id, buff: recipe.buff });
    setTimeout(() => saveCurrentState(), 50);
    return true;
  };

  const craftEquipById = (equipBaseId: string): boolean => {
    const base = equipmentDB.find((e) => e.id === equipBaseId);
    if (!base || playerSilver < base.cost) return false;

    for (const mat in base.req) {
      const available = playerInventory.materials[mat] || 0;
      if (available < base.req[mat]) return false;
    }

    setPlayerSilver((prev) => prev - base.cost);
    setPlayerInventory((prev) => {
      const newMats = { ...prev.materials };
      for (const mat in base.req) {
        newMats[mat] -= base.req[mat];
      }
      const newEquip: EquippedItem = {
        instanceId: 'eq_' + Date.now() + Math.floor(Math.random() * 1000),
        baseId: base.id,
        quality: 1,
      };
      return {
        materials: newMats,
        equipments: [...prev.equipments, newEquip],
      };
    });

    setTimeout(() => saveCurrentState(), 50);
    return true;
  };

  const refineEquipInstance = (instanceId: string): boolean => {
    const eq = playerInventory.equipments.find((e) => e.instanceId === instanceId);
    if (!eq) return false;
    const base = equipmentDB.find((b) => b.id === eq.baseId);
    if (!base || eq.quality >= 5) return false;

    let mat = 'osso_lascado';
    let qty = eq.quality * 2;
    if (base.rarity === 2) { mat = 'minerio_ferro'; qty = eq.quality * 2; }
    else if (base.rarity === 3) { mat = 'cristal_arcano'; qty = eq.quality + 1; }
    else if (base.rarity === 4) { mat = 'escama_dura'; qty = eq.quality; }
    else if (base.rarity === 5) { mat = 'alma_guardiao'; qty = eq.quality; }
    else if (base.rarity === 6) { mat = 'coracao_torre'; qty = 1; }

    const silverCost = eq.quality * 50;

    if ((playerInventory.materials[mat] || 0) < qty || playerSilver < silverCost) {
      return false;
    }

    setPlayerSilver((prev) => prev - silverCost);
    setPlayerInventory((prev) => {
      const newMats = { ...prev.materials };
      newMats[mat] -= qty;
      const updatedEquip = prev.equipments.map((item) =>
        item.instanceId === instanceId ? { ...item, quality: item.quality + 1 } : item
      );
      return { materials: newMats, equipments: updatedEquip };
    });

    setTimeout(() => saveCurrentState(), 50);
    return true;
  };

  const equipItemToHero = (heroId: number, slotType: number, instanceId: string) => {
    const item = playerInventory.equipments.find((e) => e.instanceId === instanceId);
    if (!item) return;

    setAllHeroes((prev) =>
      prev.map((h) => {
        if (h.id === heroId) {
          const updated = {
            ...h,
            equip: { ...h.equip, [slotType]: item },
          };
          if (selectedHero?.id === heroId) setSelectedHero(updated);
          setMyTeam((team) => team.map((t) => (t.id === heroId ? updated : t)));
          return updated;
        }
        return h;
      })
    );

    setTimeout(() => saveCurrentState(), 50);
  };

  const unequipItemFromHero = (heroId: number, slotType: number) => {
    setAllHeroes((prev) =>
      prev.map((h) => {
        if (h.id === heroId) {
          const updated = {
            ...h,
            equip: { ...h.equip, [slotType]: null },
          };
          if (selectedHero?.id === heroId) setSelectedHero(updated);
          setMyTeam((team) => team.map((t) => (t.id === heroId ? updated : t)));
          return updated;
        }
        return h;
      })
    );

    setTimeout(() => saveCurrentState(), 50);
  };

  const discardEquipInstance = (instanceId: string) => {
    setPlayerInventory((prev) => ({
      ...prev,
      equipments: prev.equipments.filter((e) => e.instanceId !== instanceId),
    }));

    // Automatically unequip this item from any hero who currently has it equipped
    setAllHeroes((prev) =>
      prev.map((h) => {
        if (!h.equip) return h;
        let changed = false;
        const updatedEquip = { ...h.equip };
        Object.keys(updatedEquip).forEach((key) => {
          const slotNum = Number(key);
          if (updatedEquip[slotNum]?.instanceId === instanceId) {
            updatedEquip[slotNum] = null;
            changed = true;
          }
        });
        if (changed) {
          const updatedHero = { ...h, equip: updatedEquip };
          if (selectedHero?.id === h.id) setSelectedHero(updatedHero);
          setMyTeam((team) => team.map((t) => (t.id === h.id ? updatedHero : t)));
          return updatedHero;
        }
        return h;
      })
    );

    setTimeout(() => saveCurrentState(), 50);
  };

  const equipActiveSkillToHero = (heroId: number, skillId: string) => {
    setAllHeroes((prev) =>
      prev.map((h) => {
        if (h.id === heroId) {
          let current = [...(h.equippedActiveSkills || [])];
          if (current.includes(skillId)) {
            current = current.filter((id) => id !== skillId);
          } else {
            if (current.length >= 2) current.shift();
            current.push(skillId);
          }
          const updated = { ...h, equippedActiveSkills: current };
          if (selectedHero?.id === heroId) setSelectedHero(updated);
          setMyTeam((team) => team.map((t) => (t.id === heroId ? updated : t)));
          return updated;
        }
        return h;
      })
    );
    setTimeout(() => saveCurrentState(), 50);
  };

  const equipPassiveSkillToHero = (heroId: number, skillId: string) => {
    setAllHeroes((prev) =>
      prev.map((h) => {
        if (h.id === heroId) {
          let current = [...(h.equippedPassiveSkills || [])];
          if (current.includes(skillId)) {
            current = current.filter((id) => id !== skillId);
          } else {
            if (current.length >= 2) current.shift();
            current.push(skillId);
          }
          const updated = { ...h, equippedPassiveSkills: current };
          if (selectedHero?.id === heroId) setSelectedHero(updated);
          setMyTeam((team) => team.map((t) => (t.id === heroId ? updated : t)));
          return updated;
        }
        return h;
      })
    );
    setTimeout(() => saveCurrentState(), 50);
  };

  const learnSkillForHero = (heroId: number, skillId: string, silverCost: number) => {
    if (playerSilver < silverCost) {
      return false;
    }

    setPlayerSilver((prev) => Math.max(0, prev - silverCost));

    setAllHeroes((prev) =>
      prev.map((h) => {
        if (h.id === heroId) {
          const currentUnlocked = h.unlockedSkills ? [...h.unlockedSkills] : [];
          if (!currentUnlocked.includes(skillId)) {
            currentUnlocked.push(skillId);
          }
          const updated = { ...h, unlockedSkills: currentUnlocked };
          if (selectedHero?.id === heroId) setSelectedHero(updated);
          setMyTeam((team) => team.map((t) => (t.id === heroId ? updated : t)));
          return updated;
        }
        return h;
      })
    );

    setTimeout(() => saveCurrentState(), 50);
    return true;
  };

  const selectFloorNode = (floor: number) => {
    setCurrentFloor(floor);
    setCurrentStage(1);
    setIsLoopMode(false);
    saveCurrentState();
    setScreen('battle');
  };

  const clearActiveBuff = () => {
    setActiveBuffs(null);
  };

  const applyBattleVictory = (
    silverGained: number,
    goldGained: number,
    lootItems: { id: string; qty: number }[],
    updatedHeroesList?: Hero[]
  ) => {
    if (silverGained > 0) setPlayerSilver((prev) => prev + silverGained);
    if (goldGained > 0) setPlayerGold((prev) => prev + goldGained);

    if (lootItems.length > 0) {
      setPlayerInventory((prev) => {
        const newMats = { ...prev.materials };
        lootItems.forEach((l) => {
          newMats[l.id] = (newMats[l.id] || 0) + l.qty;
        });
        return { ...prev, materials: newMats };
      });
    }

    if (updatedHeroesList && updatedHeroesList.length > 0) {
      setAllHeroes((prev) =>
        prev.map((h) => {
          const updated = updatedHeroesList.find((u) => u.id === h.id);
          if (updated) {
            return {
              ...h,
              level: updated.level,
              exp: updated.exp,
              maxExp: updated.maxExp,
              maxHp: updated.maxHp,
              atk: updated.atk,
              def: updated.def,
              hp: updated.maxHp,
            };
          }
          return h;
        })
      );

      setMyTeam((prev) =>
        prev.map((h) => {
          const updated = updatedHeroesList.find((u) => u.id === h.id);
          if (updated) {
            return {
              ...h,
              level: updated.level,
              exp: updated.exp,
              maxExp: updated.maxExp,
              maxHp: updated.maxHp,
              atk: updated.atk,
              def: updated.def,
              hp: updated.maxHp,
            };
          }
          return h;
        })
      );

      if (selectedHero) {
        const updated = updatedHeroesList.find((u) => u.id === selectedHero.id);
        if (updated) {
          setSelectedHero((prev) =>
            prev
              ? {
                  ...prev,
                  level: updated.level,
                  exp: updated.exp,
                  maxExp: updated.maxExp,
                  maxHp: updated.maxHp,
                  atk: updated.atk,
                  def: updated.def,
                  hp: updated.maxHp,
                }
              : null
          );
        }
      }
    }

    setTimeout(() => saveCurrentState(), 50);
  };

  const returnToTitle = () => {
    saveCurrentState();
    setScreen('title');
  };

  useEffect(() => {
    if (currentSaveId) {
      saveCurrentState();
    }
  }, [
    playerSilver,
    playerGold,
    currentFloor,
    maxUnlockedFloor,
    currentStage,
    playerInventory,
    activeBuffs,
  ]);

  return (
    <GameContext.Provider
      value={{
        screen,
        setScreen,
        hubTab,
        setHubTab,
        currentSaveId,
        saveName,
        saveIcon,
        playerSilver,
        playerGold,
        currentFloor,
        setCurrentFloor,
        maxUnlockedFloor,
        setMaxUnlockedFloor,
        currentStage,
        setCurrentStage,
        playerInventory,
        activeBuffs,
        allHeroes,
        myTeam,
        persistentFormation,
        selectedHero,
        setSelectedHero,
        selectedDetailTab,
        setSelectedDetailTab,
        selectedFormationIndex,
        setSelectedFormationIndex,
        isLoopMode,
        setIsLoopMode,
        offlineRewardSummary,
        closeOfflineSummary,
        startNewGame,
        loadGameById,
        deleteSaveById,
        saveCurrentState,
        performRecruitment,
        addToTeam,
        removeFromTeam,
        autoAssembleTeam,
        handleFormationClick,
        cookRecipeById,
        craftEquipById,
        refineEquipInstance,
        equipItemToHero,
        unequipItemFromHero,
        discardEquipInstance,
        equipActiveSkillToHero,
        equipPassiveSkillToHero,
        learnSkillForHero,
        selectFloorNode,
        returnToTitle,
        applyBattleVictory,
        clearActiveBuff,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame must be used within a GameProvider');
  return context;
};
