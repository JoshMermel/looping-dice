import { campaign, getPackBySlug } from '../data/campaign';
import {
  ThemeMode,
  computeStars,
  getTutorialText,
  pluralizedMoves,
  starString,
} from '../data/strings';
import { GameSession, GameplayParams } from '../engine/gameSession';
import {
  formatRandomLevelParams,
  parseRandomLevelParams,
} from '../engine/infinity/params';
import { generateSeed } from '../engine/infinity/prng';
import { Bounds } from '../engine/types';
import { navigate, returnTo } from '../router';
import {
  isSoundEnabled,
  onSoundChange,
  playBlockedSound,
  playMoveSound,
  playUndoSound,
  playWinSound,
  toggleSound,
} from '../sound';
import {
  getAllHighscores,
  getHighscore,
  getRecentInfinityEntries,
  getSidebarOpen,
  loadSavedLevel,
  pushRecentInfinityEntry,
  saveLevel,
  setHighscore,
  setSidebarOpen,
} from '../storage';
import { cycleTheme, getResolvedTheme, onThemeChange } from '../theme';
import {
  computeBoardBounds,
  renderBoard,
  syncCanvasSize,
} from './canvasRenderer';
import {
  ModalAction,
  UI_ICONS,
  createSoundToggleButton,
  createThemeToggleButton,
  el,
  isModalOpen,
  showModal,
  showToast,
  svgIcon,
} from './dom';
import { attachSwipeController } from './swipeController';

export interface GameplayViewOptions {
  params: GameplayParams;
  seed?: string;
  loadSave: boolean;
  backRoute: () => void;
  onNewRandomLevel?: () => void;
}

