import {
  ThemeMode,
  UNLIMITED_MOVES,
  computeStars,
  pluralizedMoves,
  starString,
} from '../../data/strings';
import { GameplayParams } from '../../engine/gameSession';
import { navigate } from '../../router';
import { isSoundEnabled, onSoundChange, toggleSound } from '../../sound';
import { getHighscore, setHighscore } from '../../storage';
import { cycleTheme, onThemeChange } from '../../theme';
import { ModalAction, UI_ICONS, el, showModal, svgIcon } from '../dom';

interface WinSummaryState {
  scoreSummary: string;
  earnedStars: number;
  nextTargetText: string;
}

interface GameplayDialogsOptions {
  params: GameplayParams;
  isInfinity: boolean;
  seed?: string;
  getTheme: () => ThemeMode;
  getHelpText: (theme: ThemeMode) => string;
  onBack: () => void;
  onRetry: () => void;
  onCopyMoves: () => void;
  onCopyLink: () => void;
  onScoreRecorded: () => void;
  onNewRandomLevel?: () => void;
}

interface GameplayDialogsController {
  recordAndOpenWin: (numMoves: number) => void;
  reopenLastWin: () => void;
  clearLastWin: () => void;
  hasLastWin: () => boolean;
  openHelp: () => void;
}

function nextStarTargetMessage(
  bestMoves: number | null,
  fourStar: number,
  threeStar: number,
  twoStar: number,
  isInfinity: boolean,
): string {
  if (bestMoves === null) {
    return 'Win in any number of moves to earn a star.';
  }
  if (bestMoves <= fourStar) {
    return isInfinity ? 'Nice solve!' : "You've earned all possible stars!";
  }
  if (bestMoves <= threeStar) {
    return `Win in ${pluralizedMoves(fourStar)} for a perfect score.`;
  }
  if (bestMoves <= twoStar) {
    return `Win in ${pluralizedMoves(threeStar)} to earn three stars.`;
  }
  return `Win in ${pluralizedMoves(twoStar)} to earn two stars.`;
}

export function createGameplayDialogs(
  options: GameplayDialogsOptions,
): GameplayDialogsController {
  const { params, isInfinity } = options;
  let lastWinState: WinSummaryState | null = null;

  const showWinModal = (state: WinSummaryState) => {
    const actions: ModalAction[] = [
      {
        label: 'Menu',
        variant: 'secondary',
        onClick: () => {
          close();
          options.onBack();
        },
      },
      {
        label: 'Retry',
        variant: 'secondary',
        onClick: () => {
          options.onRetry();
          close();
        },
      },
      {
        label: 'Copy Moves',
        variant: 'secondary',
        onClick: () => {
          options.onCopyMoves();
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

    const isPerfect = !isInfinity && state.earnedStars === 4;
    const starGlyphs = [...starString(state.earnedStars)].map((glyph) =>
      el('span', { className: 'win-star' }, glyph),
    );

    const bodyNodes: HTMLElement[] = [
      el(
        'div',
        {
          className: `win-stars${isPerfect ? ' is-perfect' : ''}`,
          'aria-label': `${state.earnedStars} out of 4 stars`,
        },
        ...starGlyphs,
      ),
    ];
    if (isPerfect) {
      bodyNodes.push(el('div', { className: 'win-perfect-badge' }, 'Perfect Score!'));
    }
    bodyNodes.push(
      el('p', { className: 'win-summary' }, state.scoreSummary),
      el('p', { className: 'win-next-target' }, state.nextTargetText),
    );

    const close = showModal({
      title: isInfinity ? 'Solved!' : `Level #${params.displayId} Complete!`,
      body: bodyNodes,
      actions,
    });
  };

  const recordAndOpenWin = (numMoves: number) => {
    const fourStar = params.fourStar ?? UNLIMITED_MOVES;
    const threeStar = params.threeStar ?? UNLIMITED_MOVES;
    const twoStar = params.twoStar ?? UNLIMITED_MOVES;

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
    options.onScoreRecorded();

    const earnedStars = computeStars(numMoves, fourStar, threeStar, twoStar);
    const bestEver = oldHighscore === null ? numMoves : Math.min(oldHighscore, numMoves);
    const nextTargetText = nextStarTargetMessage(
      bestEver,
      fourStar,
      threeStar,
      twoStar,
      isInfinity,
    );

    lastWinState = { scoreSummary, earnedStars, nextTargetText };
    showWinModal(lastWinState);
  };

  const openHelp = () => {
    const hs = getHighscore(params.id);
    const fourStar = params.fourStar ?? UNLIMITED_MOVES;
    const threeStar = params.threeStar ?? UNLIMITED_MOVES;
    const twoStar = params.twoStar ?? UNLIMITED_MOVES;

    const helpRulesEl = el('p', { className: 'help-rules' }, options.getHelpText(options.getTheme()));
    const bodyNodes: HTMLElement[] = [helpRulesEl];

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
      bodyNodes.push(
        el(
          'p',
          { className: 'help-stars-msg' },
          nextStarTargetMessage(hs, fourStar, threeStar, twoStar, false),
        ),
      );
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
      helpRulesEl.textContent = options.getHelpText(resolved);
      modalThemeBtn.replaceChildren(
        svgIcon(resolved === 'dark' ? UI_ICONS.sun : UI_ICONS.moon, 18),
        el('span', null, resolved === 'dark' ? 'Theme: Dark' : 'Theme: Light'),
      );
    };
    syncModalTheme(options.getTheme());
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
            options.onCopyMoves();
            close();
          },
        },
        {
          label: 'Share Link',
          variant: 'secondary',
          onClick: () => {
            options.onCopyLink();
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

  return {
    recordAndOpenWin,
    reopenLastWin: () => {
      if (lastWinState) showWinModal(lastWinState);
    },
    clearLastWin: () => {
      lastWinState = null;
    },
    hasLastWin: () => lastWinState !== null,
    openHelp,
  };
}
