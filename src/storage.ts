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

interface RecentInfinityEntry {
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

let cachedHighscoresRaw: string | null = null;
let cachedHighscores: Record<string, number> = {};

function readHighscoresMap(): Readonly<Record<string, number>> {
  const raw = safeGetItem(HIGHSCORES_KEY);
  if (raw === cachedHighscoresRaw) {
    return cachedHighscores;
  }
  cachedHighscoresRaw = raw;
  if (!raw) {
    cachedHighscores = {};
    return cachedHighscores;
  }
  try {
    const parsed = JSON.parse(raw);
    cachedHighscores = parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    cachedHighscores = {};
  }
  return cachedHighscores;
}

export function getAllHighscores(): Record<string, number> {
  return { ...readHighscoresMap() };
}

export function getHighscore(levelId: string): number | null {
  const val = readHighscoresMap()[levelId];
  return typeof val === 'number' && Number.isFinite(val) ? val : null;
}

export function setHighscore(levelId: string, moves: number): void {
  const scores = getAllHighscores();
  scores[levelId] = moves;
  const serialized = JSON.stringify(scores);
  safeSetItem(HIGHSCORES_KEY, serialized);
  cachedHighscoresRaw = serialized;
  cachedHighscores = scores;
}

function clearHighscore(levelId: string): void {
  const scores = getAllHighscores();
  delete scores[levelId];
  const serialized = JSON.stringify(scores);
  safeSetItem(HIGHSCORES_KEY, serialized);
  cachedHighscoresRaw = serialized;
  cachedHighscores = scores;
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

function hasSavedLevel(levelId: string): boolean {
  return safeGetItem(`${SAVES_PREFIX}${levelId}`) !== null;
}

export function saveLevel(levelId: string, state: SavedLevelState): void {
  safeSetItem(`${SAVES_PREFIX}${levelId}`, JSON.stringify(state));
}

function deleteSavedLevel(levelId: string): void {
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

export interface ProgressBackup {
  v: 1;
  highscores: Record<string, number>;
  fingerprints?: Record<string, string>;
}

const BACKUP_PREFIX = 'LD1:';

function encodeUtf8Base64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decodeUtf8Base64(b64: string): string {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function exportProgressCode(): string {
  const payload: ProgressBackup = {
    v: 1,
    highscores: getAllHighscores(),
  };
  const fingerprints = getLevelFingerprints();
  if (Object.keys(fingerprints).length > 0) {
    payload.fingerprints = fingerprints;
  }
  return `${BACKUP_PREFIX}${encodeUtf8Base64(JSON.stringify(payload))}`;
}

export function parseProgressCode(rawCode: string): ProgressBackup | null {
  const compact = rawCode.trim().replace(/\s+/g, '');
  if (!compact.startsWith(BACKUP_PREFIX)) return null;
  const encoded = compact.slice(BACKUP_PREFIX.length);
  if (!encoded) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(decodeUtf8Base64(encoded));
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
  const obj = parsed as Record<string, unknown>;
  if (obj.v !== 1) return null;
  if (!obj.highscores || typeof obj.highscores !== 'object' || Array.isArray(obj.highscores)) {
    return null;
  }

  const highscores: Record<string, number> = {};
  for (const [k, v] of Object.entries(obj.highscores as Record<string, unknown>)) {
    if (!k || k.length > 128) return null;
    if (typeof v !== 'number' || !Number.isInteger(v) || v < 1 || v > 1_000_000) {
      return null;
    }
    highscores[k] = v;
  }

  let fingerprints: Record<string, string> | undefined;
  if (obj.fingerprints !== undefined) {
    if (
      !obj.fingerprints ||
      typeof obj.fingerprints !== 'object' ||
      Array.isArray(obj.fingerprints)
    ) {
      return null;
    }
    fingerprints = {};
    for (const [k, v] of Object.entries(obj.fingerprints as Record<string, unknown>)) {
      if (!k || k.length > 128 || typeof v !== 'string') return null;
      fingerprints[k] = v;
    }
  }

  return fingerprints ? { v: 1, highscores, fingerprints } : { v: 1, highscores };
}

export function importProgressBackup(
  backup: ProgressBackup,
  mode: 'merge' | 'replace',
): { totalLevels: number; updatedCount: number } {
  const nextScores: Record<string, number> = mode === 'merge' ? getAllHighscores() : {};
  let updatedCount = 0;

  for (const [id, moves] of Object.entries(backup.highscores)) {
    const existing = nextScores[id];
    if (existing === undefined || moves < existing) {
      nextScores[id] = moves;
      updatedCount += 1;
    }
  }

  const serialized = JSON.stringify(nextScores);
  safeSetItem(HIGHSCORES_KEY, serialized);
  cachedHighscoresRaw = serialized;
  cachedHighscores = nextScores;

  if (backup.fingerprints) {
    const nextFingerprints =
      mode === 'merge' ? { ...getLevelFingerprints(), ...backup.fingerprints } : { ...backup.fingerprints };
    safeSetItem(LEVEL_FINGERPRINTS_KEY, JSON.stringify(nextFingerprints));
  } else if (mode === 'replace') {
    safeRemoveItem(LEVEL_FINGERPRINTS_KEY);
  }

  return { totalLevels: Object.keys(nextScores).length, updatedCount };
}

export function resetAllProgress(): void {
  safeRemoveItem(HIGHSCORES_KEY);
  cachedHighscoresRaw = null;
  cachedHighscores = {};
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
