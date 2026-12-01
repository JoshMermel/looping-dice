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

export interface PackRailOptions {
  params: GameplayParams;
  isInfinity: boolean;
  seed?: string;
  initialOpen: boolean;
  onPersist: () => void;
  onNewRandomLevel?: () => void;
}

export interface PackRailController {
  element: HTMLElement;
  render: () => void;
  setCollapsed: (collapsed: boolean) => void;
}

export function createPackRail(options: PackRailOptions): PackRailController {
  const { params, isInfinity } = options;

  const packRailEl = el('aside', {
    className: `pack-rail wide-desktop-only${options.initialOpen ? '' : ' is-collapsed'}`,
    'aria-label': isInfinity ? 'Recent Infinity levels' : 'Pack levels',
  });

  const render = () => {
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

      const list = el(
        'div',
        { className: 'rail-recent-list' },
        ...(recents.length === 0
          ? [el('p', { className: 'empty-state' }, 'No recent levels yet.')]
          : recents.map(({ entry, parsed }) => {
              const isCurrent = Boolean(options.seed && entry.seed === options.seed);
              return el(
                'button',
                {
                  type: 'button',
                  className: `rail-recent-item${isCurrent ? ' is-active' : ''}`,
                  onClick: () => {
                    if (isCurrent) return;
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
            })),
      );

      packRailEl.append(header);
      if (newRandomBtn) packRailEl.append(newRandomBtn);
      packRailEl.append(el('div', { className: 'rail-section-label' }, 'Recent'));
      packRailEl.append(list);
      return;
    }

    const pack = params.packSlug ? getPackBySlug(params.packSlug) : null;
    if (!pack) return;

    const highscores = getAllHighscores();
    const completedCount = pack.levelIds.filter(
      (id) => typeof highscores[id] === 'number',
    ).length;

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
            className: `rail-progress${completedCount === pack.levelIds.length ? ' is-all-done' : ''}`,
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
    window.requestAnimationFrame(() => {
      activeBtn?.scrollIntoView({ block: 'nearest' });
    });
  };

  return {
    element: packRailEl,
    render,
    setCollapsed: (collapsed: boolean) => {
      packRailEl.classList.toggle('is-collapsed', collapsed);
    },
  };
}
