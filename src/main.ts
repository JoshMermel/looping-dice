import { getLevelData } from './data/campaign';
import {
  generateRandomLevel,
  infinityLevelId,
} from './engine/infinity/generator';
import {
  feelingLucky,
  parseRandomLevelParams,
  serializeRandomLevelParams,
} from './engine/infinity/params';
import { generateSeed } from './engine/infinity/prng';
import { makeMoveFactory } from './engine/moveFactory';
import { navigate, parseHash, routeToHash } from './router';
import { loadSavedLevel, pushRecentInfinityEntry } from './storage';
import { initTheme } from './theme';
import { mountAboutView } from './ui/aboutView';
import { closeActiveModal, showToast } from './ui/dom';
import { mountGameplayView } from './ui/gameplayView';
import { mountHomeView } from './ui/homeView';
import { mountInfinityView } from './ui/infinityView';
import './styles.css';

const appRoot = document.getElementById('app')!;
let cleanupCurrentView: (() => void) | null = null;

function renderRoute(): void {
  closeActiveModal();
  cleanupCurrentView?.();
  cleanupCurrentView = null;

  const route = parseHash(window.location.hash);

  switch (route.view) {
    case 'home':
      document.title = 'Looping Dice';
      cleanupCurrentView = mountHomeView(appRoot);
      break;

    case 'level': {
      const level = getLevelData(route.id);
      if (!level) {
        showToast(`Level "${route.id}" not found`);
        navigate({ view: 'home' }, true);
        return;
      }
      document.title = `#${level.displayId} — Looping Dice`;
      cleanupCurrentView = mountGameplayView(appRoot, {
        params: {
          id: level.id,
          displayId: level.displayId,
          packTitle: level.packTitle,
          packSlug: level.packSlug,
          numRows: level.numRows,
          numCols: level.numCols,
          moveFactory: makeMoveFactory(level.moveFactorySpec),
          initial: level.initial,
          goal: level.goal,
          tutorialText: level.tutorialText,
          fourStar: level.fourStar,
          threeStar: level.threeStar,
          twoStar: level.twoStar,
          next: level.next,
        },
        loadSave: true,
        backRoute: () => navigate({ view: 'home' }),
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
        window.history.replaceState(null, '', seededHash);
      }

      const encoded = serializeRandomLevelParams(parsed);
      pushRecentInfinityEntry(encoded, seed);

      const levelId = infinityLevelId(parsed, seed);
      const saved = loadSavedLevel(levelId);
      const gameplayParams = generateRandomLevel(
        parsed,
        seed,
        saved?.initial,
        saved?.goal,
      );

      document.title = `∞ (${seed}) — Looping Dice`;
      cleanupCurrentView = mountGameplayView(appRoot, {
        params: gameplayParams,
        seed,
        loadSave: Boolean(saved),
        backRoute: () => navigate({ view: 'infinity' }),
        onNewRandomLevel: () => {
          const nextParams = feelingLucky();
          const nextEncoded = serializeRandomLevelParams(nextParams);
          const nextSeed = generateSeed();
          pushRecentInfinityEntry(nextEncoded, nextSeed);
          navigate({
            view: 'infinity-play',
            encodedParams: nextEncoded,
            seed: nextSeed,
          });
        },
      });
      break;
    }

    case 'about':
      document.title = 'About — Looping Dice';
      cleanupCurrentView = mountAboutView(appRoot);
      break;
  }
}

initTheme();
window.addEventListener('hashchange', renderRoute);
renderRoute();
