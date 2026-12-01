import {
  ThemeMode,
  computeStars,
  getTutorialText,
  starString,
} from '../../data/strings';
import { GameplayParams } from '../../engine/gameSession';
import { navigate } from '../../router';
import { getHighscore } from '../../storage';
import {
  UI_ICONS,
  createSoundToggleButton,
  createThemeToggleButton,
  el,
  svgIcon,
} from '../dom';

interface ActionSpec {
  id: 'undo' | 'redo' | 'reset';
  label: string;
  title: string;
  ariaLabel: string;
  icon: string;
  onClick: () => void;
}

export interface GameplayHudOptions {
  params: GameplayParams;
  isInfinity: boolean;
  seed?: string;
  initialSidebarOpen: boolean;
  onToggleSidebar: () => boolean;
  onBack: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onReset: () => void;
  onOpenHelp: () => void;
  onCopyMoves: () => void;
  onCopyLink: () => void;
  onReopenResults: () => void;
  onThemeChanged: (resolved: ThemeMode) => void;
  onNewRandomLevel?: () => void;
}

export interface GameplayControlState {
  numMoves: number;
  canUndo: boolean;
  canRedo: boolean;
  canReset: boolean;
  complete: boolean;
}

export interface GameplayHudController {
  toolbar: HTMLElement;
  rightHudPanel: HTMLElement;
  goalCanvas: HTMLCanvasElement;
  goalBox: HTMLDivElement;
  solvedBar: HTMLDivElement;
  updateControls: (state: GameplayControlState) => void;
  updateEarnedStatus: () => void;
  updateTutorialAndRules: (theme: ThemeMode, helpText: string) => void;
  cleanup: () => void;
}

function buildActionButtonPair(spec: ActionSpec): {
  mobile: HTMLButtonElement;
  desktop: HTMLButtonElement;
} {
  const mobile = el(
    'button',
    {
      type: 'button',
      className: 'icon-btn desktop-hide',
      title: spec.title,
      'aria-label': spec.ariaLabel,
      onClick: spec.onClick,
    },
    svgIcon(spec.icon),
  );
  const desktop = el(
    'button',
    {
      type: 'button',
      className: 'hud-action-btn',
      title: spec.title,
      onClick: spec.onClick,
    },
    svgIcon(spec.icon, 18),
    el('span', null, spec.label),
  );
  return { mobile, desktop };
}

