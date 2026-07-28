import React, { useState, useEffect, useRef } from 'react';
import { useGame } from '../../context/GameContext';
import { Hero, Monster } from '../../types/game';
import { bestiary, equipmentDB, allMaterials, equipTypeNames, rarityNames } from '../../data/gameData';
import { LootModal } from '../modals/LootModal';
import { X, Swords, Package, ChevronDown, ChevronUp, Coins, Zap, Trash2, Shield } from 'lucide-react';

interface DamagePopup {
  id: string;
  val: number;
  isCrit: boolean;
  isHeal?: boolean;
  side: 'hero' | 'monster';
  slotIdx: number;
}

export const BattleScreen: React.FC = () => {
  const {
    screen,
    setScreen,
    setHubTab,
    myTeam,
    persistentFormation,
    currentFloor,
    setCurrentFloor,
    maxUnlockedFloor,
    setMaxUnlockedFloor,
    currentStage,
    setCurrentStage,
    activeBuffs,
    clearActiveBuff,
    isLoopMode,
    setIsLoopMode,
    applyBattleVictory,
    playerSilver,
    playerGold,
    playerInventory,
    discardEquipInstance,
  } = useGame();

  const [heroGridSlots, setHeroGridSlots] = useState<(Hero | null)[]>(Array(9).fill(null));
  const [monsterGridSlots, setMonsterGridSlots] = useState<(Monster | null)[]>(Array(9).fill(null));
  const [selectedHeroSlotIndex, setSelectedHeroSlotIndex] = useState<number | null>(null);
  const [pendingLoot, setPendingLoot] = useState<{ id: string; qty: number }[]>([]);
  const [pendingSilver, setPendingSilver] = useState<number>(0);
  const [pendingGold, setPendingGold] = useState<number>(0);
  const [isSpeed2x, setIsSpeed2x] = useState<boolean>(false);
  const [showLootModal, setShowLootModal] = useState(false);
  const [showBackpackModal, setShowBackpackModal] = useState(false);
  const [showDropsPanel, setShowDropsPanel] = useState(true);
  const [transitionText, setTransitionText] = useState<string | null>(null);
  const [deletingEqId, setDeletingEqId] = useState<string | null>(null);

  // Damage popups & hit animation states
  const [damagePopups, setDamagePopups] = useState<DamagePopup[]>([]);
  const [hitSlotHero, setHitSlotHero] = useState<number | null>(null);
  const [hitSlotMonster, setHitSlotMonster] = useState<number | null>(null);
  const [attackingSlotHero, setAttackingSlotHero] = useState<number | null>(null);
  const [attackingSlotMonster, setAttackingSlotMonster] = useState<number | null>(null);
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  const battleIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isWaveTransitioningRef = useRef<boolean>(false);

  // Helper to trigger floating damage or heal popup
  const triggerDamagePopup = (
    val: number,
    isCrit: boolean,
    side: 'hero' | 'monster',
    slotIdx: number,
    isHeal: boolean = false
  ) => {
    const newPopup: DamagePopup = {
      id: Math.random().toString(),
      val,
      isCrit,
      isHeal,
      side,
      slotIdx,
    };
    setDamagePopups((prev) => {
      // Keep only up to 1 existing popup for the same slot so they NEVER stack into a tower
      const filtered = prev.filter((p) => !(p.side === side && p.slotIdx === slotIdx));
      return [...filtered, newPopup];
    });
    setTimeout(() => {
      setDamagePopups((prev) => prev.filter((p) => p.id !== newPopup.id));
    }, 600);

    if (!isHeal) {
      if (side === 'hero') {
        setHitSlotHero(slotIdx);
        setTimeout(() => setHitSlotHero(null), 250);
      } else {
        setHitSlotMonster(slotIdx);
        setTimeout(() => setHitSlotMonster(null), 250);
      }
    }
  };

  // Pick target based on column weight system
  // Hero grid: Col 2 (Right) = FRENTE (85%), Col 1 = MEIO (10%), Col 0 = FUNDO (5%)
  // Monster grid: Col 0 (Left) = FRENTE (85%), Col 1 = MEIO (10%), Col 2 = FUNDO (5%)
  const pickTarget = (slotsArray: (Hero | Monster | null)[], isHeroSideTarget: boolean) => {
    const aliveWithWeight: { entity: Hero | Monster; index: number; weight: number }[] = [];

    for (let i = 0; i < slotsArray.length; i++) {
      const ent = slotsArray[i];
      if (ent && ent.hp > 0) {
        const col = i % 3;
        let weight = 5;
        if (isHeroSideTarget) {
          if (col === 2) weight = 85;
          else if (col === 1) weight = 10;
          else weight = 5;
        } else {
          if (col === 0) weight = 85;
          else if (col === 1) weight = 10;
          else weight = 5;
        }
        aliveWithWeight.push({ entity: ent, index: i, weight });
      }
    }

    if (aliveWithWeight.length === 0) return null;

    const totalWeight = aliveWithWeight.reduce((sum, item) => sum + item.weight, 0);
    const randomVal = Math.random() * totalWeight;
    let currentSum = 0;

    for (const item of aliveWithWeight) {
      currentSum += item.weight;
      if (randomVal <= currentSum) return item;
    }

    return aliveWithWeight[aliveWithWeight.length - 1];
  };

  // Setup initial battle state
  useEffect(() => {
    if (screen !== 'battle') {
      if (battleIntervalRef.current) clearInterval(battleIntervalRef.current);
      return;
    }

    isWaveTransitioningRef.current = false;
    setCurrentStage(1);

    // Initialize Hero Stats with equipment + active buffs
    let hpMult = 1;
    let atkMult = 1;
    let defMult = 1;

    if (activeBuffs) {
      if (activeBuffs.buff.type === 'maxHp') hpMult = activeBuffs.buff.val;
      if (activeBuffs.buff.type === 'atk') atkMult = activeBuffs.buff.val;
      if (activeBuffs.buff.type === 'def') defMult = activeBuffs.buff.val;
    }

    const preparedHeroes = myTeam.map((hero) => {
      let totalHp = hero.maxHp;
      let totalAtk = hero.atk;
      let totalDef = hero.def;
      let totalSpd = hero.spd;

      for (let key in hero.equip) {
        const eq = hero.equip[key];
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

      const bMaxHp = Math.floor(totalHp * hpMult);
      return {
        ...hero,
        battleMaxHp: bMaxHp,
        hp: bMaxHp,
        battleAtk: Math.floor(totalAtk * atkMult),
        battleDef: Math.floor(totalDef * defMult),
        battleSpd: Math.floor(totalSpd),
      };
    });

    clearActiveBuff();

    // Fill Hero Grid
    const newHeroGrid = Array(9).fill(null);
    persistentFormation.forEach((heroId, i) => {
      if (heroId) {
        const found = preparedHeroes.find((h) => h.id === heroId);
        if (found) newHeroGrid[i] = found;
      }
    });
    setHeroGridSlots(newHeroGrid);

    // Setup initial monsters (Wave 1)
    setupWaveMonsters(currentFloor, 1, preparedHeroes);

    return () => {
      if (battleIntervalRef.current) clearInterval(battleIntervalRef.current);
    };
  }, [screen, currentFloor]);

  const setupWaveMonsters = (
    floor: number,
    stage: number,
    currentHeroes: Hero[]
  ) => {
    const block = bestiary.find((b) => floor >= b.start && floor <= b.end) || bestiary[0];
    const newMonsterGrid = Array(9).fill(null);

    // Calculate Active Team Power / Star Dynamic Balancing (ONLY ALIVE HEROES)
    const activeHeroes = currentHeroes.filter((h) => h && h.hp > 0);
    const activeCount = Math.max(1, activeHeroes.length);

    const maxStars = activeHeroes.length > 0 ? Math.max(...activeHeroes.map((h) => h.stars || 1)) : 1;
    const avgStars = activeHeroes.length > 0 ? activeHeroes.reduce((acc, h) => acc + (h.stars || 1), 0) / activeHeroes.length : 1;
    const avgLvl = activeHeroes.length > 0 ? activeHeroes.reduce((acc, h) => acc + (h.level || 1), 0) / activeHeroes.length : 1;

    // Smoother scaling formula so early floors are accessible and fun
    const starMultiplier = 1 + (maxStars - 1) * 0.25 + (avgStars - 1) * 0.15;
    const levelMultiplier = 1 + Math.max(0, avgLvl - 1) * 0.05;
    const statMult = starMultiplier * levelMultiplier;

    const baseHp = Math.floor((floor * 18 + 35) * statMult);
    const baseAtk = Math.floor((floor * 2.5 + 5) * statMult);
    const baseDef = Math.floor((floor * 1.5 + 2) * statMult);
    const monsterLvl = Math.max(floor, Math.floor(floor + (maxStars - 1) + (avgLvl - 1)));

    const isBossFloor = floor % 10 === 0;
    const isMiniBossFloor = floor % 5 === 0 && !isBossFloor;
    const isBossStage = stage === 10;

    const mobsList = (block && block.mobs && block.mobs.length > 0) ? block.mobs : [{ name: 'Slime', profile: 'Tanque' as const, icon: '🟢' }];

    // Column slots for 3x3 grid (0,3,6 = FRENTE | 1,4,7 = MEIO | 2,5,8 = FUNDO)
    const frontSlots = [0, 3, 6];
    const midSlots = [1, 4, 7];
    const backSlots = [2, 5, 8];

    if (isBossStage) {
      if (isBossFloor) {
        const rawB = block?.b || { name: 'Senhor da Masmorra', profile: 'Guerreiro' as const, icon: '👑' };
        const bossData = typeof rawB === 'string' ? { name: rawB, profile: 'Guerreiro' as const, icon: '👑' } : rawB;
        // Boss stands ALONE in slot 3 (Middle row of front line)
        newMonsterGrid[3] = {
          name: bossData.name || 'Chefe Supremo',
          profile: bossData.profile || 'Guerreiro',
          category: 'Boss',
          maxHp: baseHp * 12,
          hp: baseHp * 12,
          maxMp: 300,
          mp: 300,
          atk: Math.floor(baseAtk * 2.8),
          mag: Math.floor(baseAtk * 2.8),
          def: Math.floor(baseDef * 2.5),
          res: Math.floor(baseDef * 2.5),
          spd: floor + 12,
          crt: 15,
          exp: floor * 200,
          level: monsterLvl + 3,
          isBoss: true,
          activeSkills: [],
          passiveSkills: [],
        };
      } else if (isMiniBossFloor) {
        const rawMb = block?.mb || { name: 'Guardião Sombrio', profile: 'Guerreiro' as const, icon: '👹' };
        const mbData = typeof rawMb === 'string' ? { name: rawMb, profile: 'Guerreiro' as const, icon: '👹' } : rawMb;
        // Mini-Boss stands ALONE in slot 3 (Middle row of front line)
        newMonsterGrid[3] = {
          name: mbData.name || 'Mini-Boss',
          profile: mbData.profile || 'Guerreiro',
          category: 'Mini Boss',
          maxHp: baseHp * 7,
          hp: baseHp * 7,
          maxMp: 150,
          mp: 150,
          atk: Math.floor(baseAtk * 2.0),
          mag: Math.floor(baseAtk * 2.0),
          def: Math.floor(baseDef * 1.8),
          res: Math.floor(baseDef * 1.8),
          spd: floor + 10,
          crt: 10,
          exp: floor * 100,
          level: monsterLvl + 2,
          isMiniBoss: true,
          activeSkills: [],
          passiveSkills: [],
        };
      } else {
        // Regular stage 10 on non-boss floors
        const mobRaw = mobsList[0];
        const mobData = typeof mobRaw === 'string' ? { name: mobRaw, profile: 'Guerreiro' as const, icon: '👾' } : (mobRaw || { name: 'Inimigo Obscuro', profile: 'Guerreiro' as const, icon: '👾' });
        newMonsterGrid[0] = {
          name: mobData.name || 'Inimigo Obscuro',
          profile: mobData.profile || 'Guerreiro',
          category: 'Normal',
          maxHp: baseHp,
          hp: baseHp,
          maxMp: 50,
          mp: 50,
          atk: baseAtk,
          mag: baseAtk,
          def: baseDef,
          res: baseDef,
          spd: floor + 5,
          crt: 5,
          exp: floor * 15,
          level: monsterLvl,
          activeSkills: [],
          passiveSkills: [],
        };

        // Add minions for regular non-boss floor stage 10
        const minionCount = Math.min(3, activeCount);
        for (let m = 1; m <= minionCount; m++) {
          const mRaw = mobsList[m % mobsList.length];
          const mData = typeof mRaw === 'string' ? { name: mRaw, profile: 'Guerreiro' as const, icon: '👾' } : (mRaw || { name: 'Inimigo Obscuro', profile: 'Guerreiro' as const, icon: '👾' });
          const slotIdx = m * 2;
          if (slotIdx < 9) {
            newMonsterGrid[slotIdx] = {
              name: mData.name || 'Inimigo Obscuro',
              profile: mData.profile || 'Guerreiro',
              category: 'Normal',
              maxHp: Math.floor(baseHp * 0.8),
              hp: Math.floor(baseHp * 0.8),
              maxMp: 50,
              mp: 50,
              atk: Math.floor(baseAtk * 0.9),
              mag: Math.floor(baseAtk * 0.9),
              def: Math.floor(baseDef * 0.8),
              res: Math.floor(baseDef * 0.8),
              spd: floor + 4,
              crt: 5,
              exp: floor * 10,
              level: monsterLvl,
              activeSkills: [],
              passiveSkills: [],
            };
          }
        }
      }
    } else {
      // Full 3x3 Grid Density Formula: up to 9 monsters for full grid tactical battles
      const minM = Math.min(3, activeCount);
      const maxM = Math.min(9, activeCount * 2 + 2);
      const monsterCount = Math.min(9, Math.max(1, Math.floor(Math.random() * (maxM - minM + 1)) + minM));

      // Fill grid slots (Front, Mid, Back columns)
      for (let k = 0; k < monsterCount; k++) {
        const mobRaw = mobsList[k % mobsList.length];
        const mobData = typeof mobRaw === 'string' ? { name: mobRaw, profile: 'Guerreiro' as const, icon: '👾' } : (mobRaw || { name: 'Inimigo Obscuro', profile: 'Guerreiro' as const, icon: '👾' });

        let targetSlot = -1;
        if (frontSlots.length > 0) {
          targetSlot = frontSlots.shift()!;
        } else if (midSlots.length > 0) {
          targetSlot = midSlots.shift()!;
        } else if (backSlots.length > 0) {
          targetSlot = backSlots.shift()!;
        }

        if (targetSlot !== -1) {
          const col = targetSlot % 3;
          let hpMultiplier = 1;
          let atkMultiplier = 1;
          let defMultiplier = 1;
          let profileType: 'Tanque' | 'Guerreiro' | 'Arqueiro' | 'Mago' = 'Guerreiro';

          if (col === 0) {
            // FRONT: Tanky (More HP & Armor)
            hpMultiplier = 1.35;
            atkMultiplier = 0.95;
            defMultiplier = 1.2;
            profileType = 'Tanque';
          } else if (col === 1) {
            // MID: Balanced
            hpMultiplier = 1.0;
            atkMultiplier = 1.05;
            defMultiplier = 1.0;
            profileType = 'Guerreiro';
          } else {
            // BACK: Sniper / Damage
            hpMultiplier = 0.75;
            atkMultiplier = 1.35;
            defMultiplier = 0.8;
            profileType = 'Arqueiro';
          }

          const mHp = Math.max(12, Math.floor(baseHp * hpMultiplier));
          const mAtk = Math.max(1, Math.floor(baseAtk * atkMultiplier));
          const mDef = Math.max(1, Math.floor(baseDef * defMultiplier));

          newMonsterGrid[targetSlot] = {
            name: mobData.name || 'Inimigo Obscuro',
            profile: mobData.profile || profileType,
            category: 'Normal',
            maxHp: mHp,
            hp: mHp,
            maxMp: 50,
            mp: 50,
            atk: mAtk,
            mag: mAtk,
            def: mDef,
            res: mDef,
            spd: floor + 5,
            crt: 5,
            exp: floor * 15,
            level: monsterLvl,
            activeSkills: [],
            passiveSkills: [],
          };
        }
      }
    }

    setMonsterGridSlots(newMonsterGrid);
  };

  // Auto Battle Turn Loop
  useEffect(() => {
    if (screen !== 'battle' || showLootModal || transitionText) return;

    if (battleIntervalRef.current) clearInterval(battleIntervalRef.current);

    battleIntervalRef.current = setInterval(() => {
      if (isWaveTransitioningRef.current) return;

      setMonsterGridSlots((prevMonsterGrid) => {
        const aliveMonsters = prevMonsterGrid.filter((m): m is Monster => m !== null && m.hp > 0);

        if (aliveMonsters.length === 0) {
          if (!isWaveTransitioningRef.current) {
            setHeroGridSlots((currentHeroes) => {
              handleWaveVictory(currentHeroes);
              return currentHeroes;
            });
          }
          return prevMonsterGrid;
        }

        let updatedMonsters = [...prevMonsterGrid];

        setHeroGridSlots((prevHeroGrid) => {
          const aliveHeroes = prevHeroGrid.filter((h): h is Hero => h !== null && h.hp > 0);

          if (aliveHeroes.length === 0) {
            if (!isWaveTransitioningRef.current) {
              isWaveTransitioningRef.current = true;
              if (battleIntervalRef.current) clearInterval(battleIntervalRef.current);
              setTransitionText('TODOS OS AVENTUREIROS CAÍRAM! RETORNANDO AO ACAMPAMENTO...');
              setPendingLoot([]);
              setTimeout(() => retreatToCamp(), 1200);
            }
            return prevHeroGrid;
          }

          const updatedHeroes = [...prevHeroGrid];

          // Damage Formula: Balanced armor mitigation with guaranteed minimum 40% scaling so high DEF characters take real damage
          const calcDamage = (atk: number, def: number, isCrit: boolean = false) => {
            const reduction = def * 0.35;
            const baseDmg = Math.max(Math.ceil(atk * 0.4), Math.ceil(atk - reduction));
            return isCrit ? Math.floor(baseDmg * 1.5) : baseDmg;
          };

          // 1. Hero turn action (Attack or Heal)
          const attackerHero = aliveHeroes[Math.floor(Math.random() * aliveHeroes.length)];

          // Check if attacker is a Healer class or sub
          const isHealerClass =
            attackerHero.charClass?.includes('Curandeir') ||
            attackerHero.sub?.includes('Curandeir');

          // Find injured ally heroes
          const injuredAllyObjs = updatedHeroes
            .map((h, index) => ({ hero: h, index }))
            .filter((item): item is { hero: Hero; index: number } => {
              if (!item.hero || item.hero.hp <= 0) return false;
              const max = item.hero.battleMaxHp || item.hero.maxHp;
              return item.hero.hp < max;
            });

          if (isHealerClass && injuredAllyObjs.length > 0) {
            // Heal the ally with lowest HP ratio
            injuredAllyObjs.sort((a, b) => {
              const aPct = a.hero.hp / (a.hero.battleMaxHp || a.hero.maxHp);
              const bPct = b.hero.hp / (b.hero.battleMaxHp || b.hero.maxHp);
              return aPct - bPct;
            });

            const targetAlly = injuredAllyObjs[0];
            const hSlotIdx = prevHeroGrid.findIndex((h) => h?.id === attackerHero.id);
            if (hSlotIdx !== -1) {
              setAttackingSlotHero(hSlotIdx);
              setTimeout(() => setAttackingSlotHero(null), 250);
            }

            const healMag = attackerHero.battleMag || attackerHero.mag || attackerHero.atk;
            const healVal = Math.floor(healMag * 1.5 + 15);
            const allyMax = targetAlly.hero.battleMaxHp || targetAlly.hero.maxHp;
            const newHp = Math.min(allyMax, targetAlly.hero.hp + healVal);
            const actualHeal = newHp - targetAlly.hero.hp;

            updatedHeroes[targetAlly.index] = {
              ...targetAlly.hero,
              hp: newHp,
            };

            triggerDamagePopup(actualHeal, false, 'hero', targetAlly.index, true);
            setActionBanner(`✨ ${attackerHero.name} curou ${targetAlly.hero.name} em +${actualHeal} de vida!`);
          } else {
            // Standard Attack on Monster
            const targetMonsterObj = pickTarget(prevMonsterGrid, false);

            if (targetMonsterObj) {
              const mIndex = targetMonsterObj.index;
              const targetMonster = targetMonsterObj.entity as Monster;

              if (updatedMonsters[mIndex]) {
                const hSlotIdx = prevHeroGrid.findIndex((h) => h?.id === attackerHero.id);
                if (hSlotIdx !== -1) {
                  setAttackingSlotHero(hSlotIdx);
                  setTimeout(() => setAttackingSlotHero(null), 250);
                }

                const atkVal = attackerHero.battleAtk || attackerHero.atk;
                const isCrit = Math.random() < 0.15;
                const dmg = calcDamage(atkVal, targetMonster.def, isCrit);

                triggerDamagePopup(dmg, isCrit, 'monster', mIndex);
                setActionBanner(`⚔️ ${attackerHero.name} atacou ${targetMonster.name} causando ${dmg} de dano${isCrit ? ' (CRÍTICO!)' : ''}`);

                const newMonsterHp = targetMonster.hp - dmg;

                if (newMonsterHp <= 0) {
                  // Monster slain
                  updatedMonsters[mIndex] = { ...targetMonster, hp: 0 };

                  // EXP
                  const expShare = Math.floor(targetMonster.exp / aliveHeroes.length);
                  updatedHeroes.forEach((h, hIdx) => {
                    if (h && h.hp > 0) {
                      let curExp = h.exp + expShare;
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

                      updatedHeroes[hIdx] = {
                        ...h,
                        level: curLvl,
                        exp: curExp,
                        maxExp: curMaxExp,
                        maxHp: curMaxHp,
                        atk: curAtk,
                        def: curDef,
                        battleMaxHp: curMaxHp,
                        hp: Math.min(curMaxHp, h.hp + Math.floor(curMaxHp * 0.1)),
                      };
                    }
                  });

                  // Drop Loot & Currency Accumulation (Rewarded ONLY at End of Floor!)
                  let mSilver = currentFloor * 2 + Math.floor(Math.random() * 3) + 2;
                  let mGold = 0;

                  if (targetMonster.isBoss) {
                    mSilver = currentFloor * 15 + Math.floor(Math.random() * 10) + 15;
                    mGold = Math.floor(Math.random() * 8) + 8; // Bosses drop 8 - 15 gold
                  } else if (targetMonster.isMiniBoss) {
                    mSilver = currentFloor * 8 + Math.floor(Math.random() * 5) + 6;
                    mGold = Math.floor(Math.random() * 3) + 2; // Minibosses drop 2 - 4 gold
                  }

                  setPendingSilver((prev) => prev + mSilver);
                  if (mGold > 0) setPendingGold((prev) => prev + mGold);

                  // Material drops (balanced chance: ~15% normal, 35% miniboss, 100% boss)
                  const block = bestiary.find((b) => currentFloor >= b.start && currentFloor <= b.end) || bestiary[0];
                  const dropsPool = targetMonster.isBoss
                    ? block.bossDrops
                    : targetMonster.isMiniBoss
                    ? block.miniBossDrops
                    : block.drops;

                  const dropMult = targetMonster.isBoss ? 1.0 : targetMonster.isMiniBoss ? 0.35 : 0.15;

                  dropsPool.forEach((loot) => {
                    if (Math.random() <= (loot.ch / 100) * dropMult) {
                      setPendingLoot((prev) => {
                        const existing = prev.find((p) => p.id === loot.id);
                        if (existing) {
                          return prev.map((p) => (p.id === loot.id ? { ...p, qty: p.qty + 1 } : p));
                        }
                        return [...prev, { id: loot.id, qty: 1 }];
                      });
                    }
                  });
                } else {
                  updatedMonsters[mIndex] = { ...targetMonster, hp: newMonsterHp };
                }
              }
            }
          }

          // 2. Active Monster turn attack on Heroes
          const activeMonsters = updatedMonsters.filter((m): m is Monster => m !== null && m.hp > 0);
          if (activeMonsters.length > 0) {
            const attackerMonster = activeMonsters[Math.floor(Math.random() * activeMonsters.length)];
            const targetHeroObj = pickTarget(updatedHeroes, true);

            if (targetHeroObj) {
              const hIndex = targetHeroObj.index;
              const targetHero = targetHeroObj.entity as Hero;

              if (updatedHeroes[hIndex] && targetHero.hp > 0) {
                const mSlotIdx = updatedMonsters.findIndex((m) => m && m.hp > 0 && m.name === attackerMonster.name);
                if (mSlotIdx !== -1) {
                  setAttackingSlotMonster(mSlotIdx);
                  setTimeout(() => setAttackingSlotMonster(null), 250);
                }

                const heroDef = targetHero.battleDef || targetHero.def;
                const isCrit = Math.random() < 0.1;
                const rawDmg = calcDamage(attackerMonster.atk, heroDef, isCrit);
                const heroDmg = Math.max(1, Math.floor((rawDmg * 2) / 3));

                triggerDamagePopup(heroDmg, isCrit, 'hero', hIndex);
                setActionBanner(`💥 ${attackerMonster.name} atingiu ${targetHero.name} causando ${heroDmg} de dano!`);

                updatedHeroes[hIndex] = {
                  ...targetHero,
                  hp: Math.max(0, targetHero.hp - heroDmg),
                };
              }
            }
          }

          return updatedHeroes;
        });

        return updatedMonsters;
      });
    }, isSpeed2x ? 450 : 950);

    return () => {
      if (battleIntervalRef.current) clearInterval(battleIntervalRef.current);
    };
  }, [screen, showLootModal, transitionText, currentFloor, currentStage, isSpeed2x]);

  // Handle Wave Victory & Stage Progression
  const handleWaveVictory = (currentHeroes: (Hero | null)[]) => {
    if (isWaveTransitioningRef.current) return;
    isWaveTransitioningRef.current = true;

    if (battleIntervalRef.current) clearInterval(battleIntervalRef.current);

    // Heal surviving heroes
    const healedHeroes = currentHeroes.map((h, slotIdx) => {
      if (h && h.hp > 0) {
        const bMax = h.battleMaxHp || h.maxHp;
        const healAmt = Math.min(bMax - h.hp, Math.floor(bMax * 0.15));
        if (healAmt > 0) {
          triggerDamagePopup(healAmt, false, 'hero', slotIdx, true);
        }
        return {
          ...h,
          hp: Math.min(bMax, h.hp + Math.floor(bMax * 0.15)),
        };
      }
      return h;
    });

    setHeroGridSlots(healedHeroes);

    const transTimeout = isSpeed2x ? 600 : 1200;

    setTimeout(() => {
      if (currentStage < 10) {
        // Advance to next Wave in same floor
        const nextStage = currentStage + 1;
        setCurrentStage(nextStage);
        const aliveOnly = healedHeroes.filter((h): h is Hero => h !== null && h.hp > 0);
        setupWaveMonsters(currentFloor, nextStage, aliveOnly);
        setTimeout(() => {
          isWaveTransitioningRef.current = false;
        }, isSpeed2x ? 150 : 300);
      } else {
        // Wave 10 Completed (Floor Cleared! Rewards delivered ONLY at end of floor)
        const isBossFloor = currentFloor % 10 === 0;
        const isMiniBossFloor = currentFloor % 5 === 0 && !isBossFloor;
        const floorGoldBonus = isBossFloor ? 10 : isMiniBossFloor ? 5 : 1;

        const activeHeroesList = healedHeroes.filter((h): h is Hero => h !== null);
        applyBattleVictory(pendingSilver, pendingGold + floorGoldBonus, pendingLoot, activeHeroesList);

        if (isLoopMode) {
          // Loop mode active: repeat the floor!
          setTransitionText(`MODO LOOP ATIVO: REPETINDO O ANDAR ${currentFloor}...`);
          setTimeout(() => {
            setTransitionText(null);
            setCurrentStage(1);
            setPendingSilver(0);
            setPendingGold(0);
            setPendingLoot([]);
            const aliveOnly = healedHeroes.filter((h): h is Hero => h !== null && h.hp > 0);
            setupWaveMonsters(currentFloor, 1, aliveOnly);
            isWaveTransitioningRef.current = false;
          }, transTimeout);
        } else {
          // Loop mode inactive: auto advance to next floor!
          const nextFloor = currentFloor + 1;
          if (nextFloor > maxUnlockedFloor) {
            setMaxUnlockedFloor(nextFloor);
          }
          setTransitionText(`ANDAR ${currentFloor} CONCLUÍDO! AVANÇANDO PARA O ANDAR ${nextFloor}...`);
          setTimeout(() => {
            setTransitionText(null);
            setCurrentFloor(nextFloor);
            setCurrentStage(1);
            setPendingSilver(0);
            setPendingGold(0);
            setPendingLoot([]);
            isWaveTransitioningRef.current = false;
          }, transTimeout);
        }
      }
    }, isSpeed2x ? 250 : 500);
  };

  const retreatToCamp = () => {
    if (battleIntervalRef.current) clearInterval(battleIntervalRef.current);
    const activeHeroesList = heroGridSlots.filter((h): h is Hero => h !== null);
    // Sync level & stat gains when retreating, but withhold floor drops/currency since floor was not finished
    applyBattleVictory(0, 0, [], activeHeroesList);
    setPendingSilver(0);
    setPendingGold(0);
    setPendingLoot([]);
    setHubTab('camp');
    setScreen('hub');
  };

  const handleHeroSlotClick = (i: number) => {
    if (selectedHeroSlotIndex === null) {
      if (heroGridSlots[i]) setSelectedHeroSlotIndex(i);
    } else {
      const newSlots = [...heroGridSlots];
      const temp = newSlots[selectedHeroSlotIndex];
      newSlots[selectedHeroSlotIndex] = newSlots[i];
      newSlots[i] = temp;
      setHeroGridSlots(newSlots);
      setSelectedHeroSlotIndex(null);
    }
  };

  if (screen !== 'battle') return null;

  // Header wave progress color rules
  const isBossOrMiniBossFloor = currentFloor % 5 === 0;

  return (
    <div className="relative w-screen h-screen bg-slate-950 text-slate-100 flex flex-col p-3 md:p-4 font-mono select-none overflow-hidden">
      {/* Transition Screen Overlay */}
      {transitionText && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-center gap-3">
          <h2 className="text-xl md:text-2xl font-black text-amber-400 uppercase tracking-widest animate-pulse text-center px-4">
            {transitionText}
          </h2>
          <span className="text-xs text-slate-400 uppercase">Preparando os monstros...</span>
        </div>
      )}

      {/* Battle Header Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex flex-col gap-2 shrink-0 mb-3 shadow-2xl z-20">
        <div className="relative flex justify-between items-center w-full">
          {/* Left Controls: 2X Speed & Loop Mode */}
          <div className="flex items-center gap-2.5 z-10">
            <button
              onClick={() => setIsSpeed2x(!isSpeed2x)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black uppercase transition-all border cursor-pointer ${
                isSpeed2x
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-slate-100'
              }`}
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>{isSpeed2x ? '2X VELOCIDADE' : '1X VELOCIDADE'}</span>
            </button>

            {/* Straight vertical separator line */}
            <div className="w-[1.5px] h-4 bg-slate-700/80 mx-1 self-center" />

            <label className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase cursor-pointer hover:text-amber-300 transition-colors">
              <input
                type="checkbox"
                checked={isLoopMode}
                onChange={(e) => setIsLoopMode(e.target.checked)}
                className="accent-amber-500 w-4 h-4 rounded cursor-pointer"
              />
              <span>MODO LOOP</span>
            </label>
          </div>

          {/* Center: Floor Indicator - Perfectly Centered Absolutely */}
          <div className="absolute left-1/2 -translate-x-1/2 text-sm md:text-base font-black text-amber-400 uppercase tracking-wider flex items-center gap-2 pointer-events-none">
            <Swords className="w-4.5 h-4.5 text-amber-400" />
            <span>ANDAR {currentFloor}</span>
          </div>

          {/* Right: Correr Button */}
          <div className="flex items-center gap-2 z-10">
            <button
              onClick={retreatToCamp}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-950/60 hover:bg-rose-900 border border-rose-700 text-rose-300 font-bold text-xs uppercase rounded-lg transition-all cursor-pointer shadow-sm"
            >
              <X className="w-3.5 h-3.5" />
              <span>Correr</span>
            </button>
          </div>
        </div>

        {/* Waves Progress Bar */}
        <div className="w-full h-2.5 bg-slate-950 border border-slate-800 rounded-full flex overflow-hidden p-0.5">
          {Array.from({ length: 10 }).map((_, idx) => {
            const waveNum = idx + 1;
            const isDone = waveNum < currentStage;
            const isCurrent = waveNum === currentStage;

            let barColor = 'bg-slate-800/80'; // Default gray for unreached

            if (idx === 9 && isBossOrMiniBossFloor) {
              // The 10th segment on Boss / MiniBoss floor starts RED from the very beginning!
              if (isDone || isCurrent) {
                barColor = 'bg-rose-600 shadow-sm shadow-rose-500/80 ring-1 ring-rose-400';
              } else {
                barColor = 'bg-rose-950 border border-rose-600/80 animate-pulse';
              }
            } else if (isDone || isCurrent) {
              barColor = 'bg-sky-500 shadow-sm shadow-sky-500/50';
            }

            return (
              <div
                key={idx}
                className={`flex-1 mx-0.5 rounded-sm transition-all duration-300 ${barColor}`}
              />
            );
          })}
        </div>
      </div>

      {/* Main Tactical Arena */}
      <div className="flex-1 flex items-center justify-between gap-3 md:gap-6 min-h-0 relative">
        {/* Left Side: Adventurers 3x3 Grid */}
        <div className="flex-1 flex flex-col h-full max-h-[540px]">
          <div className="grid grid-cols-3 grid-rows-3 gap-1.5 sm:gap-2 flex-1 content-center">
            {heroGridSlots.map((hero, i) => {
              const isHit = hitSlotHero === i;
              const isAttacker = attackingSlotHero === i;
              const slotPopups = damagePopups.filter((p) => p.side === 'hero' && p.slotIdx === i);

              if (!hero) {
                return (
                  <div
                    key={i}
                    onClick={() => handleHeroSlotClick(i)}
                    className="bg-slate-950/40 border-2 border-dashed border-slate-800/80 rounded-xl flex items-center justify-center cursor-pointer hover:border-amber-500/40 transition-all min-h-[95px] sm:min-h-[115px]"
                  />
                );
              }

              const isDead = hero.hp <= 0;
              const isSelected = selectedHeroSlotIndex === i;
              const bMaxHp = hero.battleMaxHp || hero.maxHp;
              const hpPct = Math.max(0, Math.min(100, (hero.hp / bMaxHp) * 100));
              const heroMp = hero.mp ?? 100;
              const heroMaxMp = hero.maxMp ?? 100;
              const mpPct = Math.max(0, Math.min(100, (heroMp / heroMaxMp) * 100));
              const heroExp = hero.exp ?? 0;
              const heroMaxExp = hero.maxExp ?? 100;
              const expPct = Math.max(0, Math.min(100, (heroExp / heroMaxExp) * 100));

              return (
                <div
                  key={i}
                  onClick={() => handleHeroSlotClick(i)}
                  className={`relative bg-[#080d1a] border-2 rounded-xl p-1.5 sm:p-2 flex flex-col justify-between cursor-pointer transition-all min-h-[110px] sm:min-h-[125px] ${
                    isAttacker
                      ? 'border-amber-400 bg-amber-500/20 ring-2 ring-amber-400/60 shadow-lg z-10'
                      : isHit
                      ? 'border-rose-500 bg-rose-950/90 ring-4 ring-rose-500/80 shadow-lg z-10'
                      : isSelected
                      ? 'border-amber-400 shadow-lg shadow-amber-500/30'
                      : isDead
                      ? 'border-slate-800 opacity-40 grayscale'
                      : 'border-sky-900 hover:border-amber-500/50'
                  }`}
                >
                  {/* Floating Damage & Heal Text - Animated Float Up */}
                  {slotPopups.map((popup) => (
                    <div
                      key={popup.id}
                      className={`absolute -top-3 left-1/2 font-black z-30 pointer-events-none whitespace-nowrap px-2 py-0.5 rounded-lg shadow-xl uppercase animate-float-up ${
                        popup.isHeal
                          ? 'text-emerald-300 text-xs sm:text-sm bg-emerald-950/95 border-2 border-emerald-400 ring-2 ring-emerald-400/40'
                          : popup.isCrit
                          ? 'text-yellow-300 text-xs sm:text-sm bg-amber-950/95 border-2 border-yellow-400 ring-2 ring-yellow-400/40'
                          : 'text-rose-300 text-[10px] sm:text-xs bg-rose-950/95 border border-rose-500'
                      }`}
                    >
                      {popup.isHeal
                        ? `💚 +${popup.val}`
                        : `${popup.isCrit ? '💥 CRÍTICO! ' : ''}-${popup.val}`}
                    </div>
                  ))}

                  {/* Top Inner Box Header */}
                  <div className="bg-[#040711] border border-slate-800/80 rounded-lg p-1 flex flex-col items-center relative mb-2 pb-1.5">
                    <span className="text-[8px] sm:text-[9px] text-amber-400 font-bold leading-none mb-0.5">
                      {'★'.repeat(hero.stars || 1)}
                    </span>
                    <span className="text-lg sm:text-xl my-0.5">{hero.icon}</span>
                    <div className="text-[10px] sm:text-[11px] font-bold text-slate-100 truncate w-full text-center leading-tight">
                      {hero.name}
                    </div>
                    <div className="text-[8px] sm:text-[9px] font-bold text-slate-400 uppercase truncate w-full text-center leading-tight mb-1.5">
                      {hero.charClass}
                    </div>
                    {/* Level Badge Floating At Bottom Center with clearance */}
                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-[#080d1a] border border-slate-700/80 rounded-md px-1.5 py-[0.5px] text-[8px] sm:text-[9px] font-black text-emerald-400 tracking-wider shadow z-10 whitespace-nowrap">
                      LV. {hero.level || 1}
                    </div>
                  </div>

                  {/* Bottom Stats Bars (VIDA, MANA, EXP) */}
                  <div className="flex flex-col gap-0.5 pt-0.5">
                    {/* VIDA */}
                    <div className="flex flex-col gap-0.5">
                      <div className="flex justify-between text-[7px] sm:text-[8px] font-extrabold text-slate-300 tracking-wider">
                        <span>VIDA</span>
                        <span>{hero.hp}/{bMaxHp}</span>
                      </div>
                      <div className="w-full h-1 sm:h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800/80">
                        <div
                          className="h-full bg-rose-500 rounded-full transition-all duration-300"
                          style={{ width: `${hpPct}%` }}
                        />
                      </div>
                    </div>

                    {/* MANA */}
                    <div className="flex flex-col gap-0.5">
                      <div className="flex justify-between text-[7px] sm:text-[8px] font-extrabold text-slate-300 tracking-wider">
                        <span>MANA</span>
                        <span>{heroMp}/{heroMaxMp}</span>
                      </div>
                      <div className="w-full h-1 sm:h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800/80">
                        <div
                          className="h-full bg-sky-500 rounded-full transition-all duration-300"
                          style={{ width: `${mpPct}%` }}
                        />
                      </div>
                    </div>

                    {/* EXP */}
                    <div className="flex flex-col gap-0.5">
                      <div className="flex justify-between text-[7px] sm:text-[8px] font-extrabold text-slate-300 tracking-wider">
                        <span>EXP</span>
                        <span>{heroExp}/{heroMaxExp}</span>
                      </div>
                      <div className="w-full h-1 sm:h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800/80">
                        <div
                          className="h-full bg-amber-400 rounded-full transition-all duration-300"
                          style={{ width: `${expPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Center VS Badge */}
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-slate-900 border-2 border-amber-500/50 flex items-center justify-center font-black text-amber-400 text-xs md:text-sm shrink-0 shadow-2xl shadow-amber-500/20 z-10">
          VS
        </div>

        {/* Right Side: Monsters 3x3 Grid */}
        <div className="flex-1 flex flex-col h-full max-h-[540px]">
          <div className="grid grid-cols-3 grid-rows-3 gap-1.5 sm:gap-2 flex-1 content-center">
            {monsterGridSlots.map((monster, i) => {
              const isHit = hitSlotMonster === i;
              const isAttacker = attackingSlotMonster === i;
              const slotPopups = damagePopups.filter((p) => p.side === 'monster' && p.slotIdx === i);

              if (!monster) {
                return (
                  <div
                    key={i}
                    className="bg-slate-950/40 border-2 border-dashed border-slate-800/80 rounded-xl min-h-[110px] sm:min-h-[125px]"
                  />
                );
              }

              const isDead = monster.hp <= 0;
              const hpPct = Math.max(0, Math.min(100, (monster.hp / monster.maxHp) * 100));
              const monsterMp = monster.mp ?? 50;
              const monsterMaxMp = monster.maxMp ?? 50;
              const mpPct = Math.max(0, Math.min(100, (monsterMp / monsterMaxMp) * 100));

              return (
                <div
                  key={i}
                  className={`relative bg-[#080d1a] border-2 rounded-xl p-1.5 sm:p-2 flex flex-col justify-between transition-all min-h-[110px] sm:min-h-[125px] ${
                    isAttacker
                      ? 'border-rose-400 bg-rose-500/20 ring-2 ring-rose-400/60 shadow-lg z-10'
                      : isHit
                      ? 'border-amber-400 bg-amber-950/90 ring-4 ring-amber-400/80 shadow-lg z-10'
                      : monster.isBoss
                      ? 'border-amber-500/80 bg-amber-950/20 shadow-lg shadow-amber-500/20'
                      : monster.isMiniBoss
                      ? 'border-rose-700/80 bg-rose-950/20 shadow-lg shadow-rose-500/20'
                      : 'border-cyan-900/60'
                  } ${isDead ? 'opacity-30 grayscale' : ''}`}
                >
                  {/* Floating Damage Text - Animated Float Up */}
                  {slotPopups.map((popup) => (
                    <div
                      key={popup.id}
                      className={`absolute -top-3 left-1/2 font-black z-30 pointer-events-none whitespace-nowrap px-2 py-0.5 rounded-lg shadow-xl uppercase animate-float-up ${
                        popup.isCrit
                          ? 'text-yellow-300 text-xs sm:text-sm bg-amber-950/95 border-2 border-yellow-400 ring-2 ring-yellow-400/40'
                          : 'text-amber-300 text-[10px] sm:text-xs bg-slate-950/95 border border-amber-500/60'
                      }`}
                    >
                      {popup.isCrit ? '💥 CRÍTICO! ' : ''}-{popup.val}
                    </div>
                  ))}

                  {/* Top Inner Box Header */}
                  <div className="bg-[#040711] border border-slate-800/80 rounded-lg p-1 flex flex-col items-center relative mb-2 pb-1.5">
                    <span className="text-[8px] sm:text-[9px] text-amber-400 font-bold leading-none mb-0.5">
                      {monster.isBoss ? '★★★' : monster.isMiniBoss ? '★★' : '★'}
                    </span>
                    <span className="text-lg sm:text-xl my-0.5">
                      {monster.isBoss ? '👑' : monster.isMiniBoss ? '👹' : '👾'}
                    </span>
                    <div className="text-[10px] sm:text-[11px] font-bold text-slate-100 truncate w-full text-center leading-tight mb-1.5">
                      {monster.name}
                    </div>
                    {/* Level Badge Floating At Bottom Center with clearance */}
                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-[#080d1a] border border-slate-700/80 rounded-md px-1.5 py-[0.5px] text-[8px] sm:text-[9px] font-black text-emerald-400 tracking-wider shadow z-10 whitespace-nowrap">
                      LV. {monster.level || currentFloor}
                    </div>
                  </div>

                  {/* Bottom Stats Bars (VIDA, MANA - NO EXP) */}
                  <div className="flex flex-col gap-0.5 pt-0.5">
                    {/* VIDA */}
                    <div className="flex flex-col gap-0.5">
                      <div className="flex justify-between text-[7px] sm:text-[8px] font-extrabold text-slate-300 tracking-wider">
                        <span>VIDA</span>
                        <span>{monster.hp}/{monster.maxHp}</span>
                      </div>
                      <div className="w-full h-1 sm:h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800/80">
                        <div
                          className="h-full bg-rose-500 rounded-full transition-all duration-300"
                          style={{ width: `${hpPct}%` }}
                        />
                      </div>
                    </div>

                    {/* MANA */}
                    <div className="flex flex-col gap-0.5">
                      <div className="flex justify-between text-[7px] sm:text-[8px] font-extrabold text-slate-300 tracking-wider">
                        <span>MANA</span>
                        <span>{monsterMp}/{monsterMaxMp}</span>
                      </div>
                      <div className="w-full h-1 sm:h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800/80">
                        <div
                          className="h-full bg-sky-500 rounded-full transition-all duration-300"
                          style={{ width: `${mpPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Victory Loot Collection Modal */}
      {showLootModal && (
        <LootModal
          lootItems={pendingLoot}
          onCollect={() => {
            setShowLootModal(false);
            setPendingLoot([]);
          }}
        />
      )}
    </div>
  );
};

