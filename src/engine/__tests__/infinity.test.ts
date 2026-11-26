import { describe, expect, it } from 'vitest';
import { generateRandomLevel, partitionAxis } from '../infinity/generator';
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
});
