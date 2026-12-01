import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { levelContentFingerprint } from '../../engine/gameSession';
import { makeMoveFactory } from '../../engine/moveFactory';
import {
  getHighscore,
  loadSavedLevel,
  reconcileLevelFingerprint,
  saveLevel,
  setHighscore,
} from '../../storage';
import { closeActiveModal, isModalOpen } from '../dom';
import { createGameplayDialogs } from './dialogs';
import { createGameplayHud } from './hud';

type Listener = (e: FakeEvent) => void;

class FakeEvent {
  type: string;
  target: unknown = null;
  key = '';
  defaultPrevented = false;
  constructor(type: string, init?: { key?: string; target?: unknown }) {
    this.type = type;
    if (init?.key) this.key = init.key;
    if (init?.target !== undefined) this.target = init.target;
  }
  preventDefault() {
    this.defaultPrevented = true;
  }
}

class FakeClassList {
  private set = new Set<string>();
  constructor(private onChange: (value: string) => void) {}
  setFromString(v: string) {
    this.set = new Set(v.split(/\s+/).filter(Boolean));
  }
  add(...names: string[]) {
    for (const n of names) this.set.add(n);
    this.onChange([...this.set].join(' '));
  }
  remove(...names: string[]) {
    for (const n of names) this.set.delete(n);
    this.onChange([...this.set].join(' '));
  }
  toggle(name: string, force?: boolean) {
    const next = force !== undefined ? force : !this.set.has(name);
    if (next) this.set.add(name);
    else this.set.delete(name);
    this.onChange([...this.set].join(' '));
    return next;
  }
  contains(name: string) {
    return this.set.has(name);
  }
}

class FakeNode {
  parentNode: FakeElement | null = null;
  childNodes: FakeNode[] = [];
  isConnected = false;
  private _text = '';

  get textContent(): string {
    if (this.childNodes.length === 0) return this._text;
    return this.childNodes.map((c) => c.textContent).join('');
  }
  set textContent(v: string) {
    this.childNodes = [];
    this._text = v;
  }

  remove() {
    if (!this.parentNode) return;
    const idx = this.parentNode.childNodes.indexOf(this);
    if (idx >= 0) this.parentNode.childNodes.splice(idx, 1);
    this.parentNode = null;
    this.setConnected(false);
  }

  setConnected(val: boolean) {
    this.isConnected = val;
    for (const c of this.childNodes) c.setConnected(val);
  }
}

class FakeElement extends FakeNode {
  tagName: string;
  attrs = new Map<string, string>();
  listeners = new Map<string, Listener[]>();
  hidden = false;
  disabled = false;
  title = '';
  private _className = '';
  classList: FakeClassList;

  constructor(tagName: string) {
    super();
    this.tagName = tagName.toUpperCase();
    this.classList = new FakeClassList((v) => {
      this._className = v;
    });
  }

  get className(): string {
    return this._className;
  }
  set className(v: string) {
    this._className = v;
    this.classList.setFromString(v);
  }

  setAttribute(k: string, v: string) {
    this.attrs.set(k, v);
    if (k === 'class') this.className = v;
  }
  getAttribute(k: string): string | null {
    return this.attrs.get(k) ?? null;
  }

  appendChild<T extends FakeNode>(child: T): T {
    if (child.parentNode) child.remove();
    child.parentNode = this;
    this.childNodes.push(child);
    child.setConnected(this.isConnected);
    return child;
  }

  append(...nodes: FakeNode[]) {
    for (const n of nodes) this.appendChild(n);
  }

  replaceChildren(...nodes: FakeNode[]) {
    for (const c of [...this.childNodes]) c.remove();
    this.append(...nodes);
  }

  addEventListener(type: string, fn: Listener) {
    const arr = this.listeners.get(type) ?? [];
    arr.push(fn);
    this.listeners.set(type, arr);
  }

  removeEventListener(type: string, fn: Listener) {
    const arr = this.listeners.get(type);
    if (!arr) return;
    const idx = arr.indexOf(fn);
    if (idx >= 0) arr.splice(idx, 1);
  }

