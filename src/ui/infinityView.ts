import {
  ALL_COLOR_SCHEMES,
  ALL_DENSITIES,
  ALL_MODES,
  COLOR_SCHEME_LABELS,
  COL_MODES,
  ColorScheme,
  DENSITY_LABELS,
  Density,
  MODE_LABELS,
  Mode,
  RandomLevelParams,
  densityLabelForMode,
  feelingLucky,
  formatRandomLevelParams,
  maxNumColsForScheme,
  maxNumRowsForScheme,
  modeHasDensity,
  parseRandomLevelParams,
  serializeRandomLevelParams,
} from '../engine/infinity/params';
import { generateSeed } from '../engine/infinity/prng';
import { goBack, navigate } from '../router';
import {
  findResumableInfinitySeed,
  getRecentInfinityEntries,
  pushRecentInfinityEntry,
} from '../storage';
import {
  UI_ICONS,
  createBackButton,
  createThemeToggleButton,
  el,
  showModal,
  svgIcon,
} from './dom';

export function launchRandomInfinity(replace = false): void {
  const params = feelingLucky();
  const encoded = serializeRandomLevelParams(params);
  const seed = generateSeed();
  pushRecentInfinityEntry(encoded, seed);
  navigate({ view: 'infinity-play', encodedParams: encoded, seed }, replace);
}

