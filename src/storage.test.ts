import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  getAllHighscores,
  getHighscore,
  loadSavedLevel,
  saveLevel,
  setHighscore,
} from './storage';

class MemoryStorage implements Storage {
  private store = new Map<string, string>();
  get length(): number {
    return this.store.size;
  }
  clear(): void {
    this.store.clear();
  }
  getItem(key: string): string | null {
    return this.store.has(key) ? this.store.get(key)! : null;
  }
  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }
  removeItem(key: string): void {
    this.store.delete(key);
  }
  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }
}

describe('storage highscore cache & saved states', () => {
  const originalWindow = (globalThis as { window?: unknown }).window;
  let storage: MemoryStorage;

  beforeEach(() => {
    storage = new MemoryStorage();
    (globalThis as { window?: unknown }).window = { localStorage: storage };
  });

  afterEach(() => {
    if (originalWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = originalWindow;
    }
  });

  it('keeps cached highscores coherent when localStorage changes externally', () => {
    expect(getHighscore('lv_a')).toBeNull();
    setHighscore('lv_a', 5);
    expect(getHighscore('lv_a')).toBe(5);
    expect(getAllHighscores()).toEqual({ lv_a: 5 });

    // Mutating the returned copy must not corrupt internal cache
    const copy = getAllHighscores();
    copy.lv_a = 999;
    expect(getHighscore('lv_a')).toBe(5);

    // External localStorage overwrite invalidates cache automatically
    storage.setItem('loopingDice:highscores', JSON.stringify({ lv_a: 3, lv_b: 7 }));
    expect(getHighscore('lv_a')).toBe(3);
    expect(getHighscore('lv_b')).toBe(7);

    // External localStorage.clear() clears cached values
    storage.clear();
    expect(getHighscore('lv_a')).toBeNull();
    expect(getAllHighscores()).toEqual({});
  });

  it('round-trips saved level state and ignores corrupt JSON', () => {
    saveLevel('lv_test', {
      numMoves: 4,
      board: ['0', '1', '2', '3'],
      initial: ['3', '2', '1', '0'],
      goal: ['0', '1', '2', '3'],
      rules: 'BASIC|BASIC|NONE',
      undoStack: ['BASIC H F 0'],
      redoStack: [],
    });

    const loaded = loadSavedLevel('lv_test');
    expect(loaded).not.toBeNull();
    expect(loaded!.numMoves).toBe(4);
    expect(loaded!.rules).toBe('BASIC|BASIC|NONE');

    storage.setItem('loopingDice:save:lv_corrupt', '{not json');
    expect(loadSavedLevel('lv_corrupt')).toBeNull();
  });
});
