import { describe, expect, it } from 'vitest';
import { GameBoard } from '../board';
import {
  BasicMove,
  CarouselMove,
  GearMove,
  IllegalMove,
  LegalMove,
  LightningMove,
  MirrorMove,
  WideMove,
  stringToMove,
} from '../moves';
import { Axis, Direction } from '../types';

function applyMove(board: GameBoard, move: LegalMove): void {
  move.animateProgress(1.0, board);
  move.finalize(board);
}

describe('moves', () => {
  const sample3x3 = ['0', '1', '2', '3', '4', '5', '6', '7', '8'];

  it('executes BasicMove horizontally and vertically with inverse', () => {
    const board = GameBoard.fromStrings(3, 3, sample3x3);
    const move = new BasicMove(Axis.HORIZONTAL, Direction.FORWARD, 0, 3, 3);
    applyMove(board, move);
    expect(board.toArray()).toEqual(['2', '0', '1', '3', '4', '5', '6', '7', '8']);

    applyMove(board, move.inverse());
    expect(board.toArray()).toEqual(sample3x3);

    const vMove = new BasicMove(Axis.VERTICAL, Direction.BACKWARD, 1, 3, 3);
    applyMove(board, vMove);
    expect(board.toArray()).toEqual(['0', '4', '2', '3', '7', '5', '6', '1', '8']);
    applyMove(board, vMove.inverse());
    expect(board.toArray()).toEqual(sample3x3);
  });

  it('executes WideMove with wraparound rows/cols', () => {
    const board = GameBoard.fromStrings(3, 3, sample3x3);
    const move = new WideMove(Axis.HORIZONTAL, Direction.FORWARD, 2, 3, 3, 2);
    applyMove(board, move);
    // Rows 2 and 0 move forward
    expect(board.toArray()).toEqual(['2', '0', '1', '3', '4', '5', '8', '6', '7']);
    applyMove(board, move.inverse());
    expect(board.toArray()).toEqual(sample3x3);
  });

  it('executes GearMove moving adjacent row/col in opposite direction', () => {
    const board = GameBoard.fromStrings(3, 3, sample3x3);
    const move = new GearMove(Axis.HORIZONTAL, Direction.FORWARD, 0, 3, 3);
    applyMove(board, move);
    // Row 0 forward -> [2, 0, 1], Row 1 backward -> [4, 5, 3]
    expect(board.toArray()).toEqual(['2', '0', '1', '4', '5', '3', '6', '7', '8']);
    applyMove(board, move.inverse());
    expect(board.toArray()).toEqual(sample3x3);
  });

  it('executes CarouselMove horizontally and vertically', () => {
    const board = GameBoard.fromStrings(3, 3, sample3x3);
    const hMove = new CarouselMove(Axis.HORIZONTAL, Direction.FORWARD, 0, 3, 3);
    applyMove(board, hMove);
    // Row 0 goes right (0->1->2, 2 drops to (1,2)), Row 1 goes left (5->4->3, 3 rises to (0,0))
    expect(board.toArray()).toEqual(['3', '0', '1', '4', '5', '2', '6', '7', '8']);
    applyMove(board, hMove.inverse());
    expect(board.toArray()).toEqual(sample3x3);

    const vMove = new CarouselMove(Axis.VERTICAL, Direction.FORWARD, 0, 3, 3);
    applyMove(board, vMove);
    // Col 0 goes down (0->3->6, 6 shifts to (2,1)), Col 1 goes up (7->4->1, 1 shifts to (0,0))
    expect(board.toArray()).toEqual(['1', '4', '2', '0', '7', '5', '3', '6', '8']);
    applyMove(board, vMove.inverse());
    expect(board.toArray()).toEqual(sample3x3);
  });

  it('executes LightningMove moving 2 spaces', () => {
    const board = GameBoard.fromStrings(3, 4, [
      '0', '1', '2', '3',
      '4', '5', '6', '7',
      '8', '9', '10', '11',
    ]);
    const move = new LightningMove(Axis.HORIZONTAL, Direction.FORWARD, 0, 3, 4);
    applyMove(board, move);
    expect(board.toArray().slice(0, 4)).toEqual(['2', '3', '0', '1']);
    applyMove(board, move.inverse());
    expect(board.toArray().slice(0, 4)).toEqual(['0', '1', '2', '3']);
  });

  it('animates and clears IllegalMove locks/keys', () => {
    const board = GameBoard.fromStrings(2, 2, ['0', '1', '2', '3']);
    const illegal = new IllegalMove([{ row: 0, col: 1 }], [{ row: 1, col: 0 }]);
    illegal.animateProgress(0.5, board);
    expect(board.getCell(0, 1).shouldDrawLock).toBe(true);
    expect(board.getCell(1, 0).shouldDrawKey).toBe(true);
    illegal.finalize(board);
    expect(board.getCell(0, 1).shouldDrawLock).toBe(false);
    expect(board.getCell(1, 0).shouldDrawKey).toBe(false);
  });

  it('serializes and parses all LegalMoves', () => {
    const moves: LegalMove[] = [
      new BasicMove(Axis.HORIZONTAL, Direction.FORWARD, 1, 3, 3),
      new WideMove(Axis.VERTICAL, Direction.BACKWARD, 2, 4, 4, 2),
      new GearMove(Axis.HORIZONTAL, Direction.BACKWARD, 0, 3, 3),
      new CarouselMove(Axis.VERTICAL, Direction.FORWARD, 1, 3, 3),
      new LightningMove(Axis.HORIZONTAL, Direction.FORWARD, 2, 3, 3),
      new MirrorMove(Axis.HORIZONTAL, Direction.FORWARD, 0, 3, 4),
    ];

    for (const move of moves) {
      const parsed = stringToMove(move.toString(), move.numRows, move.numCols);
      expect(parsed).not.toBeNull();
      expect(parsed!.toString()).toBe(move.toString());
    }
    expect(stringToMove('INVALID', 3, 3)).toBeNull();
    expect(stringToMove('WIDE H F 1 bad', 3, 3)).toBeNull();
  });

  it('GameCell.finalize rounds float drift and wraps cleanly', () => {
    const board = GameBoard.fromStrings(3, 3, [
      '0', '1', '2',
      '3', '4', '5',
      '6', '7', '8',
    ]);
    const cell = board.getCell(0, 2);
    cell.offsetX = 1.0000000000000004;
    cell.offsetY = -0.9999999999999999;
    cell.finalize();
    expect(cell.x).toBe(0);
    expect(cell.y).toBe(2);
    expect(cell.offsetX).toBe(0);
    expect(cell.offsetY).toBe(0);
  });

  it('MirrorMove eases without overshooting board bounds during animation', () => {
    const board = GameBoard.fromStrings(2, 4, [
      'M 0', '1', '2', '3',
      '4', '5', '6', '7',
    ]);
    const move = new MirrorMove(Axis.HORIZONTAL, Direction.FORWARD, 0, 2, 4);
    for (let t = 0; t <= 100; t += 10) {
      move.run(board, 0, 100, t);
      for (let c = 0; c < 4; c++) {
        const cell = board.getCell(0, c);
        const pos = cell.x + cell.offsetX;
        expect(pos).toBeGreaterThanOrEqual(0);
        expect(pos).toBeLessThanOrEqual(3);
      }
    }
  });
});