export function mountInfinityView(root: HTMLElement): () => void {
  const initial = feelingLucky();

  let rowMode: Mode = initial.rowMode;
  let colMode: Mode = initial.colMode ?? Mode.WIDE;
  let colorScheme: ColorScheme = initial.colorScheme;
  let numRows: number = Math.min(4, maxNumRowsForScheme(colorScheme));
  let numCols: number = Math.min(4, maxNumColsForScheme(colorScheme, rowMode));
  let rowDepth = 1;
  let colDepth = 1;
  let density: Density = initial.density ?? Density.COMMON;
  let blockedRows = 1;
  let blockedCols = 1;

  const { button: themeBtn, cleanup: unsubTheme } = createThemeToggleButton();

  const openRecentModal = () => {
    const recents = getRecentInfinityEntries()
      .map((entry) => ({
        entry,
        parsed: parseRandomLevelParams(entry.params),
      }))
      .filter(
        (x): x is { entry: { params: string; seed?: string }; parsed: RandomLevelParams } =>
          x.parsed !== null,
      );

    const listEl =
      recents.length === 0
        ? el('p', { className: 'empty-state' }, 'No recent Infinity levels yet.')
        : el(
            'div',
            { className: 'recent-list' },
            ...recents.map(({ entry, parsed }) =>
              el(
                'button',
                {
                  type: 'button',
                  className: 'recent-item',
                  onClick: () => {
                    close();
                    const seed = entry.seed ?? generateSeed();
                    pushRecentInfinityEntry(entry.params, seed);
                    navigate({
                      view: 'infinity-play',
                      encodedParams: entry.params,
                      seed,
                    });
                  },
                },
                entry.seed
                  ? `${formatRandomLevelParams(parsed)}\nSeed: ${entry.seed}`
                  : formatRandomLevelParams(parsed),
              ),
            ),
          );

    const close = showModal({
      title: 'Recent Infinity Levels',
      body: [listEl],
      actions: [
        {
          label: 'Close',
          variant: 'primary',
          onClick: () => close(),
        },
      ],
    });
  };

  const toolbar = el(
    'header',
    { className: 'topbar' },
    el(
      'div',
      { className: 'topbar-inner' },
      el(
        'div',
        { className: 'topbar-left' },
        createBackButton(() => goBack({ view: 'home' }), 'Back to Level Select'),
        el('h1', { className: 'topbar-title' }, 'Infinity Builder'),
      ),
      el(
        'div',
        { className: 'topbar-actions' },
        el(
          'button',
          {
            type: 'button',
            className: 'icon-btn',
            title: 'Recent Levels',
            'aria-label': 'Recent Levels',
            onClick: openRecentModal,
          },
          svgIcon(UI_ICONS.history),
        ),
        themeBtn,
      ),
    ),
  );

  // Form controls
  const rowModeLabel = el('label', { htmlFor: 'row-mode-select' }, 'Mode');
  const rowModeSelect = el('select', { id: 'row-mode-select', className: 'form-select' });
  for (const m of ALL_MODES) {
    rowModeSelect.appendChild(el('option', { value: m }, MODE_LABELS[m]));
  }
  rowModeSelect.value = rowMode;

  const colModeSelect = el('select', { id: 'col-mode-select', className: 'form-select' });
  for (const m of COL_MODES) {
    colModeSelect.appendChild(el('option', { value: m }, MODE_LABELS[m]));
  }
  colModeSelect.value = colMode;
  const colModeRow = el(
    'div',
    { className: 'form-row' },
    el('label', { htmlFor: 'col-mode-select' }, 'Col Mode'),
    colModeSelect,
  );

  const colorSchemeSelect = el('select', { id: 'color-scheme-select', className: 'form-select' });
  for (const cs of ALL_COLOR_SCHEMES) {
    colorSchemeSelect.appendChild(el('option', { value: cs }, COLOR_SCHEME_LABELS[cs]));
  }
  colorSchemeSelect.value = colorScheme;

  const numRowsSelect = el('select', { id: 'num-rows-select', className: 'form-select' });
  const numColsSelect = el('select', { id: 'num-cols-select', className: 'form-select' });

  const rowDepthSelect = el('select', { id: 'row-depth-select', className: 'form-select' });
  const rowDepthRow = el(
    'div',
    { className: 'form-row' },
    el('label', { htmlFor: 'row-depth-select' }, 'Row Depth'),
    rowDepthSelect,
  );

  const colDepthSelect = el('select', { id: 'col-depth-select', className: 'form-select' });
  const colDepthRow = el(
    'div',
    { className: 'form-row' },
    el('label', { htmlFor: 'col-depth-select' }, 'Col Depth'),
    colDepthSelect,
  );

  const densityLabel = el('label', { htmlFor: 'density-select' }, 'Density');
  const densitySelect = el('select', { id: 'density-select', className: 'form-select' });
  for (const d of ALL_DENSITIES) {
    densitySelect.appendChild(el('option', { value: d }, DENSITY_LABELS[d]));
  }
  densitySelect.value = density;
  const densityRow = el('div', { className: 'form-row' }, densityLabel, densitySelect);

  const blockedRowsSelect = el('select', { id: 'blocked-rows-select', className: 'form-select' });
  const blockedRowsRow = el(
    'div',
    { className: 'form-row' },
    el('label', { htmlFor: 'blocked-rows-select' }, '# Static Rows'),
    blockedRowsSelect,
  );

  const blockedColsSelect = el('select', { id: 'blocked-cols-select', className: 'form-select' });
  const blockedColsRow = el(
    'div',
    { className: 'form-row' },
    el('label', { htmlFor: 'blocked-cols-select' }, '# Static Cols'),
    blockedColsSelect,
  );

  const setNumericOptions = (
    select: HTMLSelectElement,
    min: number,
    max: number,
    current: number,
  ): number => {
    const clamped = Math.max(min, Math.min(max, current));
    const expectedCount = max - min + 1;
    const needsRebuild =
      select.options.length !== expectedCount ||
      select.options[0]?.value !== String(min) ||
      select.options[expectedCount - 1]?.value !== String(max);

    if (needsRebuild) {
      const frag = document.createDocumentFragment();
      for (let v = min; v <= max; v++) {
        frag.appendChild(el('option', { value: String(v) }, String(v)));
      }
      select.replaceChildren(frag);
    }
    select.value = String(clamped);
    return clamped;
  };

  const syncForm = () => {
    const isHybridAxis = COL_MODES.includes(rowMode);
    rowModeLabel.textContent = isHybridAxis ? 'Row Mode' : 'Mode';
    colModeRow.hidden = !isHybridAxis;

    const maxR = maxNumRowsForScheme(colorScheme);
    const maxC = maxNumColsForScheme(colorScheme, rowMode);
    numRows = setNumericOptions(numRowsSelect, 2, maxR, numRows);
    numCols = setNumericOptions(numColsSelect, 2, maxC, numCols);

    const showRowDepth = rowMode === Mode.WIDE || rowMode === Mode.STATIC;
    rowDepthRow.hidden = !showRowDepth;
    if (showRowDepth) {
      rowDepth = setNumericOptions(rowDepthSelect, 1, numRows, rowDepth);
    }

    const showColDepth =
      (isHybridAxis && colMode === Mode.WIDE) || rowMode === Mode.STATIC;
    colDepthRow.hidden = !showColDepth;
    if (showColDepth) {
      colDepth = setNumericOptions(colDepthSelect, 1, numCols, colDepth);
    }

    const showDensity = modeHasDensity(rowMode);
    densityRow.hidden = !showDensity;
    if (showDensity) {
      densityLabel.textContent = densityLabelForMode(rowMode);
    }

    const showBlocked = rowMode === Mode.STATIC;
    blockedRowsRow.hidden = !showBlocked;
    blockedColsRow.hidden = !showBlocked;
    if (showBlocked) {
      blockedRows = setNumericOptions(blockedRowsSelect, 1, numRows, blockedRows);
      blockedCols = setNumericOptions(blockedColsSelect, 1, numCols, blockedCols);
    }
  };

  rowModeSelect.addEventListener('change', () => {
    rowMode = rowModeSelect.value as Mode;
    if (COL_MODES.includes(rowMode)) {
      colMode = rowMode;
      colModeSelect.value = colMode;
    }
    syncForm();
  });
  colModeSelect.addEventListener('change', () => {
    colMode = colModeSelect.value as Mode;
    syncForm();
  });
  colorSchemeSelect.addEventListener('change', () => {
    colorScheme = colorSchemeSelect.value as ColorScheme;
    syncForm();
  });
  numRowsSelect.addEventListener('change', () => {
    numRows = Number.parseInt(numRowsSelect.value, 10);
    syncForm();
  });
  numColsSelect.addEventListener('change', () => {
    numCols = Number.parseInt(numColsSelect.value, 10);
    syncForm();
  });
  rowDepthSelect.addEventListener('change', () => {
    rowDepth = Number.parseInt(rowDepthSelect.value, 10);
  });
  colDepthSelect.addEventListener('change', () => {
    colDepth = Number.parseInt(colDepthSelect.value, 10);
  });
  densitySelect.addEventListener('change', () => {
    density = densitySelect.value as Density;
  });
  blockedRowsSelect.addEventListener('change', () => {
    blockedRows = Number.parseInt(blockedRowsSelect.value, 10);
  });
  blockedColsSelect.addEventListener('change', () => {
    blockedCols = Number.parseInt(blockedColsSelect.value, 10);
  });

  const buildParams = (): RandomLevelParams => {
    const isHybridAxis = COL_MODES.includes(rowMode);
    const effectiveColMode = isHybridAxis ? colMode : null;
    return {
      numRows,
      numCols,
      colorScheme,
      rowMode,
      colMode: effectiveColMode,
      rowDepth: rowMode === Mode.WIDE || rowMode === Mode.STATIC ? rowDepth : null,
      colDepth: effectiveColMode === Mode.WIDE || rowMode === Mode.STATIC ? colDepth : null,
      density: modeHasDensity(rowMode) ? density : null,
      blockedRows: rowMode === Mode.STATIC ? blockedRows : null,
      blockedCols: rowMode === Mode.STATIC ? blockedCols : null,
    };
  };

  const launchLevel = (params: RandomLevelParams, seed?: string) => {
    const encoded = serializeRandomLevelParams(params);
    const effectiveSeed = seed ?? generateSeed();
    pushRecentInfinityEntry(encoded, effectiveSeed);
    navigate({
      view: 'infinity-play',
      encodedParams: encoded,
      seed: effectiveSeed,
    });
  };

  const generateBtn = el(
    'button',
    {
      type: 'button',
      className: 'btn btn-primary btn-lg',
      onClick: () => {
        const params = buildParams();
        const encoded = serializeRandomLevelParams(params);
        const existingSeed = findResumableInfinitySeed(encoded);
        if (existingSeed) {
          const close = showModal({
            title: 'Load Save?',
            body: [
              el(
                'p',
                null,
                "You've previously played an ∞ level with these params. Would you like to resume it?",
              ),
            ],
            actions: [
              {
                label: 'Create new level',
                variant: 'secondary',
                onClick: () => {
                  close();
                  launchLevel(params);
                },
              },
              {
                label: 'Resume old level',
                variant: 'primary',
                onClick: () => {
                  close();
                  launchLevel(params, existingSeed);
                },
              },
            ],
          });
        } else {
          launchLevel(params);
        }
      },
    },
    'Generate Level',
  );

  const luckyBtn = el(
    'button',
    {
      type: 'button',
      className: 'btn btn-secondary btn-lg',
      onClick: () => launchRandomInfinity(),
    },
    "I'm feeling lucky",
  );

  const formCard = el(
    'div',
    { className: 'infinity-form' },
    el('div', { className: 'form-row' }, rowModeLabel, rowModeSelect),
    colModeRow,
    el(
      'div',
      { className: 'form-row' },
      el('label', { htmlFor: 'color-scheme-select' }, 'Color Scheme'),
      colorSchemeSelect,
    ),
    el(
      'div',
      { className: 'form-row' },
      el('label', { htmlFor: 'num-rows-select' }, '# Rows'),
      numRowsSelect,
    ),
    el(
      'div',
      { className: 'form-row' },
      el('label', { htmlFor: 'num-cols-select' }, '# Cols'),
      numColsSelect,
    ),
    rowDepthRow,
    colDepthRow,
    densityRow,
    blockedRowsRow,
    blockedColsRow,
    el('div', { className: 'infinity-submit-row' }, generateBtn, luckyBtn),
  );

  syncForm();

  const main = el('main', { className: 'infinity-content' }, formCard);
  const shell = el('div', { className: 'page-shell' }, toolbar, main);
  root.replaceChildren(shell);

  return () => {
    unsubTheme();
  };
}
