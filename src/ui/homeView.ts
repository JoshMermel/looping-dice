import { campaign } from '../data/campaign';
import { computeStars, starString } from '../data/strings';
import { navigate } from '../router';
import {
  exportProgressCode,
  getAllHighscores,
  getExpandedPacks,
  getHomeScroll,
  importProgressBackup,
  parseProgressCode,
  resetAllProgress,
  saveExpandedPacks,
  saveHomeScroll,
} from '../storage';
import {
  UI_ICONS,
  createSoundToggleButton,
  createThemeToggleButton,
  el,
  showModal,
  showToast,
  svgIcon,
} from './dom';
import { launchRandomInfinity } from './infinityView';

export function mountHomeView(root: HTMLElement): () => void {
  const highscores = getAllHighscores();
  const expanded = getExpandedPacks();

  const allLevelIds = Object.keys(campaign.levels);
  const totalLevels = allLevelIds.length;
  let totalCompleted = 0;
  let totalPerfect = 0;
  for (const id of allLevelIds) {
    const hs = highscores[id];
    if (typeof hs === 'number') {
      totalCompleted += 1;
      if (hs <= campaign.levels[id].fourStar) {
        totalPerfect += 1;
      }
    }
  }

  const { button: soundBtn, cleanup: unsubSound } = createSoundToggleButton();
  const { button: themeBtn, cleanup: unsubTheme } = createThemeToggleButton();

  const progressText =
    totalPerfect > 0
      ? `${totalCompleted} / ${totalLevels} · ${totalPerfect} 🏆`
      : `${totalCompleted} / ${totalLevels}`;

  const openBackupModal = () => {
    const code = exportProgressCode();
    const exportBox = el('textarea', {
      className: 'backup-code',
      readOnly: true,
      rows: '3',
      'aria-label': 'Exported backup code',
      onClick: () => exportBox.select(),
    });
    exportBox.value = code;

    const importBox = el('textarea', {
      className: 'backup-code',
      rows: '3',
      placeholder: 'Paste LD1:... backup code here',
      'aria-label': 'Backup code to import',
    });
    const errorEl = el('p', { className: 'backup-error' });
    errorEl.hidden = true;

    const handleImport = (mode: 'merge' | 'replace') => {
      const parsed = parseProgressCode(importBox.value);
      if (!parsed) {
        errorEl.textContent = 'Invalid backup code. Make sure you copied the full LD1:... string.';
        errorEl.hidden = false;
        return;
      }
      const { totalLevels, updatedCount } = importProgressBackup(parsed, mode);
      close();
      showToast(
        mode === 'merge'
          ? `Merged progress (${updatedCount} updated, ${totalLevels} solved)`
          : `Restored backup (${totalLevels} solved)`,
      );
      navigate({ view: 'home' }, true);
    };

    const close = showModal({
      title: 'Backup & Restore Progress',
      body: [
        el(
          'div',
          { className: 'backup-section' },
          el(
            'div',
            { className: 'backup-row' },
            el('strong', null, 'Export current progress'),
            el(
              'button',
              {
                type: 'button',
                className: 'btn btn-secondary btn-compact',
                onClick: () => {
                  exportBox.select();
                  navigator.clipboard?.writeText(code).then(
                    () => showToast('Backup code copied'),
                    () => showToast('Select & copy the code above'),
                  );
                },
              },
              'Copy Code',
            ),
          ),
          exportBox,
        ),
        el(
          'div',
          { className: 'backup-section' },
          el('strong', null, 'Restore from backup code'),
          importBox,
          errorEl,
          el(
            'div',
            { className: 'backup-actions' },
            el(
              'button',
              {
                type: 'button',
                className: 'btn btn-primary btn-compact',
                onClick: () => handleImport('merge'),
              },
              'Merge (Keep Best)',
            ),
            el(
              'button',
              {
                type: 'button',
                className: 'btn btn-danger btn-compact',
                onClick: () => handleImport('replace'),
              },
              'Replace All',
            ),
          ),
        ),
      ],
      actions: [
        {
          label: 'Close',
          variant: 'secondary',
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
        el('img', {
          src: `${import.meta.env.BASE_URL}icon.svg`,
          alt: '',
          className: 'topbar-logo',
        }),
        el('h1', { className: 'topbar-title' }, 'Looping Dice'),
        el('span', { className: 'topbar-pill' }, progressText),
      ),
      el(
        'div',
        { className: 'topbar-actions' },
        soundBtn,
        themeBtn,
        el(
          'button',
          {
            type: 'button',
            className: 'icon-btn',
            title: 'Backup & Restore Progress',
            'aria-label': 'Backup & Restore Progress',
            onClick: openBackupModal,
          },
          svgIcon(UI_ICONS.backup),
        ),
        el(
          'button',
          {
            type: 'button',
            className: 'icon-btn',
            title: 'About Looping Dice',
            'aria-label': 'About Looping Dice',
            onClick: () => navigate({ view: 'about' }),
          },
          svgIcon(UI_ICONS.info),
        ),
        el(
          'button',
          {
            type: 'button',
            className: 'text-btn danger-text',
            onClick: () => {
              const close = showModal({
                title: 'Reset all progress?',
                body: [
                  el(
                    'p',
                    null,
                    'Are you sure? This will reset progress on all levels and clear all stars and saved boards.',
                  ),
                ],
                actions: [
                  {
                    label: 'Cancel',
                    variant: 'secondary',
                    onClick: () => close(),
                  },
                  {
                    label: 'Yes (delete it all)',
                    variant: 'danger',
                    onClick: () => {
                      resetAllProgress();
                      close();
                      showToast('All progress reset');
                      navigate({ view: 'home' }, true);
                    },
                  },
                ],
              });
            },
          },
          'Reset',
        ),
      ),
    ),
  );

  // Featured Infinity Mode banner at top of dashboard
  const infinityBanner = el(
    'section',
    { className: 'infinity-banner' },
    el(
      'div',
      { className: 'infinity-banner-copy' },
      el('h2', { className: 'infinity-banner-title' }, 'Infinity Mode ∞'),
      el(
        'p',
        { className: 'infinity-banner-sub' },
        'Generate shareable seeded puzzles across all 11 mechanics.',
      ),
    ),
    el(
      'div',
      { className: 'infinity-banner-actions' },
      el(
        'button',
        {
          type: 'button',
          className: 'btn btn-primary',
          onClick: () => navigate({ view: 'infinity' }),
        },
        'Level Builder',
      ),
      el(
        'button',
        {
          type: 'button',
          className: 'btn btn-secondary',
          onClick: () => launchRandomInfinity(),
        },
        "I'm feeling lucky",
      ),
    ),
  );

  const packGrid = el('div', { className: 'pack-grid' });

  for (const pack of campaign.packs) {
    const isExpanded = expanded.has(pack.slug);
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

    const section = el('section', {
      className: `pack-card${isExpanded ? ' is-expanded' : ''}`,
    });

    const grid = el('div', { className: 'level-grid' });
    let gridPopulated = false;

    const populateGrid = () => {
      if (gridPopulated) return;
      gridPopulated = true;
      const frag = document.createDocumentFragment();
      for (const id of pack.levelIds) {
        const level = campaign.levels[id];
        if (!level) continue;
        const hs = typeof highscores[id] === 'number' ? highscores[id] : null;
        const stars = computeStars(hs, level.fourStar, level.threeStar, level.twoStar);
        const isComplete = stars > 0;

        frag.appendChild(
          el(
            'button',
            {
              type: 'button',
              className: `level-btn ${isComplete ? 'is-complete' : 'is-incomplete'}${stars === 4 ? ' is-perfect' : ''}`,
              onClick: () => navigate({ view: 'level', id: level.displayId }),
            },
            el('span', { className: 'level-btn-id' }, level.displayId),
            el('span', { className: 'level-btn-stars' }, starString(stars)),
          ),
        );
      }
      grid.appendChild(frag);
    };

    if (isExpanded) {
      populateGrid();
    }

    const headerBtn = el(
      'button',
      {
        type: 'button',
        className: 'pack-header',
        'aria-expanded': String(isExpanded),
        onClick: () => {
          const nowExpanded = !section.classList.contains('is-expanded');
          if (nowExpanded) {
            populateGrid();
          }
          section.classList.toggle('is-expanded', nowExpanded);
          headerBtn.setAttribute('aria-expanded', String(nowExpanded));
          if (nowExpanded) {
            expanded.add(pack.slug);
          } else {
            expanded.delete(pack.slug);
          }
          saveExpandedPacks(expanded);
        },
      },
      el(
        'span',
        { className: 'pack-header-left' },
        el('span', { className: 'pack-chevron' }, svgIcon(UI_ICONS.chevron, 22)),
        el('span', { className: 'pack-title' }, pack.title),
      ),
      el(
        'span',
        {
          className: `pack-progress${badgeStateClass}`,
        },
        `${completedCount} / ${pack.levelIds.length}`,
      ),
    );

    section.appendChild(headerBtn);
    section.appendChild(grid);
    packGrid.appendChild(section);
  }

  const homeContent = el('main', { className: 'home-content' }, infinityBanner, packGrid);
  const shell = el('div', { className: 'page-shell' }, toolbar, homeContent);
  root.replaceChildren(shell);
  // Land the player where they left the level list.
  window.scrollTo(0, getHomeScroll());

  const rememberScroll = () => saveHomeScroll(window.scrollY);
  window.addEventListener('pagehide', rememberScroll);

  return () => {
    rememberScroll();
    window.removeEventListener('pagehide', rememberScroll);
    unsubSound();
    unsubTheme();
  };
}
