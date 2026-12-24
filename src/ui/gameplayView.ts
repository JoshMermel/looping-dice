import { ThemeMode, UNLIMITED_MOVES } from '../data/strings';
import { GameSession, GameplayParams } from '../engine/gameSession';
import { Bounds } from '../engine/types';
import {
  playBlockedSound,
  playMoveSound,
  playRedoSound,
  playResetSound,
  playUndoSound,
  playWinSound,
} from '../sound';
import {
  getSidebarOpen,
  loadSavedLevel,
  saveLevel,
  setSidebarOpen,
} from '../storage';
import { getResolvedTheme } from '../theme';
import {
  computeBoardBounds,
  renderBoard,
  syncCanvasSize,
} from './canvasRenderer';
import { el, isModalOpen, showToast } from './dom';
import { createGameplayDialogs } from './gameplay/dialogs';
import { createGameplayHud } from './gameplay/hud';
import { createPackRail } from './gameplay/packRail';
import { attachSwipeController } from './swipeController';

interface GameplayViewOptions {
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

  const persist = () => {
    saveLevel(params.id, session.serialize());
  };

  const handleReset = () => {
    const hadProgress = session.numMoves > 0;
    session.reset();
    requestDraw();
    if (hadProgress) {
      showToast('Level reset — Undo to restore');
    }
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

  const packRail = createPackRail({
    params,
    isInfinity,
    seed: options.seed,
    initialOpen: sidebarOpen,
    onPersist: persist,
    onNewRandomLevel: options.onNewRandomLevel,
  });

  const dialogs = createGameplayDialogs({
    params,
    isInfinity,
    seed: options.seed,
    getTheme: () => currentTheme,
    getHelpText: (theme) => session.helpText(theme),
    onBack: () => {
      persist();
      options.backRoute();
    },
    onRetry: () => {
      session.reset();
      requestDraw();
    },
    onCopyMoves: copyMoves,
    onCopyLink: copyLink,
    onScoreRecorded: () => {
      hud.updateEarnedStatus();
      packRail.render();
    },
    onNewRandomLevel: options.onNewRandomLevel,
  });

  const hud = createGameplayHud({
    params,
    isInfinity,
    seed: options.seed,
    initialSidebarOpen: sidebarOpen,
    onToggleSidebar: () => {
      sidebarOpen = !sidebarOpen;
      setSidebarOpen(sidebarOpen);
      packRail.setCollapsed(!sidebarOpen);
      return sidebarOpen;
    },
    onBack: () => {
      persist();
      options.backRoute();
    },
    onUndo: () => session.undoMove(performance.now()),
    onRedo: () => session.redoMove(performance.now()),
    onReset: handleReset,
    onOpenHelp: () => dialogs.openHelp(),
    onCopyMoves: copyMoves,
    onCopyLink: copyLink,
    onReopenResults: () => dialogs.reopenLastWin(),
    onThemeChanged: (resolved) => {
      currentTheme = resolved;
      hud.updateTutorialAndRules(currentTheme, session.helpText(currentTheme));
      requestDraw();
    },
    onNewRandomLevel: options.onNewRandomLevel,
  });

  const boardCanvas = el('canvas', {
    className: 'board-canvas',
    'aria-label': 'Looping Dice puzzle board',
  });
  const boardContainer = el('div', { className: 'board-stage' }, boardCanvas, hud.solvedBar);

  // DOM order: mobile portrait stacks rightHudPanel above boardContainer;
  // desktop CSS orders [packRail (left), boardContainer (center hero), rightHudPanel (right)].
  const stage = el(
    'main',
    { className: 'gameplay-layout' },
    packRail.element,
    hud.rightHudPanel,
    boardContainer,
  );
  const shell = el('div', { className: 'page-shell gameplay-shell' }, hud.toolbar, stage);

  const isDesktopLandscape = () =>
    window.innerWidth >= 780 && window.innerWidth / Math.max(1, window.innerHeight) >= 1.1;

  const drawGoal = () => {
    if (goalCssW <= 0 || goalCssH <= 0) return;
    const ctx = syncCanvasSize(hud.goalCanvas, goalCssW, goalCssH);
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
    boardBounds = computeBoardBounds(
      boardCssW,
      boardCssH,
      params.numRows,
      params.numCols,
      margin,
      maxCell,
    );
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

  const syncControls = () => {
    if (!session.complete && !session.canUndoReset()) {
      dialogs.clearLastWin();
    }
    hud.updateControls({
      numMoves: session.numMoves,
      canUndo: session.canUndo(),
      canRedo: session.canRedo(),
      canReset: session.canReset(),
      complete: session.complete,
    });
  };

  const session = new GameSession(params, {
    onMove: (event) => {
      switch (event.kind) {
        case 'move':
          playMoveSound(event.moveType, event.moveIndex, event.depth);
          break;
        case 'undo':
          playUndoSound(event.moveIndex);
          break;
        case 'redo':
          playRedoSound(event.moveIndex);
          break;
        case 'blocked':
          playBlockedSound(event.reason);
          break;
        case 'reset':
          playResetSound();
          break;
      }
    },
    onStateChange: () => {
      syncControls();
      persist();
      scheduleLoop();
    },
    onWin: (moves) => {
      persist();
      const isPerfect = !isInfinity && moves <= (params.fourStar ?? UNLIMITED_MOVES);
      playWinSound(isPerfect);
      if (isPerfect) {
        boardContainer.classList.remove('is-perfect-burst');
        void boardContainer.offsetWidth;
        boardContainer.classList.add('is-perfect-burst');
        boardContainer.addEventListener(
          'animationend',
          () => boardContainer.classList.remove('is-perfect-burst'),
          { once: true },
        );
      }
      dialogs.recordAndOpenWin(moves);
      syncControls();
    },
  });

  if (options.loadSave) {
    const saved = loadSavedLevel(params.id);
    if (saved) {
      session.loadFromSave(saved);
    }
  }

  root.replaceChildren(shell);
  syncControls();
  hud.updateEarnedStatus();
  hud.updateTutorialAndRules(currentTheme, session.helpText(currentTheme));
  packRail.render();

  const measureAndDraw = () => {
    const bRect = boardContainer.getBoundingClientRect();
    boardCssW = bRect.width;
    boardCssH = bRect.height;
    const gRect = hud.goalBox.getBoundingClientRect();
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
      } else if (entry.target === hud.goalBox) {
        goalCssW = width;
        goalCssH = height;
        goalChanged = true;
      }
    }
    if (goalChanged) drawGoal();
    if (boardChanged) drawBoard();
  });
  resizeObserver.observe(boardContainer);
  resizeObserver.observe(hud.goalBox);

  const detachSwipe = attachSwipeController(boardCanvas, {
    getBounds: () => boardBounds,
    getGridSize: () => ({ numRows: params.numRows, numCols: params.numCols }),
    onPreview: (result) => {
      session.setPreview(result.axis, result.direction, result.offset);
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
      handleReset();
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
    hud.cleanup();
  };
}
