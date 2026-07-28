export interface EquippedItem {
  instanceId: string;
  baseId: string;
  quality: number; // 1 to 5
}

export interface Skill {
  name: string;
  level: number;
  icon: string;
  desc: string;
}

export interface ActiveSkill {
  id: string;
  name: string;
  icon: string;
  desc: string;
  mpCost: number;
  type: 'physical' | 'magic' | 'heal' | 'buff' | 'debuff' | 'aoe';
  scale: 'atk' | 'mag' | 'def';
  multiplier: number;
  reqLevel?: number;
  silverCost?: number;
  prereqId?: string;
}

export interface PassiveSkill {
  id: string;
  name: string;
  icon: string;
  desc: string;
  statBonus?: {
    atkPct?: number;
    magPct?: number;
    defPct?: number;
    resPct?: number;
    spdPct?: number;
    crtPct?: number;
    hpPct?: number;
    mpPct?: number;
  };
  specialEffect?: 'lifesteal' | 'counter' | 'execute' | 'shield';
  reqLevel?: number;
  silverCost?: number;
  prereqId?: string;
}

export interface Hero {
  id: number;
  name: string;
  sub: string;
  race: string;
  charClass: string;
  stars: number;
  icon: string;
  level: number;
  exp: number;
  maxExp: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  atk: number;
  mag: number;
  def: number;
  res: number;
  spd: number;
  crt: number; // Critical chance % (e.g. 5 = 5%)
  unlocked: boolean;
  inTeam: boolean;
  equip: Record<number, EquippedItem | null>; // 0..8
  equippedActiveSkills: string[]; // max 2 active skill IDs
  equippedPassiveSkills: string[]; // max 2 passive skill IDs
  unlockedSkills?: string[]; // IDs of learned skills
  // Calculated battle properties
  battleMaxHp?: number;
  battleMaxMp?: number;
  battleAtk?: number;
  battleMag?: number;
  battleDef?: number;
  battleRes?: number;
  battleSpd?: number;
  battleCrt?: number;
}

export interface Material {
  id: string;
  name: string;
  icon: string;
}

export interface CookingRecipe {
  id: string;
  name: string;
  icon: string;
  desc: string;
  rarity: number; // 1..6
  req: Record<string, number>;
  buff: {
    type: 'maxHp' | 'atk' | 'def';
    val: number;
  };
}

export interface ActiveBuff {
  recipeId: string;
  buff: {
    type: 'maxHp' | 'atk' | 'def';
    val: number;
  };
}

export interface EquipmentStats {
  atk?: number;
  def?: number;
  hp?: number;
  spd?: number;
}

export interface EquipmentBase {
  id: string;
  name: string;
  type: number; // 0: Weapon, 1: Shield, 2: Helmet, 3: Chest, 4: Pants, 5: Boots, 6: Cape, 7: Necklace, 8: Ring
  rarity: number; // 1..6
  req: Record<string, number>;
  cost: number; // Silver cost
  stats: EquipmentStats;
}

export interface Monster {
  name: string;
  profile: 'Tanque' | 'Guerreiro' | 'Assassino' | 'Arqueiro' | 'Mago' | 'Suporte';
  category: 'Normal' | 'Elite' | 'Mini Boss' | 'Boss';
  maxHp: number;
  hp: number;
  maxMp: number;
  mp: number;
  atk: number;
  mag: number;
  def: number;
  res: number;
  spd: number;
  crt: number;
  exp: number;
  level?: number;
  isBoss?: boolean;
  isMiniBoss?: boolean;
  activeSkills: ActiveSkill[];
  passiveSkills: PassiveSkill[];
}

export interface BestiaryBlock {
  start: number;
  end: number;
  theme: string;
  mobs: { name: string; profile: Monster['profile']; icon: string }[];
  mb: { name: string; profile: Monster['profile']; icon: string };
  b: { name: string; profile: Monster['profile']; icon: string };
  drops: { id: string; ch: number }[];
  miniBossDrops: { id: string; ch: number }[];
  bossDrops: { id: string; ch: number }[];
}

export interface Inventory {
  materials: Record<string, number>;
  equipments: EquippedItem[];
}

export interface SavedHeroState {
  id: number;
  unlocked: boolean;
  inTeam: boolean;
  level: number;
  exp: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  atk: number;
  mag: number;
  def: number;
  res: number;
  spd: number;
  crt: number;
  equip: Record<number, EquippedItem | null>;
  equippedActiveSkills: string[];
  equippedPassiveSkills: string[];
}

export interface SaveSlot {
  id: string;
  name: string;
  icon: string;
  silver: number;
  gold: number;
  floor: number;
  maxUnlockedFloor: number;
  stage: number;
  date: string;
  inventory: Inventory;
  activeBuffs: ActiveBuff | null;
  persistentFormation: (number | null)[];
  heroesState: SavedHeroState[];
  lastSavedTimestamp?: number;
}

export type ScreenType = 'title' | 'load' | 'delete' | 'hub' | 'battle';
export type HubTabType = 'camp' | 'recruit' | 'inventory' | 'cook' | 'forge' | 'refine' | 'dungeon';
export type DetailTabType = 'stats' | 'equipment' | 'skills';