export function mountGameplayView(
  root: HTMLElement,
  options: GameplayViewOptions,
): () => void {
  const { params } = options;
  const isInfinity = params.id.startsWith('∞');
  let currentTheme: ThemeMode = getResolvedTheme();
  let sidebarOpen = getSidebarOpen();
  let boardCssW = 0;
  let boardCssH = 0;
  let goalCssW = 0;
  let goalCssH = 0;
  let boardBounds: Bounds = { left: 0, top: 0, right: 1, bottom: 1 };
  let rafId: number | null = null;
  let destroyed = false;

  const mobileMoveCountEl = el('span', { className: 'move-counter desktop-hide' }, 'Moves: 0');
  const hudMovesValueEl = el('span', { className: 'hud-stat-value' }, '0');
  const hudBestValueEl = el('span', { className: 'hud-stat-value' }, '—');
  const hudBadgeRowEl = el('div', { className: 'hud-badge-row' });
  const tutorialEl = el('p', { className: 'tutorial-text' });

  const persist = () => {
    saveLevel(params.id, session.serialize());
  };

  const copyMoves = () => {
    const moves = session.toUserString();
    if (!moves) {
      showToast('Nothing to copy');
      return;
    }
    navigator.clipboard
      ?.writeText(moves)
      .then(() => {
        const preview = moves.length <= 24 ? moves : `${moves.slice(0, 24)}...`;
        showToast(`Copied ${preview}`);
      })
      .catch(() => {
        showToast(moves);
      });
  };

  const copyLink = () => {
    const url = window.location.href;
    navigator.clipboard
      ?.writeText(url)
      .then(() => showToast('Level link copied!'))
      .catch(() => showToast(url));
  };

  // Build collapsible Left Pack / Recent Rail (desktop >= 1040px)
  const packRailEl = el('aside', {
    className: `pack-rail wide-desktop-only${sidebarOpen ? '' : ' is-collapsed'}`,
    'aria-label': isInfinity ? 'Recent Infinity levels' : 'Pack levels',
  });

  const renderPackRail = () => {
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
              persist();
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
                persist();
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
                    persist();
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
            persist();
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
            persist();
            navigate({ view: 'level', id }, true);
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

  // Only displays earned stars (if solved) or Infinity seed — never spoils hidden par thresholds!
  const updateEarnedStatusDisplay = () => {
    const hs = getHighscore(params.id);
    hudBestValueEl.textContent = hs !== null ? String(hs) : '—';

    hudBadgeRowEl.replaceChildren();
    if (isInfinity) {
      if (options.seed) {
        hudBadgeRowEl.appendChild(
          el('span', { className: 'hud-seed-pill' }, `Seed: ${options.seed}`),
        );
      }
      return;
    }

    if (hs !== null) {
      const stars = computeStars(
        hs,
        params.fourStar ?? 1_000_000,
        params.threeStar ?? 1_000_000,
        params.twoStar ?? 1_000_000,
      );
      hudBadgeRowEl.appendChild(
        el('span', { className: 'hud-earned-stars' }, starString(stars)),
      );
    }
  };

  interface WinSummaryState {
    scoreSummary: string;
    earnedStars: number;
    nextTargetText: string;
  }
  let lastWinState: WinSummaryState | null = null;

  const showWinModal = (state: WinSummaryState) => {
    const actions: ModalAction[] = [
      {
        label: 'Menu',
        variant: 'secondary',
        onClick: () => {
          close();
          options.backRoute();
        },
      },
      {
        label: 'Retry',
        variant: 'secondary',
        onClick: () => {
          session.reset();
          requestDraw();
          close();
        },
      },
      {
        label: 'Copy Moves',
        variant: 'secondary',
        onClick: () => {
          copyMoves();
        },
      },
    ];

    if (params.next) {
      const nextId = params.next;
      actions.push({
        label: 'Next Level',
        variant: 'primary',
        onClick: () => {
          close();
          navigate({ view: 'level', id: nextId }, true);
        },
      });
    } else if (options.onNewRandomLevel) {
      const genNext = options.onNewRandomLevel;
      actions.push({
        label: 'New Random',
        variant: 'primary',
        onClick: () => {
          close();
          genNext();
        },
      });
    }

    const close = showModal({
      title: isInfinity ? 'Solved!' : `Level #${params.displayId} Complete!`,
      body: [
        el('div', { className: 'win-stars' }, starString(state.earnedStars)),
        el('p', { className: 'win-summary' }, state.scoreSummary),
        el('p', { className: 'win-next-target' }, state.nextTargetText),
      ],
      actions,
    });
  };

  const openWinModal = (numMoves: number) => {
    const fourStar = params.fourStar ?? 1_000_000;
    const threeStar = params.threeStar ?? 1_000_000;
    const twoStar = params.twoStar ?? 1_000_000;

    const oldHighscore = getHighscore(params.id);
    let scoreSummary: string;
    if (oldHighscore === null || oldHighscore > numMoves) {
      setHighscore(params.id, numMoves);
      scoreSummary = `You won in ${pluralizedMoves(numMoves)} — a new personal best!`;
    } else if (oldHighscore === numMoves) {
      scoreSummary = `You won in ${pluralizedMoves(numMoves)} — that ties your personal best.`;
    } else {
      scoreSummary = `You won in ${pluralizedMoves(numMoves)} — your personal best is ${pluralizedMoves(oldHighscore)}.`;
    }
    updateEarnedStatusDisplay();
    renderPackRail();

    const earnedStars = computeStars(numMoves, fourStar, threeStar, twoStar);
    const bestEver = oldHighscore === null ? numMoves : Math.min(oldHighscore, numMoves);

    let nextTargetText: string;
    if (bestEver <= fourStar) {
      nextTargetText = isInfinity
        ? 'Nice solve!'
        : "You've earned all possible stars!";
    } else if (bestEver <= threeStar) {
      nextTargetText = `Win in ${pluralizedMoves(fourStar)} for a perfect score.`;
    } else if (bestEver <= twoStar) {
      nextTargetText = `Win in ${pluralizedMoves(threeStar)} to earn three stars.`;
    } else {
      nextTargetText = `Win in ${pluralizedMoves(twoStar)} to earn two stars.`;
    }

    lastWinState = { scoreSummary, earnedStars, nextTargetText };
    showWinModal(lastWinState);
  };

  const openHelpModal = () => {
    const hs = getHighscore(params.id);
    const fourStar = params.fourStar ?? 1_000_000;
    const threeStar = params.threeStar ?? 1_000_000;
    const twoStar = params.twoStar ?? 1_000_000;

    const bodyNodes: HTMLElement[] = [
      el('p', { className: 'help-rules' }, session.helpText(currentTheme)),
    ];

    if (isInfinity && options.seed) {
      bodyNodes.push(
        el(
          'p',
          { className: 'help-pb' },
          `Seed: ${options.seed} (share link for this exact board)`,
        ),
      );
    }

    if (!isInfinity) {
      if (hs !== null) {
        bodyNodes.push(
          el(
            'p',
            { className: 'help-pb' },
            `Your best score on this level: ${pluralizedMoves(hs)}`,
          ),
        );
      }
      let starMsg: string;
      if (hs === null) {
        starMsg = 'Win in any number of moves to earn a star.';
      } else if (hs > twoStar) {
        starMsg = `Win in ${pluralizedMoves(twoStar)} to earn two stars.`;
      } else if (hs > threeStar) {
        starMsg = `Win in ${pluralizedMoves(threeStar)} to earn three stars.`;
      } else if (hs > fourStar) {
        starMsg = `Win in ${pluralizedMoves(fourStar)} for a perfect score.`;
      } else {
        starMsg = "You've earned all possible stars!";
      }
      bodyNodes.push(el('p', { className: 'help-stars-msg' }, starMsg));
    }

    const modalSoundBtn = el('button', {
      type: 'button',
      className: 'btn btn-secondary help-toggle-btn',
      onClick: () => toggleSound(),
    });
    const syncModalSound = (on: boolean) => {
      modalSoundBtn.replaceChildren(
        svgIcon(on ? UI_ICONS.soundOn : UI_ICONS.soundOff, 18),
        el('span', null, on ? 'Sound: On' : 'Sound: Off'),
      );
    };
    syncModalSound(isSoundEnabled());
    const unsubModalSound = onSoundChange(syncModalSound);

    const modalThemeBtn = el('button', {
      type: 'button',
      className: 'btn btn-secondary help-toggle-btn',
      onClick: () => cycleTheme(),
    });
    const syncModalTheme = (resolved: ThemeMode) => {
      modalThemeBtn.replaceChildren(
        svgIcon(resolved === 'dark' ? UI_ICONS.sun : UI_ICONS.moon, 18),
        el('span', null, resolved === 'dark' ? 'Theme: Dark' : 'Theme: Light'),
      );
    };
    syncModalTheme(currentTheme);
    const unsubModalTheme = onThemeChange(syncModalTheme);

    bodyNodes.push(
      el(
        'div',
        { className: 'help-quick-toggles desktop-hide' },
        modalSoundBtn,
        modalThemeBtn,
      ),
    );

    bodyNodes.push(
      el(
        'p',
        { className: 'help-shortcuts' },
        'Controls: swipe/drag any row or column · Ctrl/Cmd+Z undo · Ctrl/Cmd+Shift+Z redo · R reset',
      ),
    );

    const close = showModal({
      title: isInfinity ? 'About Level (∞)' : `About Level #${params.displayId}`,
      body: bodyNodes,
      onClose: () => {
        unsubModalSound();
        unsubModalTheme();
      },
      actions: [
        {
          label: 'Copy Moves',
          variant: 'secondary',
          onClick: () => {
            copyMoves();
            close();
          },
        },
        {
          label: 'Share Link',
          variant: 'secondary',
          onClick: () => {
            copyLink();
            close();
          },
        },
        {
          label: 'Close',
          variant: 'primary',
          onClick: () => close(),
        },
      ],
    });
  };

  // Topbar controls
  const sidebarToggleBtn = el(
    'button',
    {
      type: 'button',
      className: 'icon-btn wide-desktop-only',
      title: 'Toggle level list sidebar',
      'aria-label': 'Toggle level list sidebar',
      'aria-pressed': String(sidebarOpen),
      onClick: () => {
        sidebarOpen = !sidebarOpen;
        setSidebarOpen(sidebarOpen);
        packRailEl.classList.toggle('is-collapsed', !sidebarOpen);
        sidebarToggleBtn.setAttribute('aria-pressed', String(sidebarOpen));
      },
    },
    svgIcon(UI_ICONS.sidebar),
  );

  const mobileUndoBtn = el(
    'button',
    {
      type: 'button',
      className: 'icon-btn desktop-hide',
      title: 'Undo (Ctrl/Cmd+Z)',
      'aria-label': 'Undo',
      onClick: () => session.undoMove(performance.now()),
    },
    svgIcon(UI_ICONS.undo),
  );

  const mobileRedoBtn = el(
    'button',
    {
      type: 'button',
      className: 'icon-btn desktop-hide',
      title: 'Redo (Ctrl/Cmd+Shift+Z)',
      'aria-label': 'Redo',
      onClick: () => session.redoMove(performance.now()),
    },
    svgIcon(UI_ICONS.redo),
  );

  const mobileResetBtn = el(
    'button',
    {
      type: 'button',
      className: 'icon-btn desktop-hide',
      title: 'Reset Level (R)',
      'aria-label': 'Reset Level',
      onClick: () => {
        session.reset();
        requestDraw();
      },
    },
    svgIcon(UI_ICONS.reset),
  );

  // Desktop Right HUD primary controls
  const hudUndoBtn = el(
    'button',
    {
      type: 'button',
      className: 'hud-action-btn',
      title: 'Undo (Ctrl/Cmd+Z)',
      onClick: () => session.undoMove(performance.now()),
    },
    svgIcon(UI_ICONS.undo, 18),
    el('span', null, 'Undo'),
  );

  const hudRedoBtn = el(
    'button',
    {
      type: 'button',
      className: 'hud-action-btn',
      title: 'Redo (Ctrl/Cmd+Shift+Z)',
      onClick: () => session.redoMove(performance.now()),
    },
    svgIcon(UI_ICONS.redo, 18),
    el('span', null, 'Redo'),
  );

  const hudResetBtn = el(
    'button',
    {
      type: 'button',
      className: 'hud-action-btn',
      title: 'Reset Level (R)',
      onClick: () => {
        session.reset();
        requestDraw();
      },
    },
    svgIcon(UI_ICONS.reset, 18),
    el('span', null, 'Reset'),
  );

  const helpBtn = el(
    'button',
    {
      type: 'button',
      className: 'icon-btn',
      title: 'About Level',
      'aria-label': 'About Level',
      onClick: openHelpModal,
    },
    svgIcon(UI_ICONS.help),
  );

  const copyBtn = el(
    'button',
    {
      type: 'button',
      className: 'icon-btn desktop-only',
      title: 'Copy Moves to Clipboard',
      'aria-label': 'Copy Moves',
      onClick: copyMoves,
    },
    svgIcon(UI_ICONS.copy),
  );

  const shareBtn = el(
    'button',
    {
      type: 'button',
      className: 'icon-btn desktop-only',
      title: 'Copy Link to Level',
      'aria-label': 'Share Level Link',
      onClick: copyLink,
    },
    svgIcon(UI_ICONS.share),
  );

  const { button: soundBtn, cleanup: unsubSound } = createSoundToggleButton();
  soundBtn.classList.add('desktop-only');
  const { button: themeBtn, cleanup: unsubTheme } = createThemeToggleButton((resolved) => {
    currentTheme = resolved;
    updateTutorialAndMeta();
    requestDraw();
  });
  themeBtn.classList.add('desktop-only');

  const subtitleText = isInfinity ? 'Infinity' : (params.packTitle ?? '');

  const toolbar = el(
    'header',
    { className: 'topbar topbar-gameplay' },
    el(
      'div',
      { className: 'topbar-inner topbar-wide' },
      el(
        'div',
        { className: 'topbar-left' },
        el(
          'button',
          {
            type: 'button',
            className: 'icon-btn',
            title: 'Back',
            'aria-label': 'Back',
            onClick: () => {
              persist();
              options.backRoute();
            },
          },
          svgIcon(UI_ICONS.back),
        ),
        sidebarToggleBtn,
        el('h1', { className: 'topbar-title' }, `#${params.displayId}`),
        subtitleText ? el('span', { className: 'topbar-subtitle desktop-only' }, subtitleText) : null,
        mobileMoveCountEl,
      ),
      el(
        'div',
        { className: 'topbar-actions' },
        mobileUndoBtn,
        mobileRedoBtn,
        mobileResetBtn,
        helpBtn,
        copyBtn,
        shareBtn,
        el('span', { className: 'topbar-sep desktop-only', 'aria-hidden': 'true' }),
        soundBtn,
        themeBtn,
      ),
    ),
  );

  // Right HUD panel (Goal + Moves/Best + Tutorial/Rules + Undo/Redo/Reset)
  const goalCanvas = el('canvas', { className: 'goal-canvas', 'aria-label': 'Goal pattern' });
  const goalBox = el('div', { className: 'goal-canvas-wrap' }, goalCanvas);
  const goalCard = el(
    'div',
    { className: 'goal-card' },
    el('span', { className: 'goal-label' }, 'Goal'),
    goalBox,
  );

  const hudStats = el(
    'div',
    { className: 'hud-stats desktop-only' },
    el(
      'div',
      { className: 'hud-stat-grid' },
      el(
        'div',
        { className: 'hud-stat' },
        el('span', { className: 'hud-stat-label' }, 'Moves'),
        hudMovesValueEl,
      ),
      el(
        'div',
        { className: 'hud-stat' },
        el('span', { className: 'hud-stat-label' }, 'Best'),
        hudBestValueEl,
      ),
    ),
    hudBadgeRowEl,
  );

  const hudControls = el(
    'div',
    { className: 'hud-controls desktop-only' },
    hudUndoBtn,
    hudRedoBtn,
    hudResetBtn,
  );

  const rightHudPanel = el(
    'aside',
    { className: 'gameplay-info-panel' },
    goalCard,
    hudStats,
    el('div', { className: 'tutorial-card' }, tutorialEl),
    hudControls,
  );

  // Center Hero Board
  const boardCanvas = el('canvas', {
    className: 'board-canvas',
    'aria-label': 'Looping Dice puzzle board',
  });

  // Persistent bar shown while the puzzle is solved so dismissing the win modal never strands the player.
  const solvedBarPrimaryAction = params.next
    ? el(
        'button',
        {
          type: 'button',
          className: 'btn btn-primary solved-bar-btn',
          onClick: () => navigate({ view: 'level', id: params.next! }, true),
        },
        'Next Level',
      )
    : options.onNewRandomLevel
      ? el(
          'button',
          {
            type: 'button',
            className: 'btn btn-primary solved-bar-btn',
            onClick: () => options.onNewRandomLevel!(),
          },
          'New Random',
        )
      : el(
          'button',
          {
            type: 'button',
            className: 'btn btn-primary solved-bar-btn',
            onClick: () => options.backRoute(),
          },
          'Menu',
        );

  const solvedBar = el(
    'div',
    {
      className: 'solved-bar',
      role: 'region',
      'aria-label': 'Level solved actions',
    },
    el(
      'button',
      {
        type: 'button',
        className: 'btn btn-secondary solved-bar-btn',
        onClick: () => {
          if (lastWinState) showWinModal(lastWinState);
        },
      },
      'Results',
    ),
    solvedBarPrimaryAction,
  );
  solvedBar.hidden = true;

  const boardContainer = el('div', { className: 'board-stage' }, boardCanvas, solvedBar);

  // DOM order: mobile portrait stacks rightHudPanel above boardContainer;
  // desktop CSS orders [packRailEl (left), boardContainer (center hero), rightHudPanel (right)]!
  const stage = el(
    'main',
    { className: 'gameplay-layout' },
    packRailEl,
    rightHudPanel,
    boardContainer,
  );
  const shell = el('div', { className: 'page-shell gameplay-shell' }, toolbar, stage);

  const isDesktopLandscape = () =>
    window.innerWidth >= 780 && window.innerWidth / Math.max(1, window.innerHeight) >= 1.1;

  const drawGoal = () => {
    if (goalCssW <= 0 || goalCssH <= 0) return;
    const ctx = syncCanvasSize(goalCanvas, goalCssW, goalCssH);
    if (!ctx) return;
    ctx.clearRect(0, 0, goalCssW, goalCssH);
    const maxGoalCell = isDesktopLandscape() ? 58 : Infinity;
    const bounds = computeBoardBounds(
      goalCssW,
      goalCssH,
      params.numRows,
      params.numCols,
      2,
      maxGoalCell,
    );
    const padding = Math.max(
      1,
      Math.min(2.5, ((bounds.right - bounds.left) / params.numCols) * 0.05),
    );
    renderBoard(ctx, session.goal, bounds, padding, currentTheme);
  };

  const drawBoard = () => {
    if (boardCssW <= 0 || boardCssH <= 0) return;
    const ctx = syncCanvasSize(boardCanvas, boardCssW, boardCssH);
    if (!ctx) return;
    ctx.clearRect(0, 0, boardCssW, boardCssH);
    const desktop = isDesktopLandscape();
    const maxCell = desktop ? 168 : Infinity;
    const margin = desktop ? 18 : 6;
    const fitBoard = (height: number) =>
      computeBoardBounds(boardCssW, height, params.numRows, params.numCols, margin, maxCell);
    boardBounds = fitBoard(boardCssH);
    // Keep the dice clear of the solved bar, moving or shrinking the board only if they would overlap.
    if (!solvedBar.hidden && boardBounds.bottom > solvedBar.offsetTop - margin) {
      boardBounds = fitBoard(solvedBar.offsetTop);
    }
    const cellSize = (boardBounds.right - boardBounds.left) / params.numCols;
    const padding = Math.max(2, Math.min(7, cellSize * 0.055));
    renderBoard(ctx, session.getDisplayBoard(), boardBounds, padding, currentTheme);
  };

  const requestDraw = () => {
    drawGoal();
    drawBoard();
  };

  const tick = (now: number) => {
    rafId = null;
    if (destroyed) return;
    const stillAnimating = session.update(now);
    drawBoard();
    if (stillAnimating || !session.moveQueue.isEmpty()) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const scheduleLoop = () => {
    if (destroyed || rafId !== null) return;
    rafId = window.requestAnimationFrame(tick);
  };

  const updateToolbarState = () => {
    mobileMoveCountEl.textContent = `Moves: ${session.numMoves}`;
    hudMovesValueEl.textContent = String(session.numMoves);

    const canUndo = session.canUndo();
    const canRedo = session.canRedo();
    const canReset = session.canReset();

    mobileUndoBtn.disabled = !canUndo;
    mobileRedoBtn.disabled = !canRedo;
    mobileResetBtn.disabled = !canReset;
    hudUndoBtn.disabled = !canUndo;
    hudRedoBtn.disabled = !canRedo;
    hudResetBtn.disabled = !canReset;

    if (!session.complete) {
      lastWinState = null;
    }
    if (solvedBar.hidden === session.complete) {
      solvedBar.hidden = !session.complete;
      drawBoard(); // the board makes room for the bar, and takes it back
    }
  };

  const updateTutorialAndMeta = () => {
    const text = getTutorialText(params.tutorialText, currentTheme);
    if (text) {
      tutorialEl.textContent = text;
      tutorialEl.classList.remove('is-subtle');
    } else {
      tutorialEl.textContent = session.helpText(currentTheme);
      tutorialEl.classList.add('is-subtle');
    }
  };

  const session = new GameSession(params, {
    onMove: (kind) => {
      if (kind === 'move') playMoveSound();
      else if (kind === 'undo' || kind === 'redo') playUndoSound();
      else if (kind === 'blocked') playBlockedSound();
    },
    onStateChange: () => {
      updateToolbarState();
      persist();
      scheduleLoop();
    },
    onWin: (moves) => {
      persist();
      playWinSound();
      openWinModal(moves);
      updateToolbarState();
    },
  });

  if (options.loadSave) {
    const saved = loadSavedLevel(params.id);
    if (saved) {
      session.loadFromSave(saved);
    }
  }

  root.replaceChildren(shell);
  updateToolbarState();
  updateEarnedStatusDisplay();
  updateTutorialAndMeta();
  renderPackRail();

  const measureAndDraw = () => {
    const bRect = boardContainer.getBoundingClientRect();
    boardCssW = bRect.width;
    boardCssH = bRect.height;
    const gRect = goalBox.getBoundingClientRect();
    goalCssW = gRect.width;
    goalCssH = gRect.height;
    requestDraw();
  };

  const resizeObserver = new ResizeObserver((entries) => {
    let boardChanged = false;
    let goalChanged = false;
    for (const entry of entries) {
      const { width, height } = entry.contentRect;
      if (entry.target === boardContainer) {
        boardCssW = width;
        boardCssH = height;
        boardChanged = true;
      } else if (entry.target === goalBox) {
        goalCssW = width;
        goalCssH = height;
        goalChanged = true;
      }
    }
    if (goalChanged) drawGoal();
    if (boardChanged) drawBoard();
  });
  resizeObserver.observe(boardContainer);
  resizeObserver.observe(goalBox);

  const detachSwipe = attachSwipeController(boardCanvas, {
    getBounds: () => boardBounds,
    getGridSize: () => ({ numRows: params.numRows, numCols: params.numCols }),
    onPreview: (result) => {
      session.setPreview(result.axis, result.direction, result.offset, result.progress);
      drawBoard();
    },
    onCancelPreview: () => {
      session.resetPreview();
      drawBoard();
    },
    onCommit: (result) => {
      session.enqueueMove(result.axis, result.direction, result.offset, performance.now());
      scheduleLoop();
    },
  });

  const onKeyDown = (e: KeyboardEvent) => {
    if (isModalOpen()) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) {
        session.redoMove(performance.now());
      } else {
        session.undoMove(performance.now());
      }
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      session.redoMove(performance.now());
      return;
    }
    if (
      !e.metaKey &&
      !e.ctrlKey &&
      !e.altKey &&
      e.key.toLowerCase() === 'r' &&
      session.canReset()
    ) {
      e.preventDefault();
      session.reset();
      requestDraw();
    }
  };
  document.addEventListener('keydown', onKeyDown);

  const onBeforeUnload = () => persist();
  window.addEventListener('beforeunload', onBeforeUnload);

  window.requestAnimationFrame(() => {
    if (!destroyed) measureAndDraw();
  });

  return () => {
    destroyed = true;
    persist();
    if (rafId !== null) window.cancelAnimationFrame(rafId);
    resizeObserver.disconnect();
    detachSwipe();
    document.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('beforeunload', onBeforeUnload);
    unsubSound();
    unsubTheme();
  };
}
