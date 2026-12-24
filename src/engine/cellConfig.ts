import { isNumeric } from './types';

export interface GameCellConfiguration {
  isVert: boolean;
  isHoriz: boolean;
  hasBondUp: boolean;
  hasBondDown: boolean;
  hasBondLeft: boolean;
  hasBondRight: boolean;
  isLightning: boolean;
  isFixed: boolean;
  isEnabler: boolean;
  isHeavy: boolean;
  isMirror: boolean;
  isPillar: boolean;
  color: number;
  numPips: number;
}

const cellConfigCache = new Map<string, Readonly<GameCellConfiguration>>();

export function parseCellConfig(id: string): Readonly<GameCellConfiguration> {
  const cached = cellConfigCache.get(id);
  if (cached) return cached;

  const config = computeCellConfig(id);
  cellConfigCache.set(id, config);
  return config;
}

function computeCellConfig(id: string): GameCellConfiguration {
  if (isNumeric(id)) {
    const num = Number.parseInt(id, 10);
    return {
      isVert: false,
      isHoriz: false,
      hasBondUp: false,
      hasBondDown: false,
      hasBondLeft: false,
      hasBondRight: false,
      isLightning: false,
      isFixed: false,
      isEnabler: false,
      isHeavy: false,
      isMirror: false,
      isPillar: false,
      color: num % 6,
      numPips: Math.trunc(num / 6) + 1,
    };
  }

  const isVert = id.includes('V');
  const isHoriz = id.includes('H');
  const isLightning = id.includes('B');
  const hasBondUp = id.includes('U');
  const hasBondDown = id.includes('D');
  const hasBondLeft = id.includes('L');
  const hasBondRight = id.includes('R');
  const isFixed = id.includes('F');
  const isEnabler = id.includes('E');
  const isHeavy = id.includes('W');
  const isMirror = id.includes('M');
  const isPillar = id.includes('P');

  const parts = id.split(' ');
  const lastPart = parts[parts.length - 1];
  const parsedNumber = isNumeric(lastPart) ? Number.parseInt(lastPart, 10) : 0;

  let numPips: number;
  if (isFixed) {
    numPips = parsedNumber;
  } else if (isEnabler || isPillar) {
    numPips = 1;
  } else {
    numPips = Math.trunc(parsedNumber / 6) + 1;
  }

  let color: number;
  if (isFixed || isPillar) {
    color = 4;
  } else if (isEnabler) {
    color = 5;
  } else {
    color = parsedNumber % 6;
  }

  return {
    isVert,
    isHoriz,
    hasBondUp,
    hasBondDown,
    hasBondLeft,
    hasBondRight,
    isLightning,
    isFixed,
    isEnabler,
    isHeavy,
    isMirror,
    isPillar,
    color,
    numPips,
  };
}
