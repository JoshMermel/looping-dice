import { describe, expect, it } from 'vitest';
import { GameBoard } from '../board';
import {
  BandagedMoveEffect,
  BasicMoveEffect,
  CarouselMoveEffect,
  GearMoveEffect,
  LightningMoveEffect,
  MirrorMoveEffect,
  PillarMoveEffect,
  WideMoveEffect,
} from '../moveEffects';
import {
  BasicMove,
  CarouselMove,
  GearMove,
  LightningMove,
  MirrorMove,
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
  HeavyValidator,
  StaticCellsValidator,
  makeMoveValidator,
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

  it('switches between MirrorMove and BasicMove based on mirror die presence and reverses lanes', () => {
    const board = GameBoard.fromStrings(3, 4, [
      'M 0', '1', '2', '3',
      '4', '5', '6', '7',
      '8', '9', '10', '11',
    ]);
    const hEffect = new MirrorMoveEffect(Axis.HORIZONTAL);
    const mirrorMove = hEffect.makeMove(Direction.FORWARD, 0, board);
    expect(mirrorMove).toBeInstanceOf(MirrorMove);
    expect(hEffect.makeMove(Direction.FORWARD, 1, board)).toBeInstanceOf(BasicMove);

    mirrorMove.animateProgress(1.0, board);
    mirrorMove.finalize(board);
    expect(board.toArray().slice(0, 4)).toEqual(['3', '2', '1', 'M 0']);

    // MirrorMove is self-inverse
    const inv = mirrorMove.inverse();
    inv.animateProgress(1.0, board);
    inv.finalize(board);
    expect(board.toArray().slice(0, 4)).toEqual(['M 0', '1', '2', '3']);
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

  it('HeavyValidator allows lanes with 0 or 1 heavy die and jams lanes with 2+', () => {
    const board = GameBoard.fromStrings(3, 3, [
      'W 4', 'W 0', '2',
      '0', '1', '2',
      'W 2', '1', '2',
    ]);
    const validator = new HeavyValidator();

    // Row 0 has 2 heavy dice -> blocked, flashing both heavy cells
    const blockedRow = validator.validate(
      new BasicMove(Axis.HORIZONTAL, Direction.FORWARD, 0, 3, 3),
      board,
    );
    expect(isIllegalMove(blockedRow)).toBe(true);
    if (isIllegalMove(blockedRow)) {
      expect(blockedRow.lockCoords).toEqual([
        { row: 0, col: 0 },
        { row: 0, col: 1 },
      ]);
    }

    // Col 0 has 2 heavy dice -> blocked
    const blockedCol = validator.validate(
      new BasicMove(Axis.VERTICAL, Direction.FORWARD, 0, 3, 3),
      board,
    );
    expect(isIllegalMove(blockedCol)).toBe(true);

    // Row 2 has 1 heavy die -> legal!
    expect(
      isLegalMove(
        validator.validate(new BasicMove(Axis.HORIZONTAL, Direction.FORWARD, 2, 3, 3), board),
      ),
    ).toBe(true);

    // Row 1 has 0 heavy dice -> legal!
    expect(
      isLegalMove(
        validator.validate(new BasicMove(Axis.HORIZONTAL, Direction.FORWARD, 1, 3, 3), board),
      ),
    ).toBe(true);
  });

  it('CombinedValidator joins multiple validator help texts on separate lines', () => {
    const combined = makeMoveValidator('ARROWS+HEAVY');
    const text = combined.helpText('light');
    expect(text).toContain('\n');
    expect(text).not.toContain(' and ');
    const lines = text.split('\n');
    expect(lines.length).toBe(2);
    expect(lines[0].endsWith('.')).toBe(false);
  });

  it('tags IllegalMove with validator-specific BlockReason and prioritizes CombinedValidator', () => {
    const heavyBoard = GameBoard.fromStrings(2, 2, ['W 0', 'W 1', '2', '3']);
    const heavyRes = new HeavyValidator().validate(
      new BasicMove(Axis.HORIZONTAL, Direction.FORWARD, 0, 2, 2),
      heavyBoard,
    );
    expect(isIllegalMove(heavyRes) && heavyRes.reason).toBe('heavy');

    const staticBoard = GameBoard.fromStrings(2, 2, ['F 0', '1', '2', '3']);
    const staticRes = new StaticCellsValidator().validate(
      new BasicMove(Axis.HORIZONTAL, Direction.FORWARD, 0, 2, 2),
      staticBoard,
    );
    expect(isIllegalMove(staticRes) && staticRes.reason).toBe('static');

    const dynRes = new DynamicBlockingValidator().validate(
      new BasicMove(Axis.HORIZONTAL, Direction.BACKWARD, 0, 2, 2),
      staticBoard,
    );
    expect(isIllegalMove(dynRes) && dynRes.reason).toBe('dynamic');

    const arrowsBoard = GameBoard.fromStrings(2, 2, ['H 0', '1', '2', '3']);
    const arrowsRes = new ArrowsValidator().validate(
      new BasicMove(Axis.VERTICAL, Direction.FORWARD, 0, 2, 2),
      arrowsBoard,
    );
    expect(isIllegalMove(arrowsRes) && arrowsRes.reason).toBe('arrows');

    const enablerBoard = GameBoard.fromStrings(2, 2, ['E', '1', '2', '3']);
    const enablerRes = new EnablerValidator().validate(
      new BasicMove(Axis.HORIZONTAL, Direction.FORWARD, 1, 2, 2),
      enablerBoard,
    );
    expect(isIllegalMove(enablerRes) && enablerRes.reason).toBe('enabler');

    // CombinedValidator prioritizes physical jams ('heavy') over missing enabler ('enabler')
    const comboBoard = GameBoard.fromStrings(2, 2, ['W 0', 'W 1', 'E', '3']);
    const comboRes = new CombinedValidator([
      new EnablerValidator(),
      new HeavyValidator(),
    ]).validate(new BasicMove(Axis.HORIZONTAL, Direction.FORWARD, 0, 2, 2), comboBoard);
    expect(isIllegalMove(comboRes) && comboRes.reason).toBe('heavy');
  });

  it('PillarMoveEffect tunnels moving dice past stationary pillars and reverses cleanly', () => {
    const board = GameBoard.fromStrings(3, 4, [
      '0', 'P', '1', '2',
      'P', 'P', 'P', 'P',
      '3', '0', '1', '2',
    ]);
    const effect = new PillarMoveEffect(Axis.HORIZONTAL);
    const move = effect.makeMove(Direction.FORWARD, 0, board);
    expect(move.soundType).toBe('pillar');
    move.animateProgress(1, board);
    move.finalize(board);
    expect(board.toArray().slice(0, 4)).toEqual(['2', 'P', '0', '1']);

    const inv = move.inverse();
    inv.animateProgress(1, board);
    inv.finalize(board);
    expect(board.toArray().slice(0, 4)).toEqual(['0', 'P', '1', '2']);

    // Lane without pillars falls back to BasicMove
    expect(effect.makeMove(Direction.FORWARD, 2, board).soundType).toBe('basic');
  });
});
