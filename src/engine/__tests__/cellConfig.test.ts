import { describe, expect, it } from 'vitest';
import { parseCellConfig } from '../cellConfig';
import { isNumeric, mod, opposite, sameElements, Direction } from '../types';

describe('utils', () => {
  it('computes non-negative mod', () => {
    expect(mod(5, 4)).toBe(1);
    expect(mod(-1, 4)).toBe(3);
    expect(mod(-5, 4)).toBe(3);
    expect(mod(0, 4)).toBe(0);
  });

  it('checks numeric strings', () => {
    expect(isNumeric('0')).toBe(true);
    expect(isNumeric('35')).toBe(true);
    expect(isNumeric('-2')).toBe(true);
    expect(isNumeric('F 2')).toBe(false);
    expect(isNumeric('')).toBe(false);
  });

  it('checks multiset equality', () => {
    expect(sameElements(['0', '1', '1'], ['1', '0', '1'])).toBe(true);
    expect(sameElements(['0', '1', '1'], ['0', '0', '1'])).toBe(false);
    expect(sameElements(['0'], ['0', '1'])).toBe(false);
  });

  it('flips direction', () => {
    expect(opposite(Direction.FORWARD)).toBe(Direction.BACKWARD);
    expect(opposite(Direction.BACKWARD)).toBe(Direction.FORWARD);
  });
});

describe('parseCellConfig', () => {
  it('parses basic numeric cells', () => {
    expect(parseCellConfig('0')).toMatchObject({ color: 0, numPips: 1 });
    expect(parseCellConfig('5')).toMatchObject({ color: 5, numPips: 1 });
    expect(parseCellConfig('6')).toMatchObject({ color: 0, numPips: 2 });
    expect(parseCellConfig('35')).toMatchObject({ color: 5, numPips: 6 });
  });

  it('parses fixed cells with and without pip count', () => {
    expect(parseCellConfig('F')).toMatchObject({
      isFixed: true,
      color: 4,
      numPips: 0,
    });
    expect(parseCellConfig('F 3')).toMatchObject({
      isFixed: true,
      color: 4,
      numPips: 3,
    });
  });

  it('parses enabler cells', () => {
    expect(parseCellConfig('E')).toMatchObject({
      isEnabler: true,
      color: 5,
      numPips: 1,
    });
    expect(parseCellConfig('E U D')).toMatchObject({
      isEnabler: true,
      hasBondUp: true,
      hasBondDown: true,
      color: 5,
      numPips: 1,
    });
  });

  it('parses arrows, lightning, and bandaged cells', () => {
    expect(parseCellConfig('V 2')).toMatchObject({ isVert: true, color: 2, numPips: 1 });
    expect(parseCellConfig('H 8')).toMatchObject({ isHoriz: true, color: 2, numPips: 2 });
    expect(parseCellConfig('B 3')).toMatchObject({ isLightning: true, color: 3, numPips: 1 });
    expect(parseCellConfig('U D L R 1')).toMatchObject({
      hasBondUp: true,
      hasBondDown: true,
      hasBondLeft: true,
      hasBondRight: true,
      color: 1,
      numPips: 1,
    });
  });
});
