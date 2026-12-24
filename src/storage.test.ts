import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  exportProgressCode,
  getAllHighscores,
  getHighscore,
  importProgressBackup,
  loadSavedLevel,
  parseProgressCode,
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

  it('exports, validates, merges, and replaces progress backups cleanly', () => {
    setHighscore('lv_1', 6);
    setHighscore('lv_2', 10);

    const code = exportProgressCode();
    expect(code.startsWith('LD1:')).toBe(true);

    // Whitespace-tolerant parse
    const parsed = parseProgressCode(`  ${code.slice(0, 10)}\n${code.slice(10)}  `);
    expect(parsed).not.toBeNull();
    expect(parsed!.highscores).toEqual({ lv_1: 6, lv_2: 10 });

    // Reject malformed payloads
    expect(parseProgressCode('not-a-code')).toBeNull();
    expect(parseProgressCode('LD1:!!!invalid!!!')).toBeNull();
    expect(parseProgressCode(`LD1:${btoa(JSON.stringify({ v: 2, highscores: {} }))}`)).toBeNull();
    expect(
      parseProgressCode(`LD1:${btoa(JSON.stringify({ v: 1, highscores: { lv_1: -3 } }))}`),
    ).toBeNull();

    // Merge keeps the better (lower) move count for each level
    storage.clear();
    setHighscore('lv_1', 4); // local is better than backup's 6
    setHighscore('lv_2', 15); // backup's 10 is better than local's 15
    setHighscore('lv_local_only', 8);

    const merged = importProgressBackup(parsed!, 'merge');
    expect(merged).toEqual({ totalLevels: 3, updatedCount: 1 });
    expect(getAllHighscores()).toEqual({ lv_1: 4, lv_2: 10, lv_local_only: 8 });

    // Replace overwrites local scores cleanly
    const replaced = importProgressBackup(parsed!, 'replace');
    expect(replaced).toEqual({ totalLevels: 2, updatedCount: 2 });
    expect(getAllHighscores()).toEqual({ lv_1: 6, lv_2: 10 });
  });
});
