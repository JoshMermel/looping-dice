import { describe, expect, it } from 'vitest';
import { GameBoard } from '../board';
import {
  BandagedMoveEffect,
  BasicMoveEffect,
  CarouselMoveEffect,
  GearMoveEffect,
  LightningMoveEffect,
  WideMoveEffect,
} from '../moveEffects';
import {
  BasicMove,
  CarouselMove,
  GearMove,
  LightningMove,
  WideMove,
  isIllegalMove,
  isLegalMove,
} from '../moves';
import { Axis, Direction } from '../types';
import {
  ArrowsValidator,
  CombinedValidator,
  DynamicBlockingValidator,
  EnablerValidator,
  StaticCellsValidator,
} from '../validators';

describe('MoveEffects', () => {
  it('creates expected moves for Basic, Wide, Gear, Carousel', () => {
    const board = GameBoard.fromStrings(3, 3, ['0', '1', '2', '3', '4', '5', '6', '7', '8']);
    expect(
      new BasicMoveEffect(Axis.HORIZONTAL).makeMove(Direction.FORWARD, 1, board),
    ).toBeInstanceOf(BasicMove);
    expect(
      new WideMoveEffect(Axis.VERTICAL, 2).makeMove(Direction.BACKWARD, 0, board),
    ).toBeInstanceOf(WideMove);
    expect(
      new GearMoveEffect(Axis.HORIZONTAL).makeMove(Direction.FORWARD, 0, board),
    ).toBeInstanceOf(GearMove);
    expect(
      new CarouselMoveEffect(Axis.VERTICAL).makeMove(Direction.FORWARD, 1, board),
    ).toBeInstanceOf(CarouselMove);
  });

  it('switches between LightningMove and BasicMove based on bolt presence', () => {
    const board = GameBoard.fromStrings(3, 3, [
      'B 0', '1', '2',
      '3', '4', '5',
      '6', '7', '8',
    ]);
    const hEffect = new LightningMoveEffect(Axis.HORIZONTAL);
    expect(hEffect.makeMove(Direction.FORWARD, 0, board)).toBeInstanceOf(LightningMove);
    expect(hEffect.makeMove(Direction.FORWARD, 1, board)).toBeInstanceOf(BasicMove);

    const vEffect = new LightningMoveEffect(Axis.VERTICAL);
    expect(vEffect.makeMove(Direction.FORWARD, 0, board)).toBeInstanceOf(LightningMove);
    expect(vEffect.makeMove(Direction.FORWARD, 2, board)).toBeInstanceOf(BasicMove);
  });

  it('expands BandagedMoveEffect transitively across bonds including wraparound', () => {
    const board = GameBoard.fromStrings(4, 3, [
      'D 0', '1', '2',
      'U D 0', '1', '2',
      'U 0', '1', '2',
      '0', '1', '2',
    ]);
    const hEffect = new BandagedMoveEffect(Axis.HORIZONTAL);
    const m = hEffect.makeMove(Direction.FORWARD, 1, board) as WideMove;
    expect(m).toBeInstanceOf(WideMove);
    expect(m.offset).toBe(0);
    expect(m.depth).toBe(3);

    const mUnbonded = hEffect.makeMove(Direction.FORWARD, 3, board) as WideMove;
    expect(mUnbonded.offset).toBe(3);
    expect(mUnbonded.depth).toBe(1);
  });
});

