export enum Density {
  RARE = 'RARE',
  COMMON = 'COMMON',
  FREQUENT = 'FREQUENT',
}

export const DENSITY_LABELS: Record<Density, string> = {
  [Density.RARE]: 'Rare',
  [Density.COMMON]: 'Common',
  [Density.FREQUENT]: 'Frequent',
};

export enum ColorScheme {
  BICOLOR = 'BICOLOR',
  SPECKLED = 'SPECKLED',
  COLUMNS = 'COLUMNS',
  UNIQUE = 'UNIQUE',
}

export const COLOR_SCHEME_LABELS: Record<ColorScheme, string> = {
  [ColorScheme.BICOLOR]: 'Bicolor',
  [ColorScheme.SPECKLED]: 'Speckled',
  [ColorScheme.COLUMNS]: 'Columns',
  [ColorScheme.UNIQUE]: 'Unique',
};

export enum Mode {
  WIDE = 'WIDE',
  CAROUSEL = 'CAROUSEL',
  GEAR = 'GEAR',
  DYNAMIC = 'DYNAMIC',
  BANDAGED = 'BANDAGED',
  LIGHTNING = 'LIGHTNING',
  ARROWS = 'ARROWS',
  ENABLER = 'ENABLER',
  STATIC = 'STATIC',
  HEAVY = 'HEAVY',
  MIRROR = 'MIRROR',
}

export const MODE_LABELS: Record<Mode, string> = {
  [Mode.WIDE]: 'Wide',
  [Mode.CAROUSEL]: 'Carousel',
  [Mode.GEAR]: 'Gear',
  [Mode.DYNAMIC]: 'Dynamic Blocking',
  [Mode.BANDAGED]: 'Bandaged',
  [Mode.LIGHTNING]: 'Lightning',
  [Mode.ARROWS]: 'Arrows',
  [Mode.ENABLER]: 'Enabler',
  [Mode.STATIC]: 'Static Cells',
  [Mode.HEAVY]: 'Heavy',
  [Mode.MIRROR]: 'Mirror',
};

export const COL_MODES: readonly Mode[] = [Mode.WIDE, Mode.CAROUSEL, Mode.GEAR];
export const ALL_MODES: readonly Mode[] = Object.values(Mode);
export const ALL_COLOR_SCHEMES: readonly ColorScheme[] = Object.values(ColorScheme);
export const ALL_DENSITIES: readonly Density[] = Object.values(Density);

function modeHasSpecialColor(m: Mode): boolean {
  return (
    m === Mode.DYNAMIC ||
    m === Mode.BANDAGED ||
    m === Mode.ENABLER ||
    m === Mode.STATIC
  );
}

export function modeHasDensity(m: Mode): boolean {
  return (
    m === Mode.DYNAMIC ||
    m === Mode.BANDAGED ||
    m === Mode.LIGHTNING ||
    m === Mode.ARROWS ||
    m === Mode.ENABLER ||
    m === Mode.HEAVY ||
    m === Mode.MIRROR
  );
}

export function densityLabelForMode(m: Mode): string {
  switch (m) {
    case Mode.DYNAMIC:
      return '# Blocks';
    case Mode.ENABLER:
      return '# Enablers';
    case Mode.ARROWS:
      return '# Arrows';
    case Mode.BANDAGED:
      return '# Bandaged';
    case Mode.LIGHTNING:
      return '# Bolts';
    case Mode.HEAVY:
      return '# Weights';
    case Mode.MIRROR:
      return '# Mirrors';
    default:
      return 'Density';
  }
}

export function maxNumRowsForScheme(scheme: ColorScheme): number {
  return scheme === ColorScheme.UNIQUE ? 6 : 8;
}

export function maxNumColsForScheme(scheme: ColorScheme, mode: Mode): number {
  if (scheme === ColorScheme.BICOLOR || scheme === ColorScheme.SPECKLED) {
    return 8;
  }
  return modeHasSpecialColor(mode) ? 5 : 6;
}

export interface RandomLevelParams {
  numRows: number;
  numCols: number;
  colorScheme: ColorScheme;
  rowMode: Mode;
  colMode: Mode | null;
  rowDepth: number | null;
  colDepth: number | null;
  density: Density | null;
  blockedRows: number | null;
  blockedCols: number | null;
}

export function serializeRandomLevelParams(p: RandomLevelParams): string {
  return [
    p.numRows,
    p.numCols,
    p.colorScheme,
    p.rowMode,
    p.colMode ?? 'null',
    p.rowDepth ?? 'null',
    p.colDepth ?? 'null',
    p.density ?? 'null',
    p.blockedRows ?? 'null',
    p.blockedCols ?? 'null',
  ].join(',');
}

function parseStrictPositiveInt(v: string): number | null {
  if (!/^\d+$/.test(v)) return null;
  const n = Number.parseInt(v, 10);
  return Number.isSafeInteger(n) && n >= 1 ? n : null;
}

function parseOptPositiveInt(v: string): number | null | 'invalid' {
  if (v === 'null') return null;
  const n = parseStrictPositiveInt(v);
  return n === null ? 'invalid' : n;
}

