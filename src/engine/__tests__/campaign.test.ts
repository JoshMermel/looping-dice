import { describe, expect, it } from 'vitest';
import { campaign, getLevelData } from '../../data/campaign';
import { GameBoard } from '../board';
import { GameSession } from '../gameSession';
import { makeMoveFactory } from '../moveFactory';
import { Axis, Direction, sameElements } from '../types';

describe('bundled campaign data & GameSession', () => {
  it('contains all 33 packs (31 original + 2 experimental) and 439 levels with valid specs', () => {
    expect(campaign.packs.length).toBe(33);
    const allIds = Object.keys(campaign.levels);
    expect(allIds.length).toBe(439);

    for (const id of allIds) {
      const level = campaign.levels[id];
      expect(level.numRows).toBeGreaterThanOrEqual(1);
      expect(level.numCols).toBeGreaterThanOrEqual(1);
      expect(level.initial.length).toBe(level.numRows * level.numCols);
      expect(level.goal.length).toBe(level.numRows * level.numCols);
      expect(sameElements(level.initial, level.goal)).toBe(true);

      const factory = makeMoveFactory(level.moveFactorySpec);
      expect(factory.helpText('light').length).toBeGreaterThan(0);

      const board = GameBoard.fromStrings(level.numRows, level.numCols, level.initial);
      expect(board.numRows).toBe(level.numRows);
      expect(board.numCols).toBe(level.numCols);
    }
  });

  it('tracks moves, undo/redo, serialization, and win trigger in GameSession', () => {
    const level = getLevelData('intro_1') ?? campaign.levels[campaign.packs[0].levelIds[0]];
    expect(level).not.toBeNull();

    let wonMoves: number | null = null;
    const session = new GameSession(
      {
        id: 'test_level',
        displayId: 'T1',
        numRows: 2,
        numCols: 2,
        moveFactory: makeMoveFactory('BASIC|BASIC|NONE'),
        initial: ['1', '0', '2', '3'],
        goal: ['0', '1', '2', '3'],
        tutorialText: '',
      },
      {
        onWin: (m) => {
          wonMoves = m;
        },
      },
    );

    expect(session.canUndo()).toBe(false);
    expect(session.canRedo()).toBe(false);

    // Move row 0 forward -> ['0', '1', '2', '3'] (solved!)
    session.enqueueMove(Axis.HORIZONTAL, Direction.FORWARD, 0, 0);
    expect(session.numMoves).toBe(1);
    expect(session.canUndo()).toBe(true);
    expect(session.isSolved()).toBe(true);

    // Mid-animation: win should not pop until animation finishes
    session.update(100);
    expect(wonMoves).toBeNull();

    // End animation
    session.update(250);
    expect(wonMoves).toBe(1);
    expect(session.toUserString()).toBe('Row0');

    // Undo and redo
    session.undoMove(300);
    session.update(600);
    expect(session.numMoves).toBe(0);
    expect(session.isSolved()).toBe(false);
    expect(session.canRedo()).toBe(true);

    // Save/load round trip
    const saved = session.serialize();
    const session2 = new GameSession(session.params);
    session2.enqueueMove(Axis.VERTICAL, Direction.FORWARD, 0, 0);
    session2.update(300);
    expect(session2.loadFromSave(saved)).toBe(true);
    expect(session2.numMoves).toBe(0);
    expect(session2.canRedo()).toBe(true);
  });

  it('reuses cached preview board for repeated same-move drag updates', () => {
    const session = new GameSession({
      id: 'preview_test',
      displayId: 'P1',
      numRows: 2,
      numCols: 2,
      moveFactory: makeMoveFactory('BASIC|BASIC|NONE'),
      initial: ['1', '0', '2', '3'],
      goal: ['0', '1', '2', '3'],
      tutorialText: '',
    });

    session.setPreview(Axis.HORIZONTAL, Direction.FORWARD, 0, 0.25);
    const board1 = session.getDisplayBoard();
    expect(board1.getCell(0, 0).offsetX).toBeCloseTo(0.25);

    session.setPreview(Axis.HORIZONTAL, Direction.FORWARD, 0, 0.5);
    const board2 = session.getDisplayBoard();
    expect(board2).toBe(board1); // Same cached GameBoard instance (zero reallocations)
    expect(board2.getCell(0, 0).offsetX).toBeCloseTo(0.5);

    session.resetPreview();
    expect(session.getDisplayBoard()).toBe(session.board);
  });

  it('solves all 16 experimental Heavy & Mirror draft puzzles cleanly via GameSession', () => {
    const solutions: Record<string, string[]> = {
      exp_heavy_1: ['R0', "C1'", "R0'", "R1'"],
      exp_heavy_2: ['R1', "C0'", "R0'", "C1'", "R2'"],
      exp_heavy_3: ["R1'", 'C2', 'R2', 'C2', 'R1'],
      exp_heavy_4: ['R1', "R2'", "C1'", "R2'", "C1'", "R0'", 'C0'],
      exp_heavy_5: ['R0', 'R0', 'R1', "R2'", "C0'", 'R1', 'C1'],
      exp_heavy_6: ['C2', "R2'", "C1'", 'R1', 'R1', "R2'"],
      exp_heavy_7: ["R1'", "R3'", 'C0', 'R0', 'R0', 'R1'],
      exp_heavy_8: ['R0', "R1'", 'R2', 'C0', "C1'", "C2'", 'R2', "C1'"],
      exp_mirror_1: ['R0', 'C2', "R1'", "C2'"],
      exp_mirror_2: ['R0', "R2'", "C1'", "R1'", "C2'"],
      exp_mirror_3: ['R0', 'R0', 'R1', 'R1', 'R2', 'C0'],
      exp_mirror_4: ['R0', 'C1', 'C3', "R1'", "C1'", "C3'", 'R1'],
      exp_mirror_5: ['R0', 'R1', 'R1', 'R2', 'R2', "R3'"],
      exp_mirror_6: ['R0', 'R3', 'C0', "R1'", "R2'", 'C0'],
      exp_mirror_7: ['C0', 'R1', 'C0', 'R0', 'R1', 'R2', 'R2'],
      exp_mirror_8: ['R0', 'R1', 'R1', 'R2', 'R2', 'R3', 'C0', 'C3'],
    };

    for (const [id, moves] of Object.entries(solutions)) {
      const level = getLevelData(id);
      expect(level, `missing ${id}`).not.toBeNull();
      const session = new GameSession({
        id: level!.id,
        displayId: level!.displayId,
        numRows: level!.numRows,
        numCols: level!.numCols,
        moveFactory: makeMoveFactory(level!.moveFactorySpec),
        initial: level!.initial,
        goal: level!.goal,
        tutorialText: level!.tutorialText,
      });

      let t = 0;
      for (const token of moves) {
        const axis = token.startsWith('R') ? Axis.HORIZONTAL : Axis.VERTICAL;
        const dir = token.endsWith("'") ? Direction.BACKWARD : Direction.FORWARD;
        const offset = Number.parseInt(token.slice(1), 10);
        session.enqueueMove(axis, dir, offset, t);
        t += 300;
        session.update(t);
      }
      expect(session.numMoves, `${id} move count`).toBe(moves.length);
      expect(session.isSolved(), `${id} should be solved`).toBe(true);
    }
  });
});
