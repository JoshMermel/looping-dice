import { ThemeMode } from '../data/strings';
import { GameBoard } from './board';
import { MoveFactory } from './moveFactory';
import { MoveQueue } from './moveQueue';
import {
  BlockReason,
  LegalMove,
  Move,
  MoveSoundType,
  WideMove,
  isIllegalMove,
  isLegalMove,
  stringToMove,
} from './moves';
import { Axis, Direction, sameElements } from './types';

export const ECCENTRICITY_THRESHOLD = 0.06;
const PREVIEW_PROGRESS = 0.16;

export interface GameplayParams {
  id: string;
  displayId: string;
  packTitle?: string;
  packSlug?: string;
  numRows: number;
  numCols: number;
  moveFactory: MoveFactory;
  initial: string[];
  goal: string[];
  tutorialText: string;
  fourStar?: number;
  threeStar?: number;
  twoStar?: number;
  next?: string | null;
}

export interface SavedLevelState {
  initial: string[];
  board: string[];
  goal: string[];
  undoStack: string[];
  redoStack: string[];
  numMoves: number;
  rules?: string;
}

export function levelContentFingerprint(
  params: Pick<GameplayParams, 'numRows' | 'numCols' | 'moveFactory' | 'initial' | 'goal'>,
): string {
  return `${params.numRows}x${params.numCols}|${params.moveFactory.ruleSignature()}|${params.initial.join(',')}|${params.goal.join(',')}`;
}