export function parseRandomLevelParams(s: string): RandomLevelParams | null {
  const parts = s.split(',');
  if (parts.length < 10) return null;

  const numRows = parseStrictPositiveInt(parts[0]);
  const numCols = parseStrictPositiveInt(parts[1]);
  if (numRows === null || numCols === null || numRows < 2 || numCols < 2) {
    return null;
  }

  if (!(Object.values(ColorScheme) as string[]).includes(parts[2])) {
    return null;
  }
  const colorScheme = parts[2] as ColorScheme;

  if (!(Object.values(Mode) as string[]).includes(parts[3])) {
    return null;
  }
  const rowMode = parts[3] as Mode;

  if (
    numRows > maxNumRowsForScheme(colorScheme) ||
    numCols > maxNumColsForScheme(colorScheme, rowMode)
  ) {
    return null;
  }

  let colMode: Mode | null = null;
  if (parts[4] !== 'null') {
    if (
      !COL_MODES.includes(rowMode) ||
      !(COL_MODES as readonly string[]).includes(parts[4])
    ) {
      return null;
    }
    colMode = parts[4] as Mode;
  }

  const rowDepth = parseOptPositiveInt(parts[5]);
  const colDepth = parseOptPositiveInt(parts[6]);
  if (rowDepth === 'invalid' || colDepth === 'invalid') {
    return null;
  }
  if (rowDepth !== null && rowDepth > numRows) {
    return null;
  }
  if (colDepth !== null && colDepth > numCols) {
    return null;
  }

  let density: Density | null = null;
  if (parts[7] !== 'null') {
    if (!(Object.values(Density) as string[]).includes(parts[7])) {
      return null;
    }
    density = parts[7] as Density;
  }

  const blockedRows = parseOptPositiveInt(parts[8]);
  const blockedCols = parseOptPositiveInt(parts[9]);
  if (blockedRows === 'invalid' || blockedCols === 'invalid') {
    return null;
  }
  if (blockedRows !== null && blockedRows > numRows) {
    return null;
  }
  if (blockedCols !== null && blockedCols > numCols) {
    return null;
  }

  return {
    numRows,
    numCols,
    colorScheme,
    rowMode,
    colMode,
    rowDepth,
    colDepth,
    density,
    blockedRows,
    blockedCols,
  };
}

export function formatRandomLevelParams(p: RandomLevelParams): string {
  const densityLower = (p.density ?? Density.COMMON).toLowerCase();
  const modeStr = (m: Mode, depth: number | null): string => {
    switch (m) {
      case Mode.WIDE:
        return `Wide(${depth})`;
      case Mode.BANDAGED:
        return `Bandaged (${densityLower})`;
      case Mode.ENABLER:
        return `Enabler (${densityLower})`;
      case Mode.ARROWS:
        return `Arrows (${densityLower})`;
      case Mode.LIGHTNING:
        return `Lightning (${densityLower})`;
      case Mode.DYNAMIC:
        return `Dynamic Blocking (${densityLower})`;
      case Mode.GEAR:
        return 'Gear';
      case Mode.CAROUSEL:
        return 'Carousel';
      case Mode.STATIC:
        return 'Static';
      case Mode.HEAVY:
        return `Heavy (${densityLower})`;
      case Mode.MIRROR:
        return `Mirror (${densityLower})`;
    }
  };

  const lines = [
    `Size: ${p.numRows} × ${p.numCols}`,
    `Color Scheme: ${p.colorScheme.toLowerCase()}`,
  ];

  if (p.rowMode === Mode.STATIC) {
    lines.push(`Mode: Static Cells (${p.rowDepth} × ${p.colDepth})`);
  } else if (p.colMode === null) {
    lines.push(`Mode: ${modeStr(p.rowMode, p.rowDepth)}`);
  } else {
    lines.push(
      `Modes: ${modeStr(p.rowMode, p.rowDepth)} × ${modeStr(p.colMode, p.colDepth)}`,
    );
  }

  if (p.blockedRows !== null && p.blockedCols !== null) {
    lines.push(`Blocked: ${p.blockedRows} × ${p.blockedCols}`);
  }

  return lines.join('\n');
}

function randInt(min: number, maxInclusive: number): number {
  return Math.floor(Math.random() * (maxInclusive - min + 1)) + min;
}

function randChoice<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function feelingLucky(): RandomLevelParams {
  const rowMode = randChoice(ALL_MODES);
  const colMode = COL_MODES.includes(rowMode)
    ? randChoice([Mode.WIDE, Mode.CAROUSEL, Mode.GEAR, rowMode, rowMode])
    : null;

  const colorScheme = randChoice(ALL_COLOR_SCHEMES);
  const numRows = randInt(2, maxNumRowsForScheme(colorScheme));
  const numCols = randInt(2, maxNumColsForScheme(colorScheme, rowMode));

  let rowDepth: number | null = null;
  if (rowMode === Mode.WIDE) {
    rowDepth = Math.min(randInt(1, numRows), randInt(1, numRows));
  } else if (rowMode === Mode.STATIC) {
    rowDepth = Math.min(randInt(1, numRows - 1), randInt(1, numRows - 1));
  }

  let colDepth: number | null = null;
  if (colMode === Mode.WIDE) {
    colDepth = Math.min(randInt(1, numCols), randInt(1, numCols));
  } else if (rowMode === Mode.STATIC) {
    colDepth = Math.min(randInt(1, numCols - 1), randInt(1, numCols - 1));
  }

  const density = modeHasDensity(rowMode) ? randChoice(ALL_DENSITIES) : null;
  const blockedRows =
    rowMode === Mode.STATIC ? randInt(1, Math.max(1, numRows - (rowDepth ?? 1))) : null;
  const blockedCols =
    rowMode === Mode.STATIC ? randInt(1, Math.max(1, numCols - (colDepth ?? 1))) : null;

  return {
    numRows,
    numCols,
    colorScheme,
    rowMode,
    colMode,
    rowDepth,
    colDepth,
    density,
    blockedRows,
    blockedCols,
  };
}
