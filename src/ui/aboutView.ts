import { navigate } from '../router';
import { UI_ICONS, createThemeToggleButton, el, svgIcon } from './dom';

function externalLink(href: string, text: string): HTMLAnchorElement {
  return el('a', { href, target: '_blank', rel: 'noopener noreferrer' }, text);
}

export function mountAboutView(root: HTMLElement): () => void {
  const base = import.meta.env.BASE_URL;
  const { button: themeBtn, cleanup: unsubTheme } = createThemeToggleButton();

  const toolbar = el(
    'header',
    { className: 'topbar' },
    el(
      'div',
      { className: 'topbar-inner' },
      el(
        'div',
        { className: 'topbar-left' },
        el(
          'button',
          {
            type: 'button',
            className: 'icon-btn',
            title: 'Back to Level Select',
            'aria-label': 'Back',
            onClick: () => navigate({ view: 'home' }),
          },
          svgIcon(UI_ICONS.back),
        ),
        el('h1', { className: 'topbar-title' }, 'About Looping Dice'),
      ),
      el('div', { className: 'topbar-actions' }, themeBtn),
    ),
  );

  const img = (file: string, alt: string) =>
    el('img', {
      src: `${base}images/${file}`,
      alt,
      loading: 'lazy',
      className: 'about-img',
    });

  const article = el(
    'main',
    { className: 'about-content' },
    el(
      'section',
      { className: 'about-card' },
      el(
        'p',
        null,
        'Looping Dice is a game by ',
        externalLink('https://joshmermelstein.com', 'Josh Mermelstein'),
        '.',
      ),
      el(
        'p',
        null,
        'The web source code is available on ',
        externalLink('https://github.com/JoshMermel/looping-dice', 'GitHub'),
        ' (ported from the original ',
        externalLink('https://github.com/JoshMermel/LoopingDice', 'Android app'),
        ') and is licensed under the GPL v3.0 license.',
      ),
    ),
    el(
      'section',
      { className: 'about-card' },
      el(
        'p',
        null,
        'It is inspired by the ',
        externalLink(
          'https://www.chiark.greenend.org.uk/~sgtatham/puzzles/doc/sixteen.html',
          'Sixteen Puzzle',
        ),
        " from Simon Tatham's Portable Puzzle Collection.",
      ),
      img('sixteen.png', 'Screenshot of 16 puzzle'),
    ),
    el(
      'section',
      { className: 'about-card' },
      el(
        'p',
        null,
        'Gear mode was inspired by geared puzzles such as ',
        externalLink(
          'https://twistypuzzles.com/cgi-bin/puzzle.cgi?pkey=1501',
          'The Gear Cube',
        ),
        ' by Oskar van Deventer.',
      ),
      img('gear.png', 'Photo of gear cube'),
    ),
    el(
      'section',
      { className: 'about-card' },
      el(
        'p',
        null,
        'Static cells and bandaging were inspired by ',
        externalLink(
          'https://joshmermelstein.com/bandaged-cube-explorer-post/',
          'different schemes of bandaging other twisty puzzles',
        ),
        '.',
      ),
      el(
        'div',
        { className: 'about-img-pair' },
        img('bandaged.png', 'Photo of bandaged 3x3x3 cube known as Big Block'),
        img('ai_cube.png', 'Photo of bandaged 4x4x4 cube known as AI cube'),
      ),
    ),
    el(
      'section',
      { className: 'about-card' },
      el(
        'p',
        null,
        'Dynamic blocking was inspired by ',
        externalLink(
          'https://twistypuzzles.com/cgi-bin/puzzle.cgi?pkey=1691',
          'The Constrained Cube',
        ),
        ' by TomZ and ',
        externalLink(
          'https://www.twistypuzzles.com/cgi-bin/puzzle.cgi?pkey=7227',
          'The Joint Cube',
        ),
        ' by Grigr and Fenz.',
      ),
      el(
        'div',
        { className: 'about-img-pair' },
        img('constrained.png', 'Photo of constrained cube'),
        img('joint.png', 'Photo of joint cube after one move'),
      ),
    ),
    el(
      'section',
      { className: 'about-card' },
      el(
        'p',
        null,
        'Carousel mode was inspired by the Android app ',
        externalLink(
          'https://play.google.com/store/apps/details?id=com.katas.squareminx&hl=en_US&gl=US',
          'Squareminx',
        ),
        ' by Katas Studios.',
      ),
      img('squareminx.webp', 'Screenshot of the squareminx game showing a move in progress'),
    ),
    el(
      'section',
      { className: 'about-card' },
      el(
        'p',
        null,
        'Enabler mode was inspired by ',
        externalLink(
          'https://twistypuzzles.com/cgi-bin/puzzle.cgi?pkey=3678',
          'The Enabler Cube',
        ),
        ' by Oskar van Deventer.',
      ),
      img('enabler.png', 'Photo of enabler cube'),
    ),
  );

  const shell = el('div', { className: 'page-shell' }, toolbar, article);
  root.replaceChildren(shell);

  return () => {
    unsubTheme();
  };
}