  dispatchEvent(ev: FakeEvent) {
    if (ev.target === null) ev.target = this;
    for (const fn of [...(this.listeners.get(ev.type) ?? [])]) {
      fn(ev);
    }
  }

  click() {
    if (this.disabled) return;
    this.dispatchEvent(new FakeEvent('click', { target: this }));
  }

  focus() {
    (globalThis.document as unknown as { activeElement: FakeElement }).activeElement = this;
  }

  findAll(predicate: (el: FakeElement) => boolean): FakeElement[] {
    const out: FakeElement[] = [];
    const walk = (n: FakeNode) => {
      if (n instanceof FakeElement) {
        if (predicate(n)) out.push(n);
        for (const c of n.childNodes) walk(c);
      }
    };
    walk(this);
    return out;
  }

  querySelector(selector: string): FakeElement | null {
    const isClass = selector.startsWith('.');
    const name = isClass ? selector.slice(1) : selector.toUpperCase();
    const matches = this.findAll((el) =>
      isClass ? el.classList.contains(name) : el.tagName === name,
    );
    return matches[0] ?? null;
  }
}

class FakeStorage {
  private map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  getItem(k: string) {
    return this.map.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.map.set(k, v);
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
  key(i: number) {
    return [...this.map.keys()][i] ?? null;
  }
  clear() {
    this.map.clear();
  }
}

function installFakeDom() {
  const body = new FakeElement('body');
  body.setConnected(true);
  const docElement = new FakeElement('html');
  docElement.setConnected(true);
  const docListeners = new Map<string, Listener[]>();
  const storage = new FakeStorage();

  const fakeDoc = {
    body,
    documentElement: docElement,
    activeElement: null as FakeElement | null,
    createElement: (tag: string) => new FakeElement(tag),
    createElementNS: (_ns: string, tag: string) => new FakeElement(tag),
    createTextNode: (text: string) => {
      const n = new FakeNode();
      n.textContent = text;
      return n;
    },
    getElementById: (id: string) => body.findAll((el) => el.getAttribute('id') === id)[0] ?? null,
    addEventListener: (type: string, fn: Listener) => {
      const arr = docListeners.get(type) ?? [];
      arr.push(fn);
      docListeners.set(type, arr);
    },
    removeEventListener: (type: string, fn: Listener) => {
      const arr = docListeners.get(type);
      if (!arr) return;
      const idx = arr.indexOf(fn);
      if (idx >= 0) arr.splice(idx, 1);
    },
    dispatchEvent: (ev: FakeEvent) => {
      for (const fn of [...(docListeners.get(ev.type) ?? [])]) fn(ev);
    },
  };

  const fakeWin = {
    localStorage: storage,
    sessionStorage: new FakeStorage(),
    location: { hash: '#/level/T1', href: 'https://example.com/#/level/T1' },
    history: {
      state: null,
      replaceState: (_s: unknown, _t: string, url: string) => {
        fakeWin.location.hash = url;
      },
      back: () => {},
    },
    matchMedia: () => ({ matches: false, addEventListener: () => {} }),
    dispatchEvent: () => true,
    setTimeout,
    clearTimeout,
    requestAnimationFrame: (cb: (t: number) => void) => {
      cb(0);
      return 1;
    },
    cancelAnimationFrame: () => {},
    innerWidth: 1280,
    innerHeight: 800,
  };

  Object.defineProperty(globalThis, 'document', { value: fakeDoc, configurable: true });
  Object.defineProperty(globalThis, 'window', { value: fakeWin, configurable: true });
  Object.defineProperty(globalThis, 'HTMLElement', { value: FakeElement, configurable: true });
  Object.defineProperty(globalThis, 'HashChangeEvent', {
    value: class HashChangeEvent extends FakeEvent {
      constructor(type: string) {
        super(type);
      }
    },
    configurable: true,
  });

  return { body, fakeDoc, fakeWin, storage };
}

describe('Gameplay UI: win flow, solved bar, desktop rules, and save invalidation', () => {
  let env: ReturnType<typeof installFakeDom>;

  beforeEach(() => {
    env = installFakeDom();
  });

  afterEach(() => {
    closeActiveModal();
  });

  it('opens win modal, keeps solved bar after Escape, and reopens without clobbering PB text', () => {
    let scoreRecordedCount = 0;
    const params = {
      id: 'test_ui_level',
      displayId: 'T1',
      numRows: 2,
      numCols: 2,
      moveFactory: makeMoveFactory('BASIC|BASIC|NONE'),
      initial: ['1', '0', '2', '3'],
      goal: ['0', '1', '2', '3'],
      tutorialText: 'vertical_swipe_helptext',
      fourStar: 1,
      threeStar: 2,
      twoStar: 3,
      next: 'T2',
    };

    const dialogs = createGameplayDialogs({
      params,
      isInfinity: false,
      getTheme: () => 'light',
      getHelpText: (t) => params.moveFactory.helpText(t),
      onBack: () => {},
      onRetry: () => {},
      onCopyMoves: () => {},
      onCopyLink: () => {},
      onScoreRecorded: () => {
        scoreRecordedCount += 1;
      },
    });

    const hud = createGameplayHud({
      params,
      isInfinity: false,
      initialSidebarOpen: true,
      onToggleSidebar: () => true,
      onBack: () => {},
      onUndo: () => {},
      onRedo: () => {},
      onReset: () => {},
      onOpenHelp: () => dialogs.openHelp(),
      onCopyMoves: () => {},
      onCopyLink: () => {},
      onReopenResults: () => dialogs.reopenLastWin(),
      onThemeChanged: () => {},
    });

    env.body.append(
      hud.toolbar as unknown as FakeNode,
      hud.rightHudPanel as unknown as FakeNode,
      hud.solvedBar as unknown as FakeNode,
    );

    // Initially unsolved: solved bar is hidden
    hud.updateControls({
      numMoves: 0,
      canUndo: false,
      canRedo: false,
      canReset: false,
      complete: false,
    });
    expect(hud.solvedBar.hidden).toBe(true);

    // Win in 1 move
    dialogs.recordAndOpenWin(1);
    hud.updateControls({
      numMoves: 1,
      canUndo: true,
      canRedo: false,
      canReset: true,
      complete: true,
    });

    expect(scoreRecordedCount).toBe(1);
    expect(getHighscore('test_ui_level')).toBe(1);
    expect(isModalOpen()).toBe(true);
    expect(hud.solvedBar.hidden).toBe(false);

    const firstSummary = env.body.querySelector('.win-summary')?.textContent ?? '';
    expect(firstSummary).toContain('new personal best');

    // Dismissing win modal via Escape leaves solved bar visible
    env.fakeDoc.dispatchEvent(new FakeEvent('keydown', { key: 'Escape' }));
    expect(isModalOpen()).toBe(false);
    expect(hud.solvedBar.hidden).toBe(false);

    // Clicking "Results" in solved bar reopens modal with the exact same PB text (not "ties")
    const solvedBarFake = hud.solvedBar as unknown as FakeElement;
    const resultsBtn = solvedBarFake
      .findAll((el) => el.tagName === 'BUTTON')
      .find((b) => b.textContent === 'Results');
    expect(resultsBtn).toBeDefined();
    resultsBtn!.click();

    expect(isModalOpen()).toBe(true);
    expect(scoreRecordedCount).toBe(1);
    expect(env.body.querySelector('.win-summary')?.textContent).toBe(firstSummary);

    // Clicking "Next Level" navigates to displayId T2 (never internal filename)
    const nextBtn = solvedBarFake
      .findAll((el) => el.tagName === 'BUTTON')
      .find((b) => b.textContent === 'Next Level');
    expect(nextBtn).toBeDefined();
    nextBtn!.click();
    expect(env.fakeWin.location.hash).toBe('#/level/T2');

    // Resetting hides solved bar and clears cached win state
    dialogs.clearLastWin();
    hud.updateControls({
      numMoves: 0,
      canUndo: false,
      canRedo: false,
      canReset: false,
      complete: false,
    });
    expect(hud.solvedBar.hidden).toBe(true);
    expect(dialogs.hasLastWin()).toBe(false);

    hud.cleanup();
  });

  it('always displays level rules alongside tutorial text in the desktop HUD', () => {
    const withTutorialParams = {
      id: 'tut_level',
      displayId: 'I1',
      numRows: 2,
      numCols: 2,
      moveFactory: makeMoveFactory('BASIC|BASIC|NONE'),
      initial: ['1', '0', '2', '3'],
      goal: ['0', '1', '2', '3'],
      tutorialText: 'vertical_swipe_helptext',
    };

    const hud1 = createGameplayHud({
      params: withTutorialParams,
      isInfinity: false,
      initialSidebarOpen: true,
      onToggleSidebar: () => true,
      onBack: () => {},
      onUndo: () => {},
      onRedo: () => {},
      onReset: () => {},
      onOpenHelp: () => {},
      onCopyMoves: () => {},
      onCopyLink: () => {},
      onReopenResults: () => {},
      onThemeChanged: () => {},
    });

    const helpText = withTutorialParams.moveFactory.helpText('light');
    hud1.updateTutorialAndRules('light', helpText);

    const tutEl = hud1.rightHudPanel.querySelector<HTMLElement>('.tutorial-text')!;
    const rulesEl = hud1.rightHudPanel.querySelector<HTMLElement>('.tutorial-rules')!;
    expect(tutEl.textContent).toBe('Swipe vertically to match the Goal pattern');
    expect(rulesEl.hidden).toBe(false);
    expect(rulesEl.textContent).toBe(helpText);
    hud1.cleanup();

    // Without tutorial text, rules appear once in tutorial-text and desktop-only rulesEl stays hidden
    const hud2 = createGameplayHud({
      params: { ...withTutorialParams, tutorialText: '' },
      isInfinity: false,
      initialSidebarOpen: true,
      onToggleSidebar: () => true,
      onBack: () => {},
      onUndo: () => {},
      onRedo: () => {},
      onReset: () => {},
      onOpenHelp: () => {},
      onCopyMoves: () => {},
      onCopyLink: () => {},
      onReopenResults: () => {},
      onThemeChanged: () => {},
    });
    hud2.updateTutorialAndRules('light', helpText);
    expect(hud2.rightHudPanel.querySelector<HTMLElement>('.tutorial-text')!.textContent).toBe(helpText);
    expect(hud2.rightHudPanel.querySelector<HTMLElement>('.tutorial-rules')!.hidden).toBe(true);
    hud2.cleanup();
  });

  it('clears stale saves and highscores when a level content fingerprint changes', () => {
    const levelId = 'exp_draft_level';
    const fpV1 = levelContentFingerprint({
      numRows: 2,
      numCols: 2,
      moveFactory: makeMoveFactory('BASIC|BASIC|NONE'),
      initial: ['1', '0', '2', '3'],
      goal: ['0', '1', '2', '3'],
    });

    // First visit records fingerprint without wiping pre-existing scores
    setHighscore(levelId, 3);
    saveLevel(levelId, {
      initial: ['1', '0', '2', '3'],
      board: ['1', '0', '2', '3'],
      goal: ['0', '1', '2', '3'],
      undoStack: [],
      redoStack: [],
      numMoves: 0,
      rules: 'BASIC|BASIC|NONE',
    });
    expect(reconcileLevelFingerprint(levelId, fpV1)).toBe(false);
    expect(getHighscore(levelId)).toBe(3);
    expect(loadSavedLevel(levelId)).not.toBeNull();

    // Revising the level's rules invalidates both stale save and highscore
    const fpV2 = levelContentFingerprint({
      numRows: 2,
      numCols: 2,
      moveFactory: makeMoveFactory('GEAR|GEAR|NONE'),
      initial: ['1', '0', '2', '3'],
      goal: ['0', '1', '2', '3'],
    });
    expect(reconcileLevelFingerprint(levelId, fpV2)).toBe(true);
    expect(getHighscore(levelId)).toBeNull();
    expect(loadSavedLevel(levelId)).toBeNull();
  });
});
