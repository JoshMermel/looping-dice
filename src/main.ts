import { getLevelData, resolveLevelParam } from './data/campaign';
import { levelContentFingerprint } from './engine/gameSession';
import {
  generateRandomLevel,
  infinityLevelId,
} from './engine/infinity/generator';
import {
  parseRandomLevelParams,
  serializeRandomLevelParams,
} from './engine/infinity/params';
import { generateSeed } from './engine/infinity/prng';
import { makeMoveFactory } from './engine/moveFactory';
import { sameElements } from './engine/types';
import { goBack, navigate, parseHash, routeToHash } from './router';
import { unlockAudio } from './sound';
import {
  loadSavedLevel,
  pushRecentInfinityEntry,
  reconcileLevelFingerprint,
} from './storage';
import { initTheme } from './theme';
import { mountAboutView } from './ui/aboutView';
import { closeActiveModal, showToast } from './ui/dom';
import { mountGameplayView } from './ui/gameplayView';
import { mountHomeView } from './ui/homeView';
import { launchRandomInfinity, mountInfinityView } from './ui/infinityView';
import './styles.css';

const appRoot = document.getElementById('app')!;
let cleanupCurrentView: (() => void) | null = null;

function renderRoute(): void {
  closeActiveModal();
  cleanupCurrentView?.();
  cleanupCurrentView = null;
  window.scrollTo(0, 0);

  const route = parseHash(window.location.hash);

  switch (route.view) {
    case 'home':
      document.title = 'Looping Dice';
      cleanupCurrentView = mountHomeView(appRoot);
      break;

    case 'level': {
      const level = resolveLevelParam(route.id);
      if (!level) {
        showToast(`Level "${route.id}" not found`);
        navigate({ view: 'home' }, true);
        return;
      }
      // Keep URLs on player-facing displayId (never expose internal level filenames).
      if (route.id !== level.displayId) {
        const canonicalHash = routeToHash({ view: 'level', id: level.displayId });
        window.history.replaceState(window.history.state, '', canonicalHash);
      }

      const moveFactory = makeMoveFactory(level.moveFactorySpec);
      reconcileLevelFingerprint(
        level.id,
        levelContentFingerprint({
          numRows: level.numRows,
          numCols: level.numCols,
          moveFactory,
          initial: level.initial,
          goal: level.goal,
        }),
      );
      const nextDisplayId = level.next ? (getLevelData(level.next)?.displayId ?? null) : null;

      document.title = `#${level.displayId} — Looping Dice`;
      cleanupCurrentView = mountGameplayView(appRoot, {
        params: {
          id: level.id,
          displayId: level.displayId,
          packTitle: level.packTitle,
          packSlug: level.packSlug,
          numRows: level.numRows,
          numCols: level.numCols,
          moveFactory,
          initial: level.initial,
          goal: level.goal,
          tutorialText: level.tutorialText,
          fourStar: level.fourStar,
          threeStar: level.threeStar,
          twoStar: level.twoStar,
          next: nextDisplayId,
        },
        loadSave: true,
        backRoute: () => goBack({ view: 'home' }),
      });
      break;
    }

    case 'infinity':
      document.title = 'Infinity — Looping Dice';
      cleanupCurrentView = mountInfinityView(appRoot);
      break;

    case 'infinity-play': {
      const parsed = parseRandomLevelParams(route.encodedParams);
      if (!parsed) {
        showToast('Invalid Infinity level parameters');
        navigate({ view: 'infinity' }, true);
        return;
      }

      // Ensure every Infinity URL carries a concrete seed so sharing reproduces the exact board.
      const seed = route.seed ?? generateSeed();
      if (!route.seed) {
        const seededHash = routeToHash({
          view: 'infinity-play',
          encodedParams: route.encodedParams,
          seed,
        });
        window.history.replaceState(window.history.state, '', seededHash);
      }

      const encoded = serializeRandomLevelParams(parsed);
      pushRecentInfinityEntry(encoded, seed);

      const levelId = infinityLevelId(parsed, seed);
      const saved = loadSavedLevel(levelId);
      const expectedLen = parsed.numRows * parsed.numCols;
      const useSavedBoards =
        saved !== null &&
        saved.initial.length === expectedLen &&
        saved.goal.length === expectedLen &&
        saved.board.length === expectedLen &&
        Number.isInteger(saved.numMoves) &&
        saved.numMoves >= 0 &&
        sameElements(saved.initial, saved.goal) &&
        sameElements(saved.board, saved.goal);

      let gameplayParams;
      try {
        gameplayParams = generateRandomLevel(
          parsed,
          seed,
          useSavedBoards ? saved.initial : undefined,
          useSavedBoards ? saved.goal : undefined,
          useSavedBoards ? saved.rules : undefined,
        );
      } catch {
        showToast('Invalid Infinity level parameters');
        navigate({ view: 'infinity' }, true);
        return;
      }

      document.title = `∞ (${seed}) — Looping Dice`;
      cleanupCurrentView = mountGameplayView(appRoot, {
        params: gameplayParams,
        seed,
        loadSave: useSavedBoards,
        backRoute: () => goBack({ view: 'infinity' }),
        // Replaces this puzzle, so Back still leaves the puzzle screen.
        onNewRandomLevel: () => launchRandomInfinity(true),
      });
      break;
    }

    case 'about':
      document.title = 'About — Looping Dice';
      cleanupCurrentView = mountAboutView(appRoot);
      break;

    case 'invalid':
      showToast(route.message);
      navigate({ view: route.fallback }, true);
      return;
  }
}

initTheme();
window.addEventListener('pointerdown', unlockAudio, { once: true, passive: true });
window.addEventListener('keydown', unlockAudio, { once: true });
// Views are rebuilt on every route change, so the browser's own scroll restoration can't work.
window.history.scrollRestoration = 'manual';
window.addEventListener('hashchange', renderRoute);
renderRoute();