function sameStringArray(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

type MoveEvent =
  | { kind: 'move'; moveType: MoveSoundType; depth: number; moveIndex: number }
  | { kind: 'undo' | 'redo'; moveIndex: number }
  | { kind: 'blocked'; reason: BlockReason }
  | { kind: 'reset' };

interface SessionCallbacks {
  onStateChange?: () => void;
  onMove?: (event: MoveEvent) => void;
  onWin?: (numMoves: number) => void;
}

interface PreviewCache {
  key: string;
  board: GameBoard;
  move: Move;
  unvalidated: LegalMove | null;
}

interface ResetSnapshot {
  board: GameBoard;
  undoStack: LegalMove[];
  redoStack: LegalMove[];
  numMoves: number;
  complete: boolean;
}

export class GameSession {
  readonly params: GameplayParams;
  board: GameBoard;
  private future: GameBoard;
  readonly goal: GameBoard;
  private previewCache: PreviewCache | null = null;
  readonly moveQueue = new MoveQueue();
  private undoStack: LegalMove[] = [];
  private redoStack: LegalMove[] = [];
  private resetSnapshot: ResetSnapshot | null = null;
  numMoves = 0;
  complete = false;
  private readonly callbacks: SessionCallbacks;

  constructor(params: GameplayParams, callbacks: SessionCallbacks = {}) {
    this.params = params;
    this.callbacks = callbacks;
    this.board = GameBoard.fromStrings(params.numRows, params.numCols, params.initial);
    this.future = GameBoard.fromStrings(params.numRows, params.numCols, params.initial);
    this.goal = GameBoard.fromStrings(params.numRows, params.numCols, params.goal);
  }

  loadFromSave(save: SavedLevelState): boolean {
    const expectedLen = this.params.numRows * this.params.numCols;
    if (
      save.board.length !== expectedLen ||
      save.initial.length !== expectedLen ||
      save.goal.length !== expectedLen ||
      !sameStringArray(save.initial, this.params.initial) ||
      !sameStringArray(save.goal, this.params.goal) ||
      !sameElements(save.board, this.params.goal) ||
      !Number.isInteger(save.numMoves) ||
      save.numMoves < 0
    ) {
      return false;
    }

    if (
      save.rules !== undefined &&
      save.rules !== this.params.moveFactory.ruleSignature()
    ) {
      return false;
    }

    // Do not restore an already-solved board (matches Android behavior so win dialog doesn't re-pop).
    const candidateBoard = GameBoard.fromStrings(
      this.params.numRows,
      this.params.numCols,
      save.board,
    );
    if (candidateBoard.equals(this.goal)) {
      return false;
    }

    const parsedUndo: LegalMove[] = [];
    for (const s of save.undoStack) {
      const m = stringToMove(s, this.params.numRows, this.params.numCols);
      if (!m) return false;
      parsedUndo.push(m);
    }
    const parsedRedo: LegalMove[] = [];
    for (const s of save.redoStack) {
      const m = stringToMove(s, this.params.numRows, this.params.numCols);
      if (!m) return false;
      parsedRedo.push(m);
    }

    this.previewCache = null;
    this.resetSnapshot = null;
    this.board = candidateBoard;
    this.future = candidateBoard.copy();
    this.undoStack = parsedUndo;
    this.redoStack = parsedRedo;
    this.numMoves = save.numMoves;
    this.complete = false;
    return true;
  }

  reset(): void {
    const hadProgress = this.canReset();
    if (hadProgress) {
      this.resetSnapshot = {
        board: this.future.copy(),
        undoStack: [...this.undoStack],
        redoStack: [...this.redoStack],
        numMoves: this.numMoves,
        complete: this.complete,
      };
    }
    this.complete = false;
    this.moveQueue.reset();
    this.previewCache = null;
    this.undoStack = [];
    this.redoStack = [];
    this.board = GameBoard.fromStrings(
      this.params.numRows,
      this.params.numCols,
      this.params.initial,
    );
    this.future = this.board.copy();
    this.numMoves = 0;
    if (hadProgress) {
      this.callbacks.onMove?.({ kind: 'reset' });
    }
    this.callbacks.onStateChange?.();
  }

  update(now: number): boolean {
    const animating = this.moveQueue.runMoves(now, this.board);
    if (!this.complete && this.isSolved() && this.moveQueue.isEmpty()) {
      this.complete = true;
      this.callbacks.onWin?.(this.numMoves);
    }
    return animating;
  }

  getDisplayBoard(): GameBoard {
    if (this.moveQueue.isEmpty() && this.previewCache !== null) {
      return this.previewCache.board;
    }
    return this.board;
  }

  isSolved(): boolean {
    return this.future.equals(this.goal);
  }

  canUndo(): boolean {
    return this.undoStack.length > 0 || this.resetSnapshot !== null;
  }

  canUndoReset(): boolean {
    return this.undoStack.length === 0 && this.resetSnapshot !== null;
  }

  canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  canReset(): boolean {
    return this.numMoves > 0 || this.redoStack.length > 0;
  }

  enqueueMove(axis: Axis, direction: Direction, offset: number, now: number): void {
    const move = this.params.moveFactory.makeMove(axis, direction, offset, this.future);
    this.moveQueue.addMove(move, now);
    this.previewCache = null;

    if (isLegalMove(move)) {
      this.resetSnapshot = null;
      move.animateProgress(1.0, this.future);
      move.finalize(this.future);
      this.undoStack.push(move);
      this.redoStack = [];
      this.numMoves += 1;
      if (!this.isSolved()) {
        this.complete = false;
      }
      this.callbacks.onMove?.({
        kind: 'move',
        moveType: move.soundType,
        depth: move instanceof WideMove ? move.depth : 1,
        moveIndex: this.numMoves - 1,
      });
      this.callbacks.onStateChange?.();
    } else if (isIllegalMove(move)) {
      this.callbacks.onMove?.({ kind: 'blocked', reason: move.reason });
    }
  }

  undoMove(now: number): void {
    if (this.undoStack.length === 0 && this.resetSnapshot !== null) {
      const snap = this.resetSnapshot;
      this.resetSnapshot = null;
      this.moveQueue.reset();
      this.resetPreview();
      this.board = snap.board.copy();
      this.future = snap.board.copy();
      this.undoStack = [...snap.undoStack];
      this.redoStack = [...snap.redoStack];
      this.numMoves = snap.numMoves;
      this.complete = snap.complete;
      this.callbacks.onMove?.({ kind: 'undo', moveIndex: this.numMoves });
      this.callbacks.onStateChange?.();
      return;
    }

    const top = this.undoStack.pop();
    if (!top) return;

    this.resetSnapshot = null;
    const inv = top.inverse();
    this.resetPreview();
    inv.animateProgress(1.0, this.future);
    inv.finalize(this.future);
    this.moveQueue.addMove(inv, now);
    this.redoStack.push(top);
    this.numMoves = Math.max(0, this.numMoves - 1);
    if (!this.isSolved()) {
      this.complete = false;
    }
    this.callbacks.onMove?.({ kind: 'undo', moveIndex: this.numMoves });
    this.callbacks.onStateChange?.();
  }

  redoMove(now: number): void {
    const redone = this.redoStack.pop();
    if (!redone) return;

    this.resetSnapshot = null;
    this.resetPreview();
    redone.animateProgress(1.0, this.future);
    redone.finalize(this.future);
    this.moveQueue.addMove(redone, now);
    this.undoStack.push(redone);
    this.numMoves += 1;
    if (!this.isSolved()) {
      this.complete = false;
    }
    this.callbacks.onMove?.({ kind: 'redo', moveIndex: this.numMoves - 1 });
    this.callbacks.onStateChange?.();
  }

  setPreview(axis: Axis, direction: Direction, offset: number): void {
    const key = `${axis}:${direction}:${offset}`;
    if (!this.previewCache || this.previewCache.key !== key) {
      const board = this.future.copy();
      const move = this.params.moveFactory.makeMove(axis, direction, offset, board);
      const unvalidated = isIllegalMove(move)
        ? this.params.moveFactory.makeMoveUnvalidated(axis, direction, offset, board)
        : null;
      this.previewCache = { key, board, move, unvalidated };
    }

    // Match Android's crisp, subtle nudge preview so partial drags don't over-slide.
    this.previewCache.move.animateProgress(PREVIEW_PROGRESS, this.previewCache.board);
    this.previewCache.unvalidated?.animateProgress(PREVIEW_PROGRESS, this.previewCache.board);
  }

  resetPreview(): void {
    this.previewCache = null;
  }

  helpText(theme: ThemeMode = 'light'): string {
    return this.params.moveFactory.helpText(theme);
  }

  toUserString(): string {
    return this.undoStack.map((m) => m.toUserString()).join(' ');
  }

  serialize(): SavedLevelState {
    return {
      initial: [...this.params.initial],
      board: this.future.toArray(),
      goal: this.goal.toArray(),
      undoStack: this.undoStack.map((m) => m.toString()),
      redoStack: this.redoStack.map((m) => m.toString()),
      numMoves: this.numMoves,
      rules: this.params.moveFactory.ruleSignature(),
    };
  }
}
