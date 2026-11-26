export enum Axis {
  VERTICAL = 'V',
  HORIZONTAL = 'H',
}

export enum Direction {
  FORWARD = 'F',
  BACKWARD = 'B',
}

export interface Coord {
  row: number;
  col: number;
}

export interface Transition {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface Bounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export function boundsWidth(b: Bounds): number {
  return b.right - b.left;
}

export function boundsHeight(b: Bounds): number {
  return b.bottom - b.top;
}

export function mod(base: number, modulus: number): number {
  return ((base % modulus) + modulus) % modulus;
}

export function isNumeric(s: string): boolean {
  return /^-?\d+$/.test(s);
}

export function sameElements(b1: readonly string[], b2: readonly string[]): boolean {
  if (b1.length !== b2.length) return false;
  const counts = new Map<string, number>();
  for (const item of b1) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  for (const item of b2) {
    const c = counts.get(item);
    if (!c) return false;
    if (c === 1) {
      counts.delete(item);
    } else {
      counts.set(item, c - 1);
    }
  }
  return counts.size === 0;
}

export function opposite(direction: Direction): Direction {
  return direction === Direction.FORWARD
    ? Direction.BACKWARD
    : Direction.FORWARD;
}