export function createGameplayHud(options: GameplayHudOptions): GameplayHudController {
  const { params, isInfinity } = options;

  const mobileMoveCountEl = el('span', { className: 'move-counter desktop-hide' }, 'Moves: 0');
  const hudMovesValueEl = el('span', { className: 'hud-stat-value' }, '0');
  const hudBestValueEl = el('span', { className: 'hud-stat-value' }, '—');
  const hudBadgeRowEl = el('div', { className: 'hud-badge-row' });
  const tutorialEl = el('p', { className: 'tutorial-text' });
  const desktopRulesEl = el('p', { className: 'tutorial-rules desktop-only' });
  desktopRulesEl.hidden = true;

  const sidebarToggleBtn = el(
    'button',
    {
      type: 'button',
      className: 'icon-btn wide-desktop-only',
      title: 'Toggle level list sidebar',
      'aria-label': 'Toggle level list sidebar',
      'aria-pressed': String(options.initialSidebarOpen),
      onClick: () => {
        const nowOpen = options.onToggleSidebar();
        sidebarToggleBtn.setAttribute('aria-pressed', String(nowOpen));
      },
    },
    svgIcon(UI_ICONS.sidebar),
  );

  const actionSpecs: ActionSpec[] = [
    {
      id: 'undo',
      label: 'Undo',
      title: 'Undo (Ctrl/Cmd+Z)',
      ariaLabel: 'Undo',
      icon: UI_ICONS.undo,
      onClick: options.onUndo,
    },
    {
      id: 'redo',
      label: 'Redo',
      title: 'Redo (Ctrl/Cmd+Shift+Z)',
      ariaLabel: 'Redo',
      icon: UI_ICONS.redo,
      onClick: options.onRedo,
    },
    {
      id: 'reset',
      label: 'Reset',
      title: 'Reset Level (R)',
      ariaLabel: 'Reset Level',
      icon: UI_ICONS.reset,
      onClick: options.onReset,
    },
  ];

  const actionButtons = Object.fromEntries(
    actionSpecs.map((spec) => [spec.id, buildActionButtonPair(spec)]),
  ) as Record<ActionSpec['id'], { mobile: HTMLButtonElement; desktop: HTMLButtonElement }>;

  const helpBtn = el(
    'button',
    {
      type: 'button',
      className: 'icon-btn',
      title: 'About Level',
      'aria-label': 'About Level',
      onClick: options.onOpenHelp,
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
      onClick: options.onCopyMoves,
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
      onClick: options.onCopyLink,
    },
    svgIcon(UI_ICONS.share),
  );

  const { button: soundBtn, cleanup: unsubSound } = createSoundToggleButton();
  soundBtn.classList.add('desktop-only');
  const { button: themeBtn, cleanup: unsubTheme } = createThemeToggleButton(
    options.onThemeChanged,
  );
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
            onClick: options.onBack,
          },
          svgIcon(UI_ICONS.back),
        ),
        sidebarToggleBtn,
        el('h1', { className: 'topbar-title' }, `#${params.displayId}`),
        subtitleText
          ? el('span', { className: 'topbar-subtitle desktop-only' }, subtitleText)
          : null,
        mobileMoveCountEl,
      ),
      el(
        'div',
        { className: 'topbar-actions' },
        actionButtons.undo.mobile,
        actionButtons.redo.mobile,
        actionButtons.reset.mobile,
        helpBtn,
        copyBtn,
        shareBtn,
        el('span', { className: 'topbar-sep desktop-only', 'aria-hidden': 'true' }),
        soundBtn,
        themeBtn,
      ),
    ),
  );

  // Right HUD panel (Goal + Moves/Best + Tutorial & Desktop Rules + Undo/Redo/Reset)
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
    actionButtons.undo.desktop,
    actionButtons.redo.desktop,
    actionButtons.reset.desktop,
  );

  const rightHudPanel = el(
    'aside',
    { className: 'gameplay-info-panel' },
    goalCard,
    hudStats,
    el('div', { className: 'tutorial-card' }, tutorialEl, desktopRulesEl),
    hudControls,
  );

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
            onClick: options.onBack,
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
        onClick: options.onReopenResults,
      },
      'Results',
    ),
    solvedBarPrimaryAction,
  );
  solvedBar.hidden = true;

  const updateControls = (state: GameplayControlState) => {
    mobileMoveCountEl.textContent = `Moves: ${state.numMoves}`;
    hudMovesValueEl.textContent = String(state.numMoves);

    actionButtons.undo.mobile.disabled = !state.canUndo;
    actionButtons.undo.desktop.disabled = !state.canUndo;
    actionButtons.redo.mobile.disabled = !state.canRedo;
    actionButtons.redo.desktop.disabled = !state.canRedo;
    actionButtons.reset.mobile.disabled = !state.canReset;
    actionButtons.reset.desktop.disabled = !state.canReset;

    solvedBar.hidden = !state.complete;
  };

  // Only displays earned stars (if solved) or Infinity seed — never spoils hidden par thresholds.
  const updateEarnedStatus = () => {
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

  const updateTutorialAndRules = (theme: ThemeMode, helpText: string) => {
    const tutorial = getTutorialText(params.tutorialText, theme);
    if (tutorial) {
      tutorialEl.textContent = tutorial;
      tutorialEl.classList.remove('is-subtle');
      // Always show level rules in the desktop right sidebar even on tutorial levels.
      desktopRulesEl.textContent = helpText;
      desktopRulesEl.hidden = !helpText;
    } else {
      tutorialEl.textContent = helpText;
      tutorialEl.classList.add('is-subtle');
      desktopRulesEl.textContent = '';
      desktopRulesEl.hidden = true;
    }
  };

  return {
    toolbar,
    rightHudPanel,
    goalCanvas,
    goalBox,
    solvedBar,
    updateControls,
    updateEarnedStatus,
    updateTutorialAndRules,
    cleanup: () => {
      unsubSound();
      unsubTheme();
    },
  };
}
