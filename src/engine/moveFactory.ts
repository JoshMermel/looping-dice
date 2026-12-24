import { ThemeMode } from '../data/strings';
import { GameBoard } from './board';
import { MoveEffect, makeMoveEffect } from './moveEffects';
import { IllegalMove, LegalMove, Move } from './moves';
import { Axis, Coord, Direction } from './types';
import { MoveValidator, makeMoveValidator } from './validators';

export class MoveFactory {
  readonly rowEffect: MoveEffect;
  readonly colEffect: MoveEffect;
  readonly validator: MoveValidator;

  constructor(
    rowEffect: MoveEffect,
    colEffect: MoveEffect,
    validator: MoveValidator,
  ) {
    this.rowEffect = rowEffect;
    this.colEffect = colEffect;
    this.validator = validator;
  }

  makeMove(
    axis: Axis,
    direction: Direction,
    offset: number,
    board: GameBoard,
  ): Move {
    const unvalidated = this.makeMoveUnvalidated(axis, direction, offset, board);
    if (unvalidated.transitions.length === 0) {
      const laneLen = axis === Axis.HORIZONTAL ? board.numCols : board.numRows;
      const locks: Coord[] = [];
      for (let i = 0; i < laneLen; i++) {
        const row = axis === Axis.HORIZONTAL ? offset : i;
        const col = axis === Axis.HORIZONTAL ? i : offset;
        if (board.getCell(row, col).isPillar()) {
          locks.push({ row, col });
        }
      }
      return new IllegalMove(locks, [], 'pillar');
    }
    return this.validator.validate(unvalidated, board);
  }

  makeMoveUnvalidated(
    axis: Axis,
    direction: Direction,
    offset: number,
    board: GameBoard,
  ): LegalMove {
    return axis === Axis.HORIZONTAL
      ? this.rowEffect.makeMove(direction, offset, board)
      : this.colEffect.makeMove(direction, offset, board);
  }

  helpText(theme: ThemeMode = 'light'): string {
    const moveEffects = this.rowEffect.sameKindAs(this.colEffect)
      ? this.rowEffect.helpTextWhenSame()
      : `${this.rowEffect.helpText()}\n${this.colEffect.helpText()}`;

    const validationRules = this.validator.helpText(theme);
    return validationRules ? `${moveEffects}\n${validationRules}` : moveEffects;
  }

  ruleSignature(): string {
    return `${this.rowEffect.effectKey}|${this.colEffect.effectKey}|${this.validator.validatorKey}`;
  }
}

export function makeMoveFactory(spec: string): MoveFactory {
  const parts = spec.split('|');
  const row = parts[0] ?? 'BASIC';
  const col = parts[1] ?? 'BASIC';
  const valid = parts[2] ?? 'NONE';

  return new MoveFactory(
    makeMoveEffect(row, Axis.HORIZONTAL),
    makeMoveEffect(col, Axis.VERTICAL),
    makeMoveValidator(valid),
  );
}
