import { GameBoard } from './board';
import { GameCell } from './cell';
import { Axis, Coord, Direction, Transition, isNumeric, opposite } from './types';

export function easeOutBack(x: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function easeInOutCubic(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

let reducedMotionQuery: MediaQueryList | null = null;
let cachedReducedMotion = false;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  if (!reducedMotionQuery) {
    reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    cachedReducedMotion = reducedMotionQuery.matches;
    reducedMotionQuery.addEventListener?.('change', (event) => {
      cachedReducedMotion = event.matches;
    });
  }
  return cachedReducedMotion;
}

export interface Move {
  readonly kind: 'legal' | 'illegal';
  run(board: GameBoard, startTime: number, endTime: number, currentTime: number): void;
  animateProgress(progress: number, board: GameBoard): void;
  finalize(board: GameBoard): void;
  toString(): string;
}

export abstract class BaseMove implements Move {
  abstract readonly kind: 'legal' | 'illegal';

  protected ease(t: number): number {
    return easeOutBack(t);
  }

  run(board: GameBoard, startTime: number, endTime: number, currentTime: number): void {
    if (currentTime < startTime) {
      return;
    }
    let progress: number;
    if (currentTime < endTime) {
      const t = (currentTime - startTime) / (endTime - startTime);
      progress = prefersReducedMotion() ? t : this.ease(t);
    } else {
      progress = 1.0;
    }

    this.animateProgress(progress, board);

    if (currentTime >= endTime) {
      this.finalize(board);
    }
  }

  abstract animateProgress(progress: number, board: GameBoard): void;
  abstract finalize(board: GameBoard): void;
  abstract toString(): string;
}

export type BlockReason =
  | 'heavy'
  | 'static'
  | 'dynamic'
  | 'arrows'
  | 'enabler'
  | 'pillar'
  | 'unknown';
export type MoveSoundType =
  | 'basic'
  | 'wide'
  | 'gear'
  | 'carousel'
  | 'lightning'
  | 'mirror'
  | 'pillar';

export class IllegalMove extends BaseMove {
  readonly kind = 'illegal' as const;
  readonly lockCoords: Coord[];
  readonly keyCoords: Coord[];
  readonly reason: BlockReason;

  constructor(
    lockCoords: Coord[] = [],
    keyCoords: Coord[] = [],
    reason: BlockReason = 'unknown',
  ) {
    super();
    this.lockCoords = lockCoords;
    this.keyCoords = keyCoords;
    this.reason = reason;
  }

  animateProgress(_progress: number, board: GameBoard): void {
    for (const coord of this.lockCoords) {
      board.getCell(coord.row, coord.col).shouldDrawLock = true;
    }
    for (const coord of this.keyCoords) {
      board.getCell(coord.row, coord.col).shouldDrawKey = true;
    }
  }

  finalize(board: GameBoard): void {
    for (const coord of this.lockCoords) {
      board.getCell(coord.row, coord.col).shouldDrawLock = false;
    }
    for (const coord of this.keyCoords) {
      board.getCell(coord.row, coord.col).shouldDrawKey = false;
    }
  }

  toString(): string {
    const locks = this.lockCoords.map((c) => `(${c.row}, ${c.col})`).join(',');
    const keys = this.keyCoords.map((c) => `(${c.row}, ${c.col})`).join(',');
    return `${locks}::${keys}`;
  }
}

export abstract class LegalMove extends BaseMove {
  readonly kind = 'legal' as const;
  abstract readonly soundType: MoveSoundType;
  readonly axis: Axis;
  readonly direction: Direction;
  readonly offset: number;
  readonly numRows: number;
  readonly numCols: number;
  readonly transitions: Transition[] = [];

  constructor(
    axis: Axis,
    direction: Direction,
    offset: number,
    numRows: number,
    numCols: number,
  ) {
    super();
    this.axis = axis;
    this.direction = direction;
    this.offset = offset;
    this.numRows = numRows;
    this.numCols = numCols;
  }

  protected addHorizontal(direction: Direction, offset: number, numCols: number): void {
    const delta = direction === Direction.FORWARD ? 1 : -1;
    for (let col = 0; col < numCols; col++) {
      this.transitions.push({ x0: col, y0: offset, x1: col + delta, y1: offset });
    }
  }

  protected addVertical(direction: Direction, offset: number, numRows: number): void {
    const delta = direction === Direction.FORWARD ? 1 : -1;
    for (let row = 0; row < numRows; row++) {
      this.transitions.push({ x0: offset, y0: row, x1: offset, y1: row + delta });
    }
  }

  animateProgress(progress: number, board: GameBoard): void {
    for (const t of this.transitions) {
      const cell = board.getCell(t.y0, t.x0);
      cell.offsetX = (t.x1 - t.x0) * progress;
      cell.offsetY = (t.y1 - t.y0) * progress;
    }
  }

  finalize(board: GameBoard): void {
    const updates: Array<{ t: Transition; cell: GameCell }> = [];
    for (const t of this.transitions) {
      updates.push({ t, cell: board.getCell(t.y0, t.x0) });
    }
    for (const { t, cell } of updates) {
      cell.finalize();
      board.setCell(t.y1, t.x1, cell);
    }
  }

  abstract inverse(): LegalMove;

  toUserString(): string {
    const prefix = this.axis === Axis.HORIZONTAL ? 'Row' : 'Col';
    const suffix = this.direction === Direction.FORWARD ? '' : "'";
    return `${prefix}${this.offset}${suffix}`;
  }
}

export class BasicMove extends LegalMove {
  readonly soundType = 'basic' as const;

  constructor(
    axis: Axis,
    direction: Direction,
    offset: number,
    numRows: number,
    numCols: number,
  ) {
    super(axis, direction, offset, numRows, numCols);
    if (axis === Axis.HORIZONTAL) {
      this.addHorizontal(direction, offset, numCols);
    } else {
      this.addVertical(direction, offset, numRows);
    }
  }

  inverse(): LegalMove {
    return new BasicMove(
      this.axis,
      opposite(this.direction),
      this.offset,
      this.numRows,
      this.numCols,
    );
  }

  toString(): string {
    return `BASIC ${this.axis} ${this.direction} ${this.offset}`;
  }
}

export class WideMove extends LegalMove {
  readonly soundType = 'wide' as const;
  readonly depth: number;

  constructor(
    axis: Axis,
    direction: Direction,
    offset: number,
    numRows: number,
    numCols: number,
    depth: number,
  ) {
    super(axis, direction, offset, numRows, numCols);
    this.depth = depth;
    if (axis === Axis.HORIZONTAL) {
      for (let row = offset; row < offset + depth; row++) {
        this.addHorizontal(direction, row, numCols);
      }
    } else {
      for (let col = offset; col < offset + depth; col++) {
        this.addVertical(direction, col, numRows);
      }
    }
  }

  inverse(): LegalMove {
    return new WideMove(
      this.axis,
      opposite(this.direction),
      this.offset,
      this.numRows,
      this.numCols,
      this.depth,
    );
  }

  toString(): string {
    return `WIDE ${this.axis} ${this.direction} ${this.offset} ${this.depth}`;
  }
}

export class GearMove extends LegalMove {
  readonly soundType = 'gear' as const;

  constructor(
    axis: Axis,
    direction: Direction,
    offset: number,
    numRows: number,
    numCols: number,
  ) {
    super(axis, direction, offset, numRows, numCols);
    if (axis === Axis.HORIZONTAL) {
      this.addHorizontal(direction, offset, numCols);
      this.addHorizontal(opposite(direction), offset + 1, numCols);
    } else {
      this.addVertical(direction, offset, numRows);
      this.addVertical(opposite(direction), offset + 1, numRows);
    }
  }

  inverse(): LegalMove {
    return new GearMove(
      this.axis,
      opposite(this.direction),
      this.offset,
      this.numRows,
      this.numCols,
    );
  }

  toString(): string {
    return `GEAR ${this.axis} ${this.direction} ${this.offset}`;
  }
}

export class CarouselMove extends LegalMove {
  readonly soundType = 'carousel' as const;

  constructor(
    axis: Axis,
    direction: Direction,
    offset: number,
    numRows: number,
    numCols: number,
  ) {
    super(axis, direction, offset, numRows, numCols);
    if (axis === Axis.HORIZONTAL) {
      this.fillHorizontal(direction, offset, numCols);
    } else {
      this.fillVertical(direction, offset, numRows);
    }
  }

  private fillHorizontal(direction: Direction, offset: number, numCols: number): void {
    let rowRightIdx = offset;
    let rowLeftIdx = offset;
    if (direction === Direction.FORWARD) {
      rowLeftIdx += 1;
    } else {
      rowRightIdx += 1;
    }

    for (let col = numCols - 1; col >= 1; col--) {
      this.transitions.push({ x0: col, y0: rowLeftIdx, x1: col - 1, y1: rowLeftIdx });
    }
    this.transitions.push({
      x0: numCols - 1,
      y0: rowRightIdx,
      x1: numCols - 1,
      y1: rowLeftIdx,
    });

    for (let col = 0; col < numCols - 1; col++) {
      this.transitions.push({ x0: col, y0: rowRightIdx, x1: col + 1, y1: rowRightIdx });
    }
    this.transitions.push({ x0: 0, y0: rowLeftIdx, x1: 0, y1: rowRightIdx });
  }

  private fillVertical(direction: Direction, offset: number, numRows: number): void {
    let colDownIdx = offset;
    let colUpIdx = offset;
    if (direction === Direction.FORWARD) {
      colUpIdx += 1;
    } else {
      colDownIdx += 1;
    }

    for (let row = numRows - 1; row >= 1; row--) {
      this.transitions.push({ x0: colUpIdx, y0: row, x1: colUpIdx, y1: row - 1 });
    }
    this.transitions.push({
      x0: colDownIdx,
      y0: numRows - 1,
      x1: colUpIdx,
      y1: numRows - 1,
    });

    for (let row = 0; row < numRows - 1; row++) {
      this.transitions.push({ x0: colDownIdx, y0: row, x1: colDownIdx, y1: row + 1 });
    }
    this.transitions.push({ x0: colUpIdx, y0: 0, x1: colDownIdx, y1: 0 });
  }

  inverse(): LegalMove {
    return new CarouselMove(
      this.axis,
      opposite(this.direction),
      this.offset,
      this.numRows,
      this.numCols,
    );
  }

  toString(): string {
    return `CAROUSEL ${this.axis} ${this.direction} ${this.offset}`;
  }
}

export class LightningMove extends LegalMove {
  readonly soundType = 'lightning' as const;

  constructor(
    axis: Axis,
    direction: Direction,
    offset: number,
    numRows: number,
    numCols: number,
  ) {
    super(axis, direction, offset, numRows, numCols);
    const delta = direction === Direction.FORWARD ? 2 : -2;
    if (axis === Axis.HORIZONTAL) {
      for (let col = 0; col < numCols; col++) {
        this.transitions.push({ x0: col, y0: offset, x1: col + delta, y1: offset });
      }
    } else {
      for (let row = 0; row < numRows; row++) {
        this.transitions.push({ x0: offset, y0: row, x1: offset, y1: row + delta });
      }
    }
  }

  inverse(): LegalMove {
    return new LightningMove(
      this.axis,
      opposite(this.direction),
      this.offset,
      this.numRows,
      this.numCols,
    );
  }

  toString(): string {
    return `LIGHTNING ${this.axis} ${this.direction} ${this.offset}`;
  }
}

export class MirrorMove extends LegalMove {
  readonly soundType = 'mirror' as const;

  constructor(
    axis: Axis,
    direction: Direction,
    offset: number,
    numRows: number,
    numCols: number,
  ) {
    super(axis, direction, offset, numRows, numCols);
    if (axis === Axis.HORIZONTAL) {
      for (let col = 0; col < numCols; col++) {
        this.transitions.push({
          x0: col,
          y0: offset,
          x1: numCols - 1 - col,
          y1: offset,
        });
      }
    } else {
      for (let row = 0; row < numRows; row++) {
        this.transitions.push({
          x0: offset,
          y0: row,
          x1: offset,
          y1: numRows - 1 - row,
        });
      }
    }
  }

  // Use zero-overshoot easing so reflecting cells stay cleanly inside the board edges
  protected override ease(t: number): number {
    return easeInOutCubic(t);
  }

  inverse(): LegalMove {
    return new MirrorMove(
      this.axis,
      opposite(this.direction),
      this.offset,
      this.numRows,
      this.numCols,
    );
  }

  toString(): string {
    return `MIRROR ${this.axis} ${this.direction} ${this.offset}`;
  }
}

export class PillarMove extends LegalMove {
  readonly soundType = 'pillar' as const;
  readonly freeIndices: readonly number[];

  constructor(
    axis: Axis,
    direction: Direction,
    offset: number,
    numRows: number,
    numCols: number,
    freeIndices: readonly number[],
  ) {
    super(axis, direction, offset, numRows, numCols);
    this.freeIndices = [...freeIndices];
    const k = freeIndices.length;
    if (k <= 1) return;

    const laneLen = axis === Axis.HORIZONTAL ? numCols : numRows;
    const forward = direction === Direction.FORWARD;

    for (let i = 0; i < k; i++) {
      const src = freeIndices[i];
      const nextIdx = forward ? (i + 1) % k : (i - 1 + k) % k;
      let dst = freeIndices[nextIdx];
      if (forward && i === k - 1) {
        dst += laneLen;
      } else if (!forward && i === 0) {
        dst -= laneLen;
      }
      if (axis === Axis.HORIZONTAL) {
        this.transitions.push({ x0: src, y0: offset, x1: dst, y1: offset });
      } else {
        this.transitions.push({ x0: offset, y0: src, x1: offset, y1: dst });
      }
    }
  }

  inverse(): LegalMove {
    return new PillarMove(
      this.axis,
      opposite(this.direction),
      this.offset,
      this.numRows,
      this.numCols,
      this.freeIndices,
    );
  }

  toString(): string {
    return `PILLAR ${this.axis} ${this.direction} ${this.offset} ${this.freeIndices.join('.')}`;
  }
}

export function isLegalMove(move: Move): move is LegalMove {
  return move.kind === 'legal';
}

export function isIllegalMove(move: Move): move is IllegalMove {
  return move.kind === 'illegal';
}

export function stringToMove(
  s: string,
  numRows: number,
  numCols: number,
): LegalMove | null {
  const splits = s.trim().split(' ');
  if (splits.length < 4 || !isNumeric(splits[3])) {
    return null;
  }
  const axis = splits[1] === 'H' ? Axis.HORIZONTAL : Axis.VERTICAL;
  const direction = splits[2] === 'F' ? Direction.FORWARD : Direction.BACKWARD;
  const offset = Number.parseInt(splits[3], 10);

  switch (splits[0]) {
    case 'BASIC':
      return new BasicMove(axis, direction, offset, numRows, numCols);
    case 'WIDE':
      if (splits.length >= 5 && isNumeric(splits[4])) {
        return new WideMove(
          axis,
          direction,
          offset,
          numRows,
          numCols,
          Number.parseInt(splits[4], 10),
        );
      }
      return null;
    case 'GEAR':
      return new GearMove(axis, direction, offset, numRows, numCols);
    case 'CAROUSEL':
      return new CarouselMove(axis, direction, offset, numRows, numCols);
    case 'LIGHTNING':
      return new LightningMove(axis, direction, offset, numRows, numCols);
    case 'MIRROR':
      return new MirrorMove(axis, direction, offset, numRows, numCols);
    case 'PILLAR': {
      if (splits.length >= 5) {
        const parts = splits[4].split('.').filter(Boolean);
        if (parts.length > 0 && parts.every(isNumeric)) {
          return new PillarMove(
            axis,
            direction,
            offset,
            numRows,
            numCols,
            parts.map((p) => Number.parseInt(p, 10)),
          );
        }
      }
      return null;
    }
    default:
      return null;
  }
}
