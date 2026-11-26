import { ThemeMode } from '../data/strings';
import { GameBoard } from './board';
import { MoveFactory } from './moveFactory';
import { MoveQueue } from './moveQueue';
import {
  LegalMove,
  Move,
  isIllegalMove,
  isLegalMove,
  stringToMove,
} from './moves';
import { Axis, Direction, sameElements } from './types';

export const ECCENTRICITY_THRESHOLD = 0.06;
export const MIN_PREVIEW_PROGRESS = 0.18;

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
}

export interface SessionCallbacks {
  onStateChange?: () => void;
  onMove?: (kind: 'move' | 'undo' | 'redo' | 'blocked') => void;
  onWin?: (numMoves: number) => void;
}

interface PreviewCache {
  key: string;
  board: GameBoard;
  move: Move;
  unvalidated: LegalMove | null;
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
    if (
      save.board.length !== this.params.numRows * this.params.numCols ||
      !sameElements(save.board, this.params.goal)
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

    this.previewCache = null;
    this.board = candidateBoard;
    this.future = candidateBoard.copy();
    this.undoStack = save.undoStack
      .map((s) => stringToMove(s, this.params.numRows, this.params.numCols))
      .filter((m): m is LegalMove => m !== null);
    this.redoStack = save.redoStack
      .map((s) => stringToMove(s, this.params.numRows, this.params.numCols))
      .filter((m): m is LegalMove => m !== null);
    this.numMoves = save.numMoves;
    this.complete = false;
    return true;
  }

  reset(): void {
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
    return this.undoStack.length > 0;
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
      const wasSolved = this.isSolved();
      move.animateProgress(1.0, this.future);
      move.finalize(this.future);
      this.undoStack.push(move);
      this.redoStack = [];
      this.numMoves += 1;
      if (wasSolved) {
        this.complete = false;
      }
      this.callbacks.onMove?.('move');
      this.callbacks.onStateChange?.();
    } else {
      this.callbacks.onMove?.('blocked');
    }
  }

  undoMove(now: number): void {
    const top = this.undoStack.pop();
    if (!top) return;

    const wasSolved = this.isSolved();
    const inv = top.inverse();
    this.resetPreview();
    inv.animateProgress(1.0, this.future);
    inv.finalize(this.future);
    this.moveQueue.addMove(inv, now);
    this.redoStack.push(top);
    this.numMoves = Math.max(0, this.numMoves - 1);
    if (wasSolved) {
      this.complete = false;
    }
    this.callbacks.onMove?.('undo');
    this.callbacks.onStateChange?.();
  }

  redoMove(now: number): void {
    const redone = this.redoStack.pop();
    if (!redone) return;

    const wasSolved = this.isSolved();
    this.resetPreview();
    redone.animateProgress(1.0, this.future);
    redone.finalize(this.future);
    this.moveQueue.addMove(redone, now);
    this.undoStack.push(redone);
    this.numMoves += 1;
    if (wasSolved) {
      this.complete = false;
    }
    this.callbacks.onMove?.('redo');
    this.callbacks.onStateChange?.();
  }

  setPreview(
    axis: Axis,
    direction: Direction,
    offset: number,
    progress = MIN_PREVIEW_PROGRESS,
  ): void {
    const key = `${axis}:${direction}:${offset}`;
    if (!this.previewCache || this.previewCache.key !== key) {
      const board = this.future.copy();
      const move = this.params.moveFactory.makeMove(axis, direction, offset, board);
      const unvalidated = isIllegalMove(move)
        ? this.params.moveFactory.makeMoveUnvalidated(axis, direction, offset, board)
        : null;
      this.previewCache = { key, board, move, unvalidated };
    }

    // Clamp progress so preview shows a clear slice without looking committed.
    const clampedProgress = Math.max(MIN_PREVIEW_PROGRESS, Math.min(0.65, progress));
    this.previewCache.move.animateProgress(clampedProgress, this.previewCache.board);
    this.previewCache.unvalidated?.animateProgress(clampedProgress, this.previewCache.board);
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
    };
  }
}
