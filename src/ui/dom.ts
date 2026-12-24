import { ThemeMode } from '../data/strings';
import { isSoundEnabled, onSoundChange, toggleSound } from '../sound';
import { cycleTheme, getResolvedTheme, onThemeChange } from '../theme';

type Child = Node | string | number | null | undefined | false;

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs?: Record<string, string | boolean | ((e: Event) => void) | undefined> | null,
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (attrs) {
    for (const [key, value] of Object.entries(attrs)) {
      if (value === undefined || value === false) continue;
      if (key.startsWith('on') && typeof value === 'function') {
        node.addEventListener(key.slice(2).toLowerCase(), value as EventListener);
      } else if (key === 'className' && typeof value === 'string') {
        node.className = value;
      } else if (key === 'htmlFor' && typeof value === 'string') {
        node.setAttribute('for', value);
      } else if (typeof value === 'boolean') {
        if (value) node.setAttribute(key, '');
      } else if (typeof value === 'string') {
        node.setAttribute(key, value);
      }
    }
  }
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    if (typeof child === 'string' || typeof child === 'number') {
      node.appendChild(document.createTextNode(String(child)));
    } else {
      node.appendChild(child);
    }
  }
  return node;
}

export function svgIcon(pathData: string, size = 22): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', 'currentColor');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', pathData);
  svg.appendChild(path);
  return svg;
}

export const UI_ICONS = {
  back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
  undo: 'M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z',
  redo: 'M18.4 10.6C16.55 8.99 14.15 8 11.5 8c-4.65 0-8.58 3.03-9.96 7.22L3.9 16c1.05-3.19 4.05-5.5 7.6-5.5 1.95 0 3.73.72 5.12 1.88L13 16h9V7l-3.6 3.6z',
  reset: 'M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z',
  help: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z',
  info: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z',
  copy: 'M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z',
  sun: 'M6.76 4.84l-1.8-1.79-1.41 1.41 1.79 1.79 1.42-1.41zM4 10.5H1v2h3v-2zm9-9.95h-2V3.5h2V.55zm7.45 3.91l-1.41-1.41-1.79 1.79 1.41 1.41 1.79-1.79zm-3.21 13.7l1.79 1.8 1.41-1.41-1.8-1.79-1.4 1.4zM20 10.5v2h3v-2h-3zm-8-5c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm-1 16.95h2V19.5h-2v2.95zm-7.45-3.91l1.41 1.41 1.79-1.8-1.41-1.41-1.79 1.8z',
  moon: 'M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z',
  chevron: 'M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z',
  history: 'M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z',
  share: 'M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z',
  soundOn: 'M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z',
  soundOff: 'M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z',
  sidebar: 'M3 5v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2zm6 14H5V5h4v14zm10 0h-8V5h8v14z',
  backup: 'M16 17.01V10h-2v7.01h-3L15 21l4-3.99h-3zM9 3L5 6.99h3V14h2V6.99h3L9 3z',
} as const;

export function createBackButton(
  onClick: () => void,
  title = 'Back',
): HTMLButtonElement {
  return el(
    'button',
    {
      type: 'button',
      className: 'icon-btn',
      title,
      'aria-label': 'Back',
      onClick,
    },
    svgIcon(UI_ICONS.back),
  );
}

export function createSoundToggleButton(): {
  button: HTMLButtonElement;
  cleanup: () => void;
} {
  const update = (btn: HTMLButtonElement, on: boolean) => {
    btn.replaceChildren(svgIcon(on ? UI_ICONS.soundOn : UI_ICONS.soundOff));
    const label = on ? 'Mute sound effects' : 'Enable sound effects';
    btn.title = label;
    btn.setAttribute('aria-label', label);
    btn.setAttribute('aria-pressed', String(on));
  };

  const button = el('button', {
    type: 'button',
    className: 'icon-btn',
    onClick: () => toggleSound(),
  });
  update(button, isSoundEnabled());

  const cleanup = onSoundChange((on) => update(button, on));
  return { button, cleanup };
}

export function createThemeToggleButton(
  onChanged?: (resolved: ThemeMode) => void,
): { button: HTMLButtonElement; cleanup: () => void } {
  const button = el(
    'button',
    {
      type: 'button',
      className: 'icon-btn',
      title: 'Toggle light/dark theme',
      'aria-label': 'Toggle light/dark theme',
      onClick: () => cycleTheme(),
    },
    svgIcon(getResolvedTheme() === 'dark' ? UI_ICONS.sun : UI_ICONS.moon),
  );

  const cleanup = onThemeChange((resolved) => {
    button.replaceChildren(svgIcon(resolved === 'dark' ? UI_ICONS.sun : UI_ICONS.moon));
    onChanged?.(resolved);
  });

  return { button, cleanup };
}

let toastTimeout: number | undefined;

export function showToast(message: string): void {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = el('div', { id: 'toast-container', className: 'toast-container', role: 'status' });
    document.body.appendChild(container);
  }
  container.textContent = message;
  container.classList.add('is-visible');
  if (toastTimeout !== undefined) {
    window.clearTimeout(toastTimeout);
  }
  toastTimeout = window.setTimeout(() => {
    container?.classList.remove('is-visible');
  }, 2400);
}

export interface ModalAction {
  label: string;
  variant?: 'primary' | 'secondary' | 'danger';
  onClick: () => void;
}

interface ModalOptions {
  title: string;
  body: Child[];
  actions: ModalAction[];
  onClose?: () => void;
}

let activeModalCleanup: (() => void) | null = null;

export function closeActiveModal(): void {
  activeModalCleanup?.();
}

export function isModalOpen(): boolean {
  return activeModalCleanup !== null;
}

let modalIdCounter = 0;

export function showModal(options: ModalOptions): () => void {
  closeActiveModal();

  const previouslyFocused =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;

  const titleId = `modal-title-${++modalIdCounter}`;
  const overlay = el('div', {
    className: 'modal-overlay',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': titleId,
  });

  const close = () => {
    overlay.remove();
    document.removeEventListener('keydown', onKeyDown);
    if (activeModalCleanup === close) {
      activeModalCleanup = null;
    }
    if (previouslyFocused && previouslyFocused.isConnected) {
      previouslyFocused.focus();
    }
    options.onClose?.();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.key === 'Tab') {
      const focusables = [...card.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )];
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && (document.activeElement === first || !card.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      close();
    }
  });

  const actionButtons = options.actions.map((action) =>
    el(
      'button',
      {
        type: 'button',
        className: `btn btn-${action.variant ?? 'secondary'}`,
        onClick: () => {
          action.onClick();
        },
      },
      action.label,
    ),
  );

  const card = el(
    'div',
    { className: 'modal-card' },
    el('h2', { id: titleId, className: 'modal-title' }, options.title),
    el('div', { className: 'modal-body' }, ...options.body),
    el('div', { className: 'modal-actions' }, ...actionButtons),
  );

  overlay.appendChild(card);
  document.body.appendChild(overlay);
  document.addEventListener('keydown', onKeyDown);
  activeModalCleanup = close;

  // Focus first primary button or first button for keyboard accessibility
  const firstBtn = card.querySelector<HTMLButtonElement>('.btn-primary') ?? card.querySelector<HTMLButtonElement>('button');
  firstBtn?.focus();

  return close;
}
