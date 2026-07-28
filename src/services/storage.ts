import { SaveSlot } from '../types/game';

const LOCAL_STORAGE_KEY = 'dungeon_feast_saves';

export const getSaves = (): SaveSlot[] => {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to read saves from localStorage:', err);
    return [];
  }
};

export const saveGame = (saveData: SaveSlot): void => {
  try {
    const saves = getSaves();
    const index = saves.findIndex((s) => s.id === saveData.id);
    if (index >= 0) {
      saves[index] = saveData;
    } else {
      saves.push(saveData);
    }
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(saves));
  } catch (err) {
    console.error('Failed to save game to localStorage:', err);
  }
};

export const deleteSave = (id: string): SaveSlot[] => {
  try {
    const saves = getSaves().filter((s) => s.id !== id);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(saves));
    return saves;
  } catch (err) {
    console.error('Failed to delete save from localStorage:', err);
    return [];
  }
};
