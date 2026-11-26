import { GameBoard } from './board';
import { Move, prefersReducedMotion } from './moves';

interface MoveAndTime {
  move: Move;
  startTime: number;
  endTime: number;
}

export const DEFAULT_MOVE_DURATION_MS = 200;
export const REDUCED_MOTION_DURATION_MS = 60;

export class MoveQueue {
  private moves: MoveAndTime[] = [];
  private lastMoveTime = 0;
  private readonly moveDurationMs: number;

  constructor(moveDurationMs = DEFAULT_MOVE_DURATION_MS) {
    this.moveDurationMs = moveDurationMs;
  }

  runMoves(currentTime: number, board: GameBoard): boolean {
    const hadMoves = this.moves.length > 0;
    for (const item of this.moves) {
      item.move.run(board, item.startTime, item.endTime, currentTime);
    }
    this.moves = this.moves.filter((item) => item.endTime > currentTime);
    return hadMoves;
  }

  addMove(move: Move, now: number): void {
    const duration = prefersReducedMotion()
      ? Math.min(this.moveDurationMs, REDUCED_MOTION_DURATION_MS)
      : this.moveDurationMs;
    const startTime = this.moves.length === 0 ? now : Math.max(now, this.lastMoveTime);
    const endTime = startTime + duration;
    this.moves.push({ move, startTime, endTime });
    this.lastMoveTime = endTime;
  }

  isEmpty(): boolean {
    return this.moves.length === 0;
  }

  reset(): void {
    this.moves = [];
    this.lastMoveTime = 0;
  }
}
