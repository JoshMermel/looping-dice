import { describe, expect, it } from 'vitest';
import { GameBoard } from '../board';
import {
  effectiveLegalMoves,
  generateRandomLevel,
  partitionAxis,
} from '../infinity/generator';
import {
  ALL_COLOR_SCHEMES,
  ALL_DENSITIES,
  ALL_MODES,
  COL_MODES,
  feelingLucky,
  formatRandomLevelParams,
  maxNumColsForScheme,
  maxNumRowsForScheme,
  modeHasDensity,
  Mode,
  parseRandomLevelParams,
  RandomLevelParams,
  serializeRandomLevelParams,
} from '../infinity/params';
import { sameElements } from '../types';

describe('Infinity mode generator', () => {
  it('round-trips RandomLevelParams serialization and formatting', () => {
    for (let i = 0; i < 30; i++) {
      const params = feelingLucky();
      const str = serializeRandomLevelParams(params);
      const parsed = parseRandomLevelParams(str);
      expect(parsed).toEqual(params);
      expect(formatRandomLevelParams(params).length).toBeGreaterThan(0);
    }
    expect(parseRandomLevelParams('2,2,BICOLOR,LIGHTNING,null,null,null,RARE,null,null')).not.toBeNull();
  });

  it('rejects out-of-bounds and malformed RandomLevelParams strings', () => {
    // Excessive dimensions that could freeze the tab
    expect(
      parseRandomLevelParams('50000,50000,BICOLOR,WIDE,WIDE,1,1,null,null,null'),
    ).toBeNull();
    // 8x8 UNIQUE exceeds UNIQUE max rows (6) and cols (6)
    expect(
      parseRandomLevelParams('8,8,UNIQUE,WIDE,WIDE,1,1,null,null,null'),
    ).toBeNull();
    // 6x6 UNIQUE DYNAMIC exceeds special-color max cols (5)
    expect(
      parseRandomLevelParams('6,6,UNIQUE,DYNAMIC,null,null,null,COMMON,null,null'),
    ).toBeNull();
    // Depth out of bounds
    expect(
      parseRandomLevelParams('3,3,BICOLOR,WIDE,WIDE,4,1,null,null,null'),
    ).toBeNull();
    expect(
      parseRandomLevelParams('3,3,BICOLOR,WIDE,WIDE,0,1,null,null,null'),
    ).toBeNull();
    // Blocked counts out of bounds
    expect(
      parseRandomLevelParams('3,3,BICOLOR,STATIC,null,1,1,null,5,1'),
    ).toBeNull();
    // Unknown scheme / mode / non-integer values
    expect(
      parseRandomLevelParams('3,3,RAINBOW,WIDE,WIDE,1,1,null,null,null'),
    ).toBeNull();
    expect(
      parseRandomLevelParams('3,3,BICOLOR,BOGUS,null,1,1,null,null,null'),
    ).toBeNull();
    expect(
      parseRandomLevelParams('3x,3,BICOLOR,WIDE,WIDE,1,1,null,null,null'),
    ).toBeNull();
    // colMode disallowed on non-hybrid rowMode
    expect(
      parseRandomLevelParams('3,3,BICOLOR,LIGHTNING,GEAR,null,null,RARE,null,null'),
    ).toBeNull();
  });

  it('generates valid solvable-structure boards across every mode and scheme', () => {
    for (const mode of ALL_MODES) {
      for (const scheme of ALL_COLOR_SCHEMES) {
        const numRows = Math.min(4, maxNumRowsForScheme(scheme));
        const numCols = Math.min(4, maxNumColsForScheme(scheme, mode));
        const params: RandomLevelParams = {
          numRows,
          numCols,
          colorScheme: scheme,
          rowMode: mode,
          colMode: COL_MODES.includes(mode) ? mode : null,
          rowDepth: mode === Mode.WIDE || mode === Mode.STATIC ? 2 : null,
          colDepth: mode === Mode.WIDE || mode === Mode.STATIC ? 2 : null,
          density: modeHasDensity(mode) ? ALL_DENSITIES[1] : null,
          blockedRows: mode === Mode.STATIC ? 1 : null,
          blockedCols: mode === Mode.STATIC ? 1 : null,
        };
        const level = generateRandomLevel(params);
        expect(level.initial.length).toBe(numRows * numCols);
        expect(level.goal.length).toBe(numRows * numCols);
        expect(sameElements(level.initial, level.goal)).toBe(true);
      }
    }
  });

  it('partitions axes cleanly for static mode', () => {
    const blocked = partitionAxis(6, 2, 2);
    expect(blocked.size).toBe(2);
    for (const b of blocked) {
      expect(b).toBeGreaterThanOrEqual(0);
      expect(b).toBeLessThan(6);
    }
  });

  it('produces identical goal and initial boards for the same seed across all modes', () => {
    for (const mode of ALL_MODES) {
      const params: RandomLevelParams = {
        numRows: 4,
        numCols: 4,
        colorScheme: ALL_COLOR_SCHEMES[1], // SPECKLED exercises color & placement RNG
        rowMode: mode,
        colMode: COL_MODES.includes(mode) ? mode : null,
        rowDepth: mode === Mode.WIDE || mode === Mode.STATIC ? 2 : null,
        colDepth: mode === Mode.WIDE || mode === Mode.STATIC ? 2 : null,
        density: modeHasDensity(mode) ? ALL_DENSITIES[1] : null,
        blockedRows: mode === Mode.STATIC ? 1 : null,
        blockedCols: mode === Mode.STATIC ? 1 : null,
      };
      const a = generateRandomLevel(params, 'seed1234');
      const b = generateRandomLevel(params, 'seed1234');
      const c = generateRandomLevel(params, 'diff9999');

      expect(a.goal).toEqual(b.goal);
      expect(a.initial).toEqual(b.initial);
      expect(a.id).toBe(b.id);
      expect(a.id).not.toBe(c.id);
    }
  });

  it('never starts solved and always has an effective legal move on small Lightning/Arrows boards', () => {
    // Exact repro from code review: 2x2 BICOLOR LIGHTNING RARE seed s1031
    const reproParams = parseRandomLevelParams(
      '2,2,BICOLOR,LIGHTNING,null,null,null,RARE,null,null',
    );
    expect(reproParams).not.toBeNull();
    const reproA = generateRandomLevel(reproParams!, 's1031');
    const reproB = generateRandomLevel(reproParams!, 's1031');
    expect(reproA.initial).toEqual(reproB.initial);
    expect(reproA.goal).toEqual(reproB.goal);
    expect(reproA.initial).not.toEqual(reproA.goal);
    const reproInitialBoard = GameBoard.fromStrings(2, 2, reproA.initial);
    expect(effectiveLegalMoves(reproInitialBoard, reproA.moveFactory).length).toBeGreaterThan(0);

    // Sweep 2x2 Lightning and Arrows across all densities and schemes
    for (const mode of [Mode.LIGHTNING, Mode.ARROWS]) {
      for (const scheme of ALL_COLOR_SCHEMES) {
        for (const density of ALL_DENSITIES) {
          const params: RandomLevelParams = {
            numRows: 2,
            numCols: 2,
            colorScheme: scheme,
            rowMode: mode,
            colMode: null,
            rowDepth: null,
            colDepth: null,
            density,
            blockedRows: null,
            blockedCols: null,
          };
          for (let i = 0; i < 15; i++) {
            const level = generateRandomLevel(params, `small_${mode}_${scheme}_${density}_${i}`);
            const initBoard = GameBoard.fromStrings(2, 2, level.initial);
            const goalBoard = GameBoard.fromStrings(2, 2, level.goal);
            expect(initBoard.equals(goalBoard)).toBe(false);
            expect(effectiveLegalMoves(initBoard, level.moveFactory).length).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it('restores saved Infinity boards only when savedRules matches the factory signature', () => {
    const params: RandomLevelParams = {
      numRows: 3,
      numCols: 3,
      colorScheme: ALL_COLOR_SCHEMES[0],
      rowMode: Mode.CAROUSEL,
      colMode: Mode.CAROUSEL,
      rowDepth: null,
      colDepth: null,
      density: null,
      blockedRows: null,
      blockedCols: null,
    };
    const base = generateRandomLevel(params, 'rules_check_seed');
    const customInitial = ['0', '1', '2', '3', '4', '5', '6', '7', '8'];
    const customGoal = ['8', '7', '6', '5', '4', '3', '2', '1', '0'];

    const restored = generateRandomLevel(
      params,
      'rules_check_seed',
      customInitial,
      customGoal,
      base.moveFactory.ruleSignature(),
    );
    expect(restored.initial).toEqual(customInitial);
    expect(restored.goal).toEqual(customGoal);

    const rejected = generateRandomLevel(
      params,
      'rules_check_seed',
      customInitial,
      customGoal,
      'GEAR|GEAR|NONE',
    );
    expect(rejected.initial).toEqual(base.initial);
    expect(rejected.goal).toEqual(base.goal);
  });

  it('generates valid, movable Heavy and Mirror Infinity levels across sizes, schemes, and densities', () => {
    for (const mode of [Mode.HEAVY, Mode.MIRROR]) {
      for (const [numRows, numCols] of [
        [2, 2],
        [3, 3],
        [4, 4],
      ]) {
        for (const scheme of ALL_COLOR_SCHEMES) {
          for (const density of ALL_DENSITIES) {
            const params: RandomLevelParams = {
              numRows,
              numCols,
              colorScheme: scheme,
              rowMode: mode,
              colMode: null,
              rowDepth: null,
              colDepth: null,
              density,
              blockedRows: null,
              blockedCols: null,
            };
            const serialized = serializeRandomLevelParams(params);
            expect(parseRandomLevelParams(serialized)).toEqual(params);
            expect(formatRandomLevelParams(params)).toContain(
              mode === Mode.HEAVY ? 'Heavy' : 'Mirror',
            );

            const level = generateRandomLevel(
              params,
              `hm_${mode}_${numRows}x${numCols}_${scheme}_${density}`,
            );
            expect(sameElements(level.initial, level.goal)).toBe(true);
            const initBoard = GameBoard.fromStrings(numRows, numCols, level.initial);
            const goalBoard = GameBoard.fromStrings(numRows, numCols, level.goal);
            expect(initBoard.equals(goalBoard)).toBe(false);
            expect(effectiveLegalMoves(initBoard, level.moveFactory).length).toBeGreaterThan(0);

            if (mode === Mode.HEAVY) {
              const weights = level.goal.filter((c) => c.startsWith('W ')).length;
              expect(weights).toBeGreaterThanOrEqual(2);
            } else {
              const mirrors = level.goal.filter((c) => c.startsWith('M ')).length;
              expect(mirrors).toBeGreaterThanOrEqual(1);
            }
          }
        }
      }
    }
  });
});