describe('MoveValidators', () => {
  it('ArrowsValidator rejects perpendicular movement and allows parallel movement', () => {
    const board = GameBoard.fromStrings(3, 3, [
      'H 0', '1', '2',
      '3', 'V 4', '5',
      '6', '7', '8',
    ]);
    const validator = new ArrowsValidator();

    const legalH = new BasicMove(Axis.HORIZONTAL, Direction.FORWARD, 0, 3, 3);
    expect(isLegalMove(validator.validate(legalH, board))).toBe(true);

    const illegalV = new BasicMove(Axis.VERTICAL, Direction.FORWARD, 0, 3, 3);
    const resV = validator.validate(illegalV, board);
    expect(isIllegalMove(resV)).toBe(true);
    if (isIllegalMove(resV)) {
      expect(resV.lockCoords).toEqual([{ row: 0, col: 0 }]);
    }

    const illegalH = new BasicMove(Axis.HORIZONTAL, Direction.FORWARD, 1, 3, 3);
    const resH = validator.validate(illegalH, board);
    expect(isIllegalMove(resH)).toBe(true);
    if (isIllegalMove(resH)) {
      expect(resH.lockCoords).toEqual([{ row: 1, col: 1 }]);
    }
  });

  it('DynamicBlockingValidator prevents fixed dice from wrapping off edges', () => {
    const board = GameBoard.fromStrings(3, 3, [
      'F 1', '1', '2',
      '3', '4', '5',
      '6', '7', '8',
    ]);
    const validator = new DynamicBlockingValidator();

    // Moving row 0 forward keeps (0,0) in bounds -> legal
    expect(
      isLegalMove(
        validator.validate(new BasicMove(Axis.HORIZONTAL, Direction.FORWARD, 0, 3, 3), board),
      ),
    ).toBe(true);

    // Moving row 0 backward pushes (0,0) off the left edge -> illegal
    const res = validator.validate(
      new BasicMove(Axis.HORIZONTAL, Direction.BACKWARD, 0, 3, 3),
      board,
    );
    expect(isIllegalMove(res)).toBe(true);
    if (isIllegalMove(res)) {
      expect(res.lockCoords).toEqual([{ row: 0, col: 0 }]);
    }
  });

  it('EnablerValidator requires an enabler cell in the move', () => {
    const board = GameBoard.fromStrings(3, 3, [
      'E', '1', '2',
      '3', '4', '5',
      '6', '7', '8',
    ]);
    const validator = new EnablerValidator();

    expect(
      isLegalMove(
        validator.validate(new BasicMove(Axis.HORIZONTAL, Direction.FORWARD, 0, 3, 3), board),
      ),
    ).toBe(true);

    const res = validator.validate(
      new BasicMove(Axis.HORIZONTAL, Direction.FORWARD, 1, 3, 3),
      board,
    );
    expect(isIllegalMove(res)).toBe(true);
    if (isIllegalMove(res)) {
      expect(res.keyCoords).toEqual([{ row: 0, col: 0 }]);
    }
  });

  it('StaticCellsValidator blocks any move containing a fixed cell', () => {
    const board = GameBoard.fromStrings(3, 3, [
      'F 0', '1', '2',
      '3', '4', '5',
      '6', '7', '8',
    ]);
    const validator = new StaticCellsValidator();

    const res = validator.validate(
      new BasicMove(Axis.HORIZONTAL, Direction.FORWARD, 0, 3, 3),
      board,
    );
    expect(isIllegalMove(res)).toBe(true);
    if (isIllegalMove(res)) {
      expect(res.lockCoords).toEqual([{ row: 0, col: 0 }]);
    }

    expect(
      isLegalMove(
        validator.validate(new BasicMove(Axis.HORIZONTAL, Direction.FORWARD, 1, 3, 3), board),
      ),
    ).toBe(true);
  });

  it('CombinedValidator merges lock and key coordinates from multiple failures', () => {
    const board = GameBoard.fromStrings(3, 3, [
      'E', '1', '2',
      'F 0', '4', '5',
      '6', '7', '8',
    ]);
    const validator = new CombinedValidator([
      new EnablerValidator(),
      new StaticCellsValidator(),
    ]);

    // Row 1 has a fixed cell and no enabler -> fails both
    const res = validator.validate(
      new BasicMove(Axis.HORIZONTAL, Direction.FORWARD, 1, 3, 3),
      board,
    );
    expect(isIllegalMove(res)).toBe(true);
    if (isIllegalMove(res)) {
      expect(res.lockCoords).toEqual([{ row: 1, col: 0 }]);
      expect(res.keyCoords).toEqual([{ row: 0, col: 0 }]);
    }
  });
});
