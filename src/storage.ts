import { ThemeMode } from './data/strings';
import { SavedLevelState } from './engine/gameSession';

const HIGHSCORES_KEY = 'loopingDice:highscores';
const LEVEL_FINGERPRINTS_KEY = 'loopingDice:levelFingerprints';
const SAVES_PREFIX = 'loopingDice:save:';
const RECENT_INFINITY_KEY = 'loopingDice:recentInfinity';
const THEME_KEY = 'loopingDice:theme';
const SOUND_KEY = 'loopingDice:sound';
const SIDEBAR_KEY = 'loopingDice:sidebarOpen';
const EXPANDED_PACKS_KEY = 'loopingDice:expandedPacks';

export type ThemePreference = 'system' | ThemeMode;

export interface RecentInfinityEntry {
  params: string;
  seed?: string;
}

function safeGetItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetItem(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore quota/private-mode errors gracefully
  }
}

function safeRemoveItem(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

export function getAllHighscores(): Record<string, number> {
  const raw = safeGetItem(HIGHSCORES_KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function getHighscore(levelId: string): number | null {
  const scores = getAllHighscores();
  const val = scores[levelId];
  return typeof val === 'number' && Number.isFinite(val) ? val : null;
}

export function setHighscore(levelId: string, moves: number): void {
  const scores = getAllHighscores();
  scores[levelId] = moves;
  safeSetItem(HIGHSCORES_KEY, JSON.stringify(scores));
}

export function clearHighscore(levelId: string): void {
  const scores = getAllHighscores();
  delete scores[levelId];
  safeSetItem(HIGHSCORES_KEY, JSON.stringify(scores));
}

export function loadSavedLevel(levelId: string): SavedLevelState | null {
  const raw = safeGetItem(`${SAVES_PREFIX}${levelId}`);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as SavedLevelState;
    if (
      Array.isArray(parsed.initial) &&
      Array.isArray(parsed.board) &&
      Array.isArray(parsed.goal) &&
      Array.isArray(parsed.undoStack) &&
      Array.isArray(parsed.redoStack) &&
      typeof parsed.numMoves === 'number'
    ) {
      return parsed;
    }
  } catch {
    // Ignore corrupt saves
  }
  return null;
}

export function hasSavedLevel(levelId: string): boolean {
  return safeGetItem(`${SAVES_PREFIX}${levelId}`) !== null;
}

export function saveLevel(levelId: string, state: SavedLevelState): void {
  safeSetItem(`${SAVES_PREFIX}${levelId}`, JSON.stringify(state));
}

export function deleteSavedLevel(levelId: string): void {
  safeRemoveItem(`${SAVES_PREFIX}${levelId}`);
}

function getLevelFingerprints(): Record<string, string> {
  const raw = safeGetItem(LEVEL_FINGERPRINTS_KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

/**
 * Tracks each level's content/rules fingerprint so if a level (e.g. a draft) is revised,
 * stale saves and best scores for the old version are cleared automatically.
 */
export function reconcileLevelFingerprint(levelId: string, fingerprint: string): boolean {
  const map = getLevelFingerprints();
  const prev = map[levelId];
  if (prev === fingerprint) return false;
  map[levelId] = fingerprint;
  safeSetItem(LEVEL_FINGERPRINTS_KEY, JSON.stringify(map));
  if (prev !== undefined) {
    deleteSavedLevel(levelId);
    clearHighscore(levelId);
    return true;
  }
  return false;
}

export function getRecentInfinityEntries(): RecentInfinityEntry[] {
  const raw = safeGetItem(RECENT_INFINITY_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const entries: RecentInfinityEntry[] = [];
    for (const item of parsed) {
      if (typeof item === 'string') {
        entries.push({ params: item });
      } else if (item && typeof item === 'object' && typeof item.params === 'string') {
        entries.push({
          params: item.params,
          seed: typeof item.seed === 'string' ? item.seed : undefined,
        });
      }
    }
    return entries;
  } catch {
    return [];
  }
}

export function pushRecentInfinityEntry(params: string, seed?: string): void {
  const key = (e: RecentInfinityEntry) => `${e.params}@${e.seed ?? ''}`;
  const nextEntry: RecentInfinityEntry = seed ? { params, seed } : { params };
  const targetKey = key(nextEntry);
  const existing = getRecentInfinityEntries().filter((e) => key(e) !== targetKey);
  existing.unshift(nextEntry);
  const kept = existing.slice(0, 20);
  safeSetItem(RECENT_INFINITY_KEY, JSON.stringify(kept));
  pruneOrphanedInfinitySaves(kept);
}

function pruneOrphanedInfinitySaves(keptEntries: RecentInfinityEntry[]): void {
  const activeSaveKeys = new Set<string>();
  for (const e of keptEntries) {
    if (e.seed) {
      activeSaveKeys.add(`${SAVES_PREFIX}∞${e.params}@${e.seed}`);
    } else {
      activeSaveKeys.add(`${SAVES_PREFIX}∞${e.params}`);
    }
  }
  try {
    const stale: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(`${SAVES_PREFIX}∞`) && !activeSaveKeys.has(k)) {
        stale.push(k);
      }
    }
    for (const k of stale) {
      window.localStorage.removeItem(k);
    }
  } catch {
    // Ignore
  }
}

export function findResumableInfinitySeed(encodedParams: string): string | null {
  for (const entry of getRecentInfinityEntries()) {
    if (entry.params === encodedParams && entry.seed) {
      if (hasSavedLevel(`∞${encodedParams}@${entry.seed}`)) {
        return entry.seed;
      }
    }
  }
  return null;
}

export function getThemePreference(): ThemePreference {
  const raw = safeGetItem(THEME_KEY);
  if (raw === 'light' || raw === 'dark' || raw === 'system') {
    return raw;
  }
  return 'system';
}

export function setThemePreference(pref: ThemePreference): void {
  safeSetItem(THEME_KEY, pref);
}

export function getSoundEnabled(): boolean {
  const raw = safeGetItem(SOUND_KEY);
  return raw !== 'false';
}

export function setSoundEnabled(enabled: boolean): void {
  safeSetItem(SOUND_KEY, enabled ? 'true' : 'false');
}

export function getSidebarOpen(): boolean {
  const raw = safeGetItem(SIDEBAR_KEY);
  return raw !== 'false';
}

export function setSidebarOpen(open: boolean): void {
  safeSetItem(SIDEBAR_KEY, open ? 'true' : 'false');
}

export function getExpandedPacks(): Set<string> {
  const raw = safeGetItem(EXPANDED_PACKS_KEY);
  if (!raw) return new Set(['intro']);
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed) : new Set(['intro']);
  } catch {
    return new Set(['intro']);
  }
}

export function saveExpandedPacks(expanded: Set<string>): void {
  safeSetItem(EXPANDED_PACKS_KEY, JSON.stringify([...expanded]));
}

const HOME_SCROLL_KEY = 'loopingDice:homeScroll';

// Kept per tab, so it survives a reload but a fresh visit starts at the top.
export function getHomeScroll(): number {
  try {
    return Number(window.sessionStorage.getItem(HOME_SCROLL_KEY)) || 0;
  } catch {
    return 0;
  }
}

export function saveHomeScroll(y: number): void {
  try {
    window.sessionStorage.setItem(HOME_SCROLL_KEY, String(y));
  } catch {
    // Ignore quota/private-mode errors gracefully
  }
}

export function resetAllProgress(): void {
  safeRemoveItem(HIGHSCORES_KEY);
  safeRemoveItem(LEVEL_FINGERPRINTS_KEY);
  safeRemoveItem(RECENT_INFINITY_KEY);
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(SAVES_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      window.localStorage.removeItem(k);
    }
  } catch {
    // Ignore
  }
}
