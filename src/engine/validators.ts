import { ThemeMode, validatorHelpText } from '../data/strings';
import { GameBoard } from './board';
import { BlockReason, IllegalMove, LegalMove, Move, isIllegalMove } from './moves';
import { Coord, Transition } from './types';

const BLOCK_REASON_PRIORITY: readonly BlockReason[] = [
  'heavy',
  'static',
  'dynamic',
  'arrows',
  'enabler',
  'pillar',
  'unknown',
];

export class MoveValidator {
  readonly validatorKey: string = 'NONE';
  protected readonly helpTextFn: (theme: ThemeMode) => string;

  constructor(helpText: string | ((theme: ThemeMode) => string) = '') {
    this.helpTextFn = typeof helpText === 'function' ? helpText : () => helpText;
  }

  validate(move: LegalMove, _board: GameBoard): Move {
    return move;
  }

  helpText(theme: ThemeMode = 'light'): string {
    return this.helpTextFn(theme);
  }
}

export class ArrowsValidator extends MoveValidator {
  override readonly validatorKey = 'ARROWS';
  override validate(move: LegalMove, board: GameBoard): Move {
    const illegalTransitions: Coord[] = [];
    for (const t of move.transitions) {
      const cell = board.getCell(t.y0, t.x0);
      if ((cell.isHoriz() && t.y0 !== t.y1) || (cell.isVert() && t.x0 !== t.x1)) {
        illegalTransitions.push({ row: t.y0, col: t.x0 });
      }
    }
    return illegalTransitions.length === 0
      ? move
      : new IllegalMove(illegalTransitions, [], 'arrows');
  }
}

export class DynamicBlockingValidator extends MoveValidator {
  override readonly validatorKey = 'DYNAMIC';
  override validate(move: LegalMove, board: GameBoard): Move {
    const illegalTransitions: Coord[] = [];
    for (const t of move.transitions) {
      if (
        this.movesOutOfBounds(t, board.numRows, board.numCols) &&
        board.getCell(t.y0, t.x0).isFixed()
      ) {
        illegalTransitions.push({ row: t.y0, col: t.x0 });
      }
    }
    return illegalTransitions.length === 0
      ? move
      : new IllegalMove(illegalTransitions, [], 'dynamic');
  }

  private movesOutOfBounds(t: Transition, numRows: number, numCols: number): boolean {
    const inCols = (x: number) => x >= 0 && x < numCols;
    const inRows = (y: number) => y >= 0 && y < numRows;
    return (
      (t.y0 === t.y1 && (!inCols(t.x0) || !inCols(t.x1))) ||
      (t.x0 === t.x1 && (!inRows(t.y0) || !inRows(t.y1)))
    );
  }
}

export class EnablerValidator extends MoveValidator {
  override readonly validatorKey = 'ENABLER';
  override validate(move: LegalMove, board: GameBoard): Move {
    for (const t of move.transitions) {
      if (board.getCell(t.y0, t.x0).isEnabler()) {
        return move;
      }
    }
    return new IllegalMove([], board.findEnablers(), 'enabler');
  }
}

export class StaticCellsValidator extends MoveValidator {
  override readonly validatorKey = 'STATIC';
  override validate(move: LegalMove, board: GameBoard): Move {
    const illegalLocks: Coord[] = [];
    for (const t of move.transitions) {
      if (board.getCell(t.y0, t.x0).isFixed()) {
        illegalLocks.push({ row: t.y0, col: t.x0 });
      }
    }
    return illegalLocks.length === 0 ? move : new IllegalMove(illegalLocks, [], 'static');
  }
}

export class HeavyValidator extends MoveValidator {
  override readonly validatorKey = 'HEAVY';
  override validate(move: LegalMove, board: GameBoard): Move {
    const heavyCoords: Coord[] = [];
    for (const t of move.transitions) {
      if (board.getCell(t.y0, t.x0).isHeavy()) {
        heavyCoords.push({ row: t.y0, col: t.x0 });
      }
    }
    const uniqueHeavy = dedupeCoords(heavyCoords);
    return uniqueHeavy.length >= 2 ? new IllegalMove(uniqueHeavy, [], 'heavy') : move;
  }
}

function dedupeCoords(coords: Coord[]): Coord[] {
  const seen = new Set<string>();
  const out: Coord[] = [];
  for (const c of coords) {
    const key = `${c.row},${c.col}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push(c);
    }
  }
  return out;
}

export class CombinedValidator extends MoveValidator {
  override readonly validatorKey: string;
  private readonly validators: MoveValidator[];

  constructor(validators: MoveValidator[]) {
    super((theme) =>
      validators
        .map((v) => v.helpText(theme))
        .filter((t) => t.length > 0)
        .join('\n'),
    );
    this.validators = validators;
    this.validatorKey = validators.map((v) => v.validatorKey).join('+');
  }

  override validate(move: LegalMove, board: GameBoard): Move {
    const illegalMoves = this.validators
      .map((v) => v.validate(move, board))
      .filter(isIllegalMove);

    if (illegalMoves.length === 0) {
      return move;
    }

    const locks = dedupeCoords(illegalMoves.flatMap((m) => m.lockCoords));
    const keys = dedupeCoords(illegalMoves.flatMap((m) => m.keyCoords));
    const reasons = new Set(illegalMoves.map((m) => m.reason));
    const primaryReason =
      BLOCK_REASON_PRIORITY.find((r) => reasons.has(r)) ?? 'unknown';
    return new IllegalMove(locks, keys, primaryReason);
  }
}

export function makeMoveValidator(id: string): MoveValidator {
  const trimmed = id.trim();
  if (trimmed.includes('+')) {
    const validators = trimmed.split('+').map((part) => makeMoveValidator(part));
    return new CombinedValidator(validators);
  }

  switch (trimmed) {
    case 'ARROWS':
      return new ArrowsValidator((theme) => validatorHelpText('ARROWS', theme));
    case 'DYNAMIC':
      return new DynamicBlockingValidator((theme) => validatorHelpText('DYNAMIC', theme));
    case 'ENABLER':
      return new EnablerValidator((theme) => validatorHelpText('ENABLER', theme));
    case 'STATIC':
      return new StaticCellsValidator((theme) => validatorHelpText('STATIC', theme));
    case 'HEAVY':
      return new HeavyValidator((theme) => validatorHelpText('HEAVY', theme));
    case 'NONE':
    default:
      return new MoveValidator('');
  }
}
