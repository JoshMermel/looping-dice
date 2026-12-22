import { campaign, getPackBySlug } from '../../data/campaign';
import { computeStars, starString } from '../../data/strings';
import { GameplayParams } from '../../engine/gameSession';
import {
  formatRandomLevelParams,
  parseRandomLevelParams,
} from '../../engine/infinity/params';
import { generateSeed } from '../../engine/infinity/prng';
import { navigate, returnTo } from '../../router';
import {
  getAllHighscores,
  getRecentInfinityEntries,
  pushRecentInfinityEntry,
} from '../../storage';
import { el } from '../dom';

interface PackRailOptions {
  params: GameplayParams;
  isInfinity: boolean;
  seed?: string;
  initialOpen: boolean;
  onPersist: () => void;
  onNewRandomLevel?: () => void;
}

interface PackRailController {
  element: HTMLElement;
  render: () => void;
  setCollapsed: (collapsed: boolean) => void;
}

// Preserve rail scroll position across level navigations within the same pack.
const savedRailScroll = new Map<string, number>();

export function createPackRail(options: PackRailOptions): PackRailController {
  const { params, isInfinity } = options;

  const packRailEl = el('aside', {
    className: `pack-rail wide-desktop-only${options.initialOpen ? '' : ' is-collapsed'}`,
    'aria-label': isInfinity ? 'Recent Infinity levels' : 'Pack levels',
  });

  const restoreScroll = (container: HTMLElement, key: string, activeEl: HTMLElement | null) => {
    const saved = savedRailScroll.get(key);
    container.addEventListener(
      'scroll',
      () => {
        savedRailScroll.set(key, container.scrollTop);
      },
      { passive: true },
    );
    window.requestAnimationFrame(() => {
      if (saved !== undefined) {
        container.scrollTop = saved;
      }
      if (!activeEl) return;
      const cRect = container.getBoundingClientRect();
      const aRect = activeEl.getBoundingClientRect();
      if (cRect.height > 0 && (aRect.top < cRect.top || aRect.bottom > cRect.bottom)) {
        activeEl.scrollIntoView({ block: 'nearest' });
        savedRailScroll.set(key, container.scrollTop);
      }
    });
  };

  const render = () => {
    const existingScroller = packRailEl.querySelector<HTMLElement>(
      '.rail-level-grid, .rail-recent-list',
    );
    const scrollKey = isInfinity ? '__infinity__' : (params.packSlug ?? '');
    if (existingScroller && scrollKey) {
      savedRailScroll.set(scrollKey, existingScroller.scrollTop);
    }

    packRailEl.replaceChildren();

    if (isInfinity) {
      const recents = getRecentInfinityEntries()
        .map((entry) => ({ entry, parsed: parseRandomLevelParams(entry.params) }))
        .filter((x) => x.parsed !== null);

      const header = el(
        'div',
        { className: 'rail-header' },
        el('h2', { className: 'rail-title' }, 'Infinity ∞'),
        el(
          'button',
          {
            type: 'button',
            className: 'rail-link-btn',
            onClick: () => {
              options.onPersist();
              returnTo({ view: 'infinity' });
            },
          },
          'Builder',
        ),
      );

      const newRandomBtn = options.onNewRandomLevel
        ? el(
            'button',
            {
              type: 'button',
              className: 'btn btn-primary rail-cta',
              onClick: () => {
                options.onPersist();
                options.onNewRandomLevel?.();
              },
            },
            'New Random Level',
          )
        : null;

      const list = el('div', { className: 'rail-recent-list' });
      let activeItem: HTMLButtonElement | null = null;
      if (recents.length === 0) {
        list.appendChild(el('p', { className: 'empty-state' }, 'No recent levels yet.'));
      } else {
        for (const { entry, parsed } of recents) {
          const isCurrent = Boolean(options.seed && entry.seed === options.seed);
          const item = el(
            'button',
            {
              type: 'button',
              className: `rail-recent-item${isCurrent ? ' is-active' : ''}`,
              onClick: () => {
                if (isCurrent) return;
                savedRailScroll.set(scrollKey, list.scrollTop);
                options.onPersist();
                const seed = entry.seed ?? generateSeed();
                pushRecentInfinityEntry(entry.params, seed);
                navigate(
                  { view: 'infinity-play', encodedParams: entry.params, seed },
                  true,
                );
              },
            },
            entry.seed
              ? `${formatRandomLevelParams(parsed!)}\nSeed: ${entry.seed}`
              : formatRandomLevelParams(parsed!),
          );
          if (isCurrent) activeItem = item;
          list.appendChild(item);
        }
      }

      packRailEl.append(header);
      if (newRandomBtn) packRailEl.append(newRandomBtn);
      packRailEl.append(el('div', { className: 'rail-section-label' }, 'Recent'));
      packRailEl.append(list);
      restoreScroll(list, scrollKey, activeItem);
      return;
    }

    const pack = params.packSlug ? getPackBySlug(params.packSlug) : null;
    if (!pack) return;

    const highscores = getAllHighscores();
    let completedCount = 0;
    let perfectCount = 0;
    for (const id of pack.levelIds) {
      const hs = highscores[id];
      if (typeof hs === 'number') {
        completedCount += 1;
        const level = campaign.levels[id];
        if (level && hs <= level.fourStar) {
          perfectCount += 1;
        }
      }
    }
    const isAllPerfect = pack.levelIds.length > 0 && perfectCount === pack.levelIds.length;
    const isAllDone = pack.levelIds.length > 0 && completedCount === pack.levelIds.length;
    const badgeStateClass = isAllPerfect ? ' is-all-perfect' : isAllDone ? ' is-all-done' : '';

    const header = el(
      'div',
      { className: 'rail-header' },
      el(
        'div',
        { className: 'rail-title-group' },
        el('h2', { className: 'rail-title' }, pack.title),
        el(
          'span',
          {
            className: `rail-progress${badgeStateClass}`,
          },
          `${completedCount} / ${pack.levelIds.length}`,
        ),
      ),
      el(
        'button',
        {
          type: 'button',
          className: 'rail-link-btn',
          onClick: () => {
            options.onPersist();
            returnTo({ view: 'home' });
          },
        },
        'All Packs',
      ),
    );

    const grid = el('div', { className: 'rail-level-grid' });
    let activeBtn: HTMLButtonElement | null = null;

    for (const id of pack.levelIds) {
      const level = campaign.levels[id];
      if (!level) continue;
      const hs = typeof highscores[id] === 'number' ? highscores[id] : null;
      const stars = computeStars(hs, level.fourStar, level.threeStar, level.twoStar);
      const isActive = id === params.id;

      const btn = el(
        'button',
        {
          type: 'button',
          className: `rail-level-btn ${stars > 0 ? 'is-complete' : 'is-incomplete'}${isActive ? ' is-active' : ''}`,
          'aria-current': isActive ? 'page' : undefined,
          onClick: () => {
            if (isActive) return;
            savedRailScroll.set(scrollKey, grid.scrollTop);
            options.onPersist();
            navigate({ view: 'level', id: level.displayId }, true);
          },
        },
        el('span', { className: 'rail-level-id' }, level.displayId),
        el('span', { className: 'rail-level-stars' }, starString(stars)),
      );
      if (isActive) activeBtn = btn;
      grid.appendChild(btn);
    }

    packRailEl.append(header, grid);
    restoreScroll(grid, scrollKey, activeBtn);
  };

  return {
    element: packRailEl,
    render,
    setCollapsed: (collapsed: boolean) => {
      packRailEl.classList.toggle('is-collapsed', collapsed);
    },
  };
}
