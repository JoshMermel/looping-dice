import { ThemeMode } from './data/strings';
import { ThemePreference, getThemePreference, setThemePreference } from './storage';

type ThemeListener = (resolved: ThemeMode, pref: ThemePreference) => void;

const listeners = new Set<ThemeListener>();
let currentPref: ThemePreference = 'system';

function systemTheme(): ThemeMode {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function getResolvedTheme(): ThemeMode {
  return currentPref === 'system' ? systemTheme() : currentPref;
}

function applyTheme(): void {
  const resolved = getResolvedTheme();
  document.documentElement.dataset.theme = resolved;
  document.documentElement.style.backgroundColor = '';
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) {
    meta.content = resolved === 'dark' ? '#1a1916' : '#eceae7';
  }
  for (const listener of listeners) {
    listener(resolved, currentPref);
  }
}

export function initTheme(): void {
  currentPref = getThemePreference();
  applyTheme();
  window
    .matchMedia?.('(prefers-color-scheme: dark)')
    .addEventListener('change', () => {
      if (currentPref === 'system') {
        applyTheme();
      }
    });
}

export function cycleTheme(): ThemeMode {
  const resolved = getResolvedTheme();
  const next: ThemeMode = resolved === 'dark' ? 'light' : 'dark';
  currentPref = next;
  setThemePreference(next);
  applyTheme();
  return next;
}

export function onThemeChange(listener: ThemeListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
