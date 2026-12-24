import { describe, expect, it } from 'vitest';
import {
  campaign,
  getLevelByDisplayId,
  getLevelData,
  resolveLevelParam,
} from '../../data/campaign';
import { EXPERIMENTAL_SOLUTIONS } from '../../data/experimentalSolutions';
import { GameBoard } from '../board';
import { GameSession } from '../gameSession';
import { makeMoveFactory } from '../moveFactory';
import { isLegalMove } from '../moves';
import { Axis, Direction, sameElements } from '../types';

describe('bundled campaign data & GameSession', () => {
  it('contains all 41 packs (31 original + 3 Heavy + 3 Mirror + 4 experimental) and 597 levels with valid specs', () => {
    expect(campaign.packs.length).toBe(41);
    const allIds = Object.keys(campaign.levels);
    expect(allIds.length).toBe(597);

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

    // All displayIds must be globally unique (case-insensitive) for clean URLs
    const seenDisplay = new Set<string>();
    for (const level of Object.values(campaign.levels)) {
      const key = level.displayId.toLowerCase();
      expect(seenDisplay.has(key), `duplicate displayId ${level.displayId}`).toBe(false);
      seenDisplay.add(key);
    }
    expect(getLevelByDisplayId('LS2')?.id).toBe('h_ls_upside_down_burger');
    expect(resolveLevelParam('ls2')?.id).toBe('h_ls_upside_down_burger');
    expect(resolveLevelParam('h_ls_upside_down_burger')?.displayId).toBe('LS2');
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
    expect(saved.rules).toBe('BASIC|BASIC|NONE');
    const session2 = new GameSession(session.params);
    session2.enqueueMove(Axis.VERTICAL, Direction.FORWARD, 0, 0);
    session2.update(300);
    expect(session2.loadFromSave(saved)).toBe(true);
    expect(session2.numMoves).toBe(0);
    expect(session2.canRedo()).toBe(true);

    // Reject saves tied to revised initial, goal, or move rules
    expect(session2.loadFromSave({ ...saved, initial: ['0', '1', '3', '2'] })).toBe(false);
    expect(session2.loadFromSave({ ...saved, goal: ['1', '0', '2', '3'] })).toBe(false);
    expect(session2.loadFromSave({ ...saved, rules: 'GEAR|GEAR|NONE' })).toBe(false);
    expect(session2.loadFromSave({ ...saved, undoStack: ['INVALID_MOVE'] })).toBe(false);
    expect(session2.loadFromSave({ ...saved, numMoves: -1 })).toBe(false);

    // Legacy saves without `rules` still load if initial & goal match
    const { rules: _omitted, ...legacySave } = saved;
    expect(session2.loadFromSave(legacySave)).toBe(true);
  });

  it('makes reset 1-step undoable without losing move history or re-firing onWin', () => {
    let winCount = 0;
    const session = new GameSession(
      {
        id: 'undo_reset_test',
        displayId: 'UR1',
        numRows: 2,
        numCols: 2,
        moveFactory: makeMoveFactory('BASIC|BASIC|NONE'),
        initial: ['1', '0', '2', '3'],
        goal: ['0', '1', '2', '3'],
        tutorialText: '',
      },
      {
        onWin: () => {
          winCount += 1;
        },
      },
    );

    // Make 2 moves then undo 1 so both undoStack and redoStack are non-empty
    session.enqueueMove(Axis.VERTICAL, Direction.FORWARD, 0, 0);
    session.enqueueMove(Axis.VERTICAL, Direction.FORWARD, 1, 100);
    session.update(400);
    session.undoMove(500);
    session.update(800);
    expect(session.numMoves).toBe(1);
    expect(session.canUndo()).toBe(true);
    expect(session.canRedo()).toBe(true);
    const boardBeforeReset = session.board.toArray();

    // Reset clears board/moves, but Undo stays enabled to restore
    session.reset();
    expect(session.numMoves).toBe(0);
    expect(session.board.toArray()).toEqual(['1', '0', '2', '3']);
    expect(session.canReset()).toBe(false);
    expect(session.canUndo()).toBe(true);
    expect(session.canUndoReset()).toBe(true);
    expect(session.canRedo()).toBe(false);

    // Undo restores the full pre-reset state (board, numMoves, undoStack, redoStack)
    session.undoMove(900);
    expect(session.numMoves).toBe(1);
    expect(session.board.toArray()).toEqual(boardBeforeReset);
    expect(session.canUndo()).toBe(true);
    expect(session.canUndoReset()).toBe(false);
    expect(session.canRedo()).toBe(true);

    // Making a new move after reset commits the reset and discards the snapshot
    session.reset();
    session.enqueueMove(Axis.HORIZONTAL, Direction.FORWARD, 0, 1000);
    session.update(1300);
    expect(session.canUndoReset()).toBe(false);
    expect(session.isSolved()).toBe(true);
    expect(winCount).toBe(1);

    // Resetting from a solved board and undoing reset restores complete=true without re-popping win
    session.reset();
    expect(session.complete).toBe(false);
    session.undoMove(1400);
    session.update(1700);
    expect(session.complete).toBe(true);
    expect(winCount).toBe(1);
  });

  it('pins all distinct campaign ruleSignature() values so refactors cannot silently wipe saves', () => {
    const signatures = new Set<string>();
    for (const level of Object.values(campaign.levels)) {
      signatures.add(makeMoveFactory(level.moveFactorySpec).ruleSignature());
    }
    // These strings are persisted in SavedLevelState.rules and levelContentFingerprint.
    // Only update this snapshot intentionally when adding new game mechanics.
    expect([...signatures].sort()).toEqual([
      'BANDAGED|BANDAGED|ARROWS',
      'BANDAGED|BANDAGED|DYNAMIC',
      'BANDAGED|BANDAGED|ENABLER',
      'BANDAGED|BANDAGED|HEAVY',
      'BANDAGED|BANDAGED|NONE',
      'BANDAGED|BANDAGED|STATIC',
      'BASIC|BASIC|ARROWS',
      'BASIC|BASIC|ARROWS+HEAVY',
      'BASIC|BASIC|DYNAMIC',
      'BASIC|BASIC|ENABLER',
      'BASIC|BASIC|ENABLER+HEAVY',
      'BASIC|BASIC|HEAVY',
      'BASIC|BASIC|NONE',
      'BASIC|WIDE:2|ARROWS',
      'CAROUSEL|CAROUSEL|ARROWS',
      'CAROUSEL|CAROUSEL|DYNAMIC',
      'CAROUSEL|CAROUSEL|ENABLER',
      'CAROUSEL|CAROUSEL|HEAVY',
      'CAROUSEL|CAROUSEL|NONE',
      'CAROUSEL|CAROUSEL|STATIC',
      'CAROUSEL|GEAR|NONE',
      'CAROUSEL|WIDE:2|NONE',
      'GEAR|CAROUSEL|NONE',
      'GEAR|GEAR|ARROWS',
      'GEAR|GEAR|DYNAMIC',
      'GEAR|GEAR|ENABLER',
      'GEAR|GEAR|HEAVY',
      'GEAR|GEAR|NONE',
      'GEAR|GEAR|STATIC',
      'GEAR|WIDE:2|NONE',
      'LIGHTNING|LIGHTNING|ARROWS',
      'LIGHTNING|LIGHTNING|DYNAMIC',
      'LIGHTNING|LIGHTNING|ENABLER',
      'LIGHTNING|LIGHTNING|HEAVY',
      'LIGHTNING|LIGHTNING|NONE',
      'LIGHTNING|LIGHTNING|STATIC',
      'MIRROR|CAROUSEL|NONE',
      'MIRROR|GEAR|NONE',
      'MIRROR|MIRROR|ARROWS',
      'MIRROR|MIRROR|DYNAMIC',
      'MIRROR|MIRROR|ENABLER',
      'MIRROR|MIRROR|HEAVY',
      'MIRROR|MIRROR|NONE',
      'MIRROR|MIRROR|STATIC',
      'MIRROR|WIDE:2|NONE',
      'PILLAR|PILLAR|NONE',
      'WIDE:1|GEAR|NONE',
      'WIDE:1|WIDE:1|ARROWS',
      'WIDE:1|WIDE:1|ARROWS+DYNAMIC',
      'WIDE:1|WIDE:1|ARROWS+ENABLER',
      'WIDE:1|WIDE:1|ARROWS+STATIC',
      'WIDE:1|WIDE:1|DYNAMIC',
      'WIDE:1|WIDE:1|DYNAMIC+ENABLER',
      'WIDE:1|WIDE:1|ENABLER',
      'WIDE:1|WIDE:1|ENABLER+STATIC',
      'WIDE:1|WIDE:1|STATIC',
      'WIDE:1|WIDE:2|DYNAMIC',
      'WIDE:1|WIDE:2|ENABLER',
      'WIDE:1|WIDE:2|NONE',
      'WIDE:1|WIDE:2|STATIC',
      'WIDE:2|BASIC|ENABLER',
      'WIDE:2|BASIC|HEAVY',
      'WIDE:2|CAROUSEL|NONE',
      'WIDE:2|GEAR|NONE',
      'WIDE:2|MIRROR|NONE',
      'WIDE:2|WIDE:1|ARROWS',
      'WIDE:2|WIDE:1|NONE',
      'WIDE:2|WIDE:1|STATIC',
      'WIDE:2|WIDE:2|ARROWS',
      'WIDE:2|WIDE:2|DYNAMIC',
      'WIDE:2|WIDE:2|ENABLER',
      'WIDE:2|WIDE:2|HEAVY',
      'WIDE:2|WIDE:2|NONE',
      'WIDE:2|WIDE:2|STATIC',
      'WIDE:3|CAROUSEL|NONE',
      'WIDE:3|WIDE:1|NONE',
      'WIDE:3|WIDE:1|STATIC',
      'WIDE:3|WIDE:2|NONE',
      'WIDE:3|WIDE:3|ARROWS',
      'WIDE:3|WIDE:3|DYNAMIC',
      'WIDE:3|WIDE:3|NONE',
      'WIDE:3|WIDE:3|STATIC',
      'WIDE:4|WIDE:1|NONE',
      'WIDE:4|WIDE:4|NONE',
    ]);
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

    session.setPreview(Axis.HORIZONTAL, Direction.FORWARD, 0);
    const board1 = session.getDisplayBoard();
    expect(board1.getCell(0, 0).offsetX).toBeCloseTo(0.16);

    session.setPreview(Axis.HORIZONTAL, Direction.FORWARD, 0);
    const board2 = session.getDisplayBoard();
    expect(board2).toBe(board1); // Same cached GameBoard instance (zero reallocations)
    expect(board2.getCell(0, 0).offsetX).toBeCloseTo(0.16);

    session.resetPreview();
    expect(session.getDisplayBoard()).toBe(session.board);
  });

  it('solves all Heavy, Mirror & experimental draft puzzles cleanly via GameSession', () => {
    const solutions = EXPERIMENTAL_SOLUTIONS;

    // Ensure every Heavy tier, Mirror tier, Grandmaster addition, and experimental pack level is covered
    const coveredPacks = campaign.packs.filter(
      (p) => p.slug.startsWith('exp_') || p.slug.startsWith('mirror_') || p.slug.startsWith('heavy_'),
    );
    const coveredIds = [
      ...coveredPacks.flatMap((p) => p.levelIds),
      'exp_heavy_quad_stripe_7w_diag',
      'exp_mirror_quad_stripe_4m',
    ];
    expect(Object.keys(solutions).sort()).toEqual(coveredIds.sort());

    for (const [id, moves] of Object.entries(solutions)) {
      const level = getLevelData(id);
      expect(level, `missing ${id}`).not.toBeNull();
      expect(moves.length, `${id} stored optimum`).toBe(level!.fourStar);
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

  it('does not re-trigger onWin when making a no-op move on an already-solved board', () => {
    let winCount = 0;
    const session = new GameSession(
      {
        id: 'noop_win_test',
        displayId: 'N1',
        numRows: 2,
        numCols: 2,
        moveFactory: makeMoveFactory('BASIC|BASIC|NONE'),
        initial: ['0', '1', '1', '0'],
        goal: ['0', '0', '1', '1'],
        tutorialText: '',
      },
      {
        onWin: () => {
          winCount += 1;
        },
      },
    );

    // Solve in 1 move (col 1 forward -> ['0', '0', '1', '1'])
    session.enqueueMove(Axis.VERTICAL, Direction.FORWARD, 1, 0);
    session.update(300);
    expect(winCount).toBe(1);
    expect(session.complete).toBe(true);

    // Sliding row 0 (both cells '0') is a no-op that keeps the board solved
    session.enqueueMove(Axis.HORIZONTAL, Direction.FORWARD, 0, 400);
    session.update(700);
    expect(winCount).toBe(1);
    expect(session.complete).toBe(true);

    // Moving away from solved clears complete so re-solving triggers onWin again
    session.enqueueMove(Axis.VERTICAL, Direction.BACKWARD, 1, 800);
    session.update(1100);
    expect(session.complete).toBe(false);
    session.enqueueMove(Axis.VERTICAL, Direction.FORWARD, 1, 1200);
    session.update(1500);
    expect(winCount).toBe(2);
  });

  it('verifies #LS2 and other small campaign levels are solvable within their 4-star threshold', () => {
    const findShortestWithin = (
      numRows: number,
      numCols: number,
      spec: string,
      initial: readonly string[],
      goal: readonly string[],
      maxDepth: number,
      maxStates = 12_000,
    ): number | null => {
      const factory = makeMoveFactory(spec);
      const startKey = initial.join(',');
      const goalKey = goal.join(',');
      if (startKey === goalKey) return 0;

      const expand = (key: string): string[] => {
        const board = GameBoard.fromStrings(numRows, numCols, key.split(','));
        const seen = new Set<string>();
        for (let r = 0; r < numRows; r++) {
          for (const dir of [Direction.FORWARD, Direction.BACKWARD]) {
            const m = factory.makeMove(Axis.HORIZONTAL, dir, r, board);
            if (isLegalMove(m)) {
              const next = board.copy();
              m.animateProgress(1.0, next);
              m.finalize(next);
              seen.add(next.toArray().join(','));
            }
          }
        }
        for (let c = 0; c < numCols; c++) {
          for (const dir of [Direction.FORWARD, Direction.BACKWARD]) {
            const m = factory.makeMove(Axis.VERTICAL, dir, c, board);
            if (isLegalMove(m)) {
              const next = board.copy();
              m.animateProgress(1.0, next);
              m.finalize(next);
              seen.add(next.toArray().join(','));
            }
          }
        }
        return [...seen];
      };

      const distF = new Map<string, number>([[startKey, 0]]);
      const distB = new Map<string, number>([[goalKey, 0]]);
      let frontF = [startKey];
      let frontB = [goalKey];
      let depthF = 0;
      let depthB = 0;

      while (frontF.length > 0 && frontB.length > 0 && depthF + depthB < maxDepth) {
        if (distF.size + distB.size > maxStates) return null;
        if (frontF.length <= frontB.length) {
          const nextFront: string[] = [];
          depthF += 1;
          for (const k of frontF) {
            for (const n of expand(k)) {
              if (distB.has(n)) return depthF + distB.get(n)!;
              if (!distF.has(n)) {
                distF.set(n, depthF);
                nextFront.push(n);
              }
            }
          }
          frontF = nextFront;
        } else {
          const nextFront: string[] = [];
          depthB += 1;
          for (const k of frontB) {
            for (const n of expand(k)) {
              if (distF.has(n)) return depthB + distF.get(n)!;
              if (!distB.has(n)) {
                distB.set(n, depthB);
                nextFront.push(n);
              }
            }
          }
          frontB = nextFront;
        }
      }
      return -1;
    };

    // Explicitly verify #LS2 (h_ls_upside_down_burger) has shortest solution 11 and 4-star >= 11
    const ls2 = getLevelData('h_ls_upside_down_burger');
    expect(ls2).not.toBeNull();
    const ls2Shortest = findShortestWithin(
      ls2!.numRows,
      ls2!.numCols,
      ls2!.moveFactorySpec,
      ls2!.initial,
      ls2!.goal,
      ls2!.fourStar,
      50_000,
    );
    expect(ls2Shortest).toBe(11);
    expect(ls2!.fourStar).toBe(11);

    // Also check all small campaign levels (<= 12 cells and 4-star <= 12)
    let decidedCount = 0;
    for (const level of Object.values(campaign.levels)) {
      if (level.numRows * level.numCols > 12 || level.fourStar > 12) continue;
      const shortest = findShortestWithin(
        level.numRows,
        level.numCols,
        level.moveFactorySpec,
        level.initial,
        level.goal,
        level.fourStar,
      );
      if (shortest !== null) {
        decidedCount += 1;
        expect(shortest, `${level.id} (#${level.displayId}) 4-star=${level.fourStar}`).toBeGreaterThan(0);
        expect(shortest, `${level.id} (#${level.displayId}) 4-star=${level.fourStar}`).toBeLessThanOrEqual(
          level.fourStar,
        );
      }
    }
    // Guard against the search silently degrading to skipping every level
    expect(decidedCount).toBeGreaterThanOrEqual(200);
  });
});
