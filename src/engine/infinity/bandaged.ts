import { Density } from './params';
import { Rng } from './prng';

// [numHDomino, numVDomino, numSquare, numHTriple, numVTriple]
type SigTuple = [number, number, number, number, number];

interface BondSignature {
  numHDomino: number;
  numVDomino: number;
  numSquare: number;
  numHTriple: number;
  numVTriple: number;
}

function toSig(t: SigTuple): BondSignature {
  return {
    numHDomino: t[0],
    numVDomino: t[1],
    numSquare: t[2],
    numHTriple: t[3],
    numVTriple: t[4],
  };
}

function transposeSig(s: BondSignature): BondSignature {
  return {
    numHDomino: s.numVDomino,
    numVDomino: s.numHDomino,
    numSquare: s.numSquare,
    numHTriple: s.numVTriple,
    numVTriple: s.numHTriple,
  };
}

const RARE_SIGNATURES: Record<string, SigTuple[]> = {
  '2x2': [[0, 1, 0, 0, 0]],
  '3x2': [[0, 1, 0, 0, 0]],
  '3x3': [[1, 0, 0, 0, 0]],
  '4x2': [[0, 1, 0, 0, 0]],
  '4x3': [[2, 0, 0, 0, 0], [0, 2, 0, 0, 0]],
  '4x4': [[1, 1, 0, 0, 0], [1, 0, 1, 0, 0], [0, 1, 0, 1, 0]],
  '5x2': [[0, 2, 0, 0, 0], [0, 0, 0, 0, 1]],
  '5x3': [[1, 2, 0, 0, 0], [0, 0, 1, 0, 1], [0, 3, 0, 0, 0]],
  '5x4': [[2, 0, 0, 0, 1], [0, 2, 0, 1, 0], [0, 1, 1, 1, 0]],
  '5x5': [[1, 0, 0, 1, 1], [0, 0, 2, 0, 0], [1, 2, 0, 0, 1]],
  '6x2': [[0, 1, 0, 0, 1], [0, 2, 0, 0, 0]],
  '6x3': [[1, 1, 0, 0, 1], [0, 2, 1, 0, 0]],
  '6x4': [[2, 1, 0, 0, 1], [2, 2, 0, 0, 0], [0, 0, 0, 2, 1]],
  '6x5': [[2, 0, 1, 0, 1], [0, 2, 0, 1, 1], [0, 0, 2, 1, 0]],
  '6x6': [[0, 0, 0, 2, 2], [0, 0, 3, 0, 0], [1, 1, 0, 1, 1]],
  '7x2': [[0, 1, 0, 0, 1], [0, 3, 0, 0, 0]],
  '7x3': [[0, 1, 0, 0, 2], [0, 4, 0, 0, 0], [1, 1, 1, 0, 0]],
  '7x4': [[2, 1, 1, 0, 0], [0, 0, 2, 0, 1], [0, 0, 0, 1, 2]],
  '7x5': [[2, 1, 0, 0, 1], [1, 0, 2, 1, 0], [0, 0, 0, 2, 2]],
  '7x6': [[1, 0, 0, 0, 3], [2, 1, 1, 0, 0], [0, 2, 1, 1, 0]],
  '7x7': [[0, 0, 0, 0, 3], [0, 0, 2, 1, 1], [3, 1, 0, 0, 0]],
  '8x2': [[0, 2, 0, 0, 1], [0, 0, 0, 0, 2]],
  '8x3': [[1, 0, 1, 0, 1], [0, 2, 0, 0, 2]],
  '8x4': [[2, 1, 1, 0, 0], [0, 2, 1, 0, 1], [0, 2, 0, 0, 2]],
  '8x5': [[0, 1, 0, 1, 2], [0, 3, 1, 0, 0]],
  '8x6': [[0, 2, 0, 1, 1], [0, 1, 3, 0, 0], [4, 0, 0, 0, 0]],
  '8x7': [[0, 0, 0, 4, 0], [0, 0, 2, 1, 1], [3, 2, 0, 0, 0]],
  '8x8': [[0, 0, 2, 2, 1], [1, 1, 1, 1, 1], [1, 1, 0, 1, 2]],
};

const COMMON_SIGNATURES: Record<string, SigTuple[]> = {
  '2x2': [[1, 0, 0, 0, 0]],
  '3x2': [[0, 1, 0, 0, 0]],
  '3x3': [[0, 0, 1, 0, 0]],
  '4x2': [[0, 0, 0, 0, 1]],
  '4x3': [[1, 0, 0, 0, 1], [0, 1, 1, 0, 0]],
  '4x4': [[1, 1, 0, 1, 0], [1, 2, 0, 0, 0], [1, 0, 1, 0, 1]],
  '5x2': [[0, 1, 0, 0, 1], [0, 3, 0, 0, 0]],
  '5x3': [[2, 2, 0, 0, 0], [0, 4, 0, 0, 0], [1, 1, 0, 0, 1]],
  '5x4': [[2, 1, 1, 0, 0], [0, 0, 1, 1, 1], [2, 0, 0, 0, 2]],
  '5x5': [[2, 0, 0, 1, 1], [0, 3, 1, 1, 0], [3, 2, 0, 0, 0]],
  '6x2': [[0, 2, 0, 0, 1], [0, 0, 0, 0, 2]],
  '6x3': [[1, 1, 1, 0, 1], [1, 2, 0, 0, 1]],
  '6x4': [[1, 0, 2, 0, 1], [2, 2, 0, 0, 1]],
  '6x5': [[1, 0, 1, 1, 1], [2, 2, 1, 0, 0]],
  '6x6': [[1, 1, 1, 1, 1], [3, 3, 0, 0, 0]],
  '7x2': [[0, 2, 0, 0, 1], [0, 0, 0, 0, 2]],
  '7x3': [[2, 0, 1, 0, 1], [1, 3, 0, 0, 1]],
  '7x4': [[0, 0, 1, 1, 2], [1, 2, 1, 1, 0], [2, 0, 1, 0, 1]],
  '7x5': [[2, 1, 1, 1, 1], [1, 1, 1, 2, 0], [3, 4, 0, 0, 0], [2, 0, 2, 0, 2]],
  '7x6': [[0, 0, 0, 3, 2], [3, 3, 1, 0, 0]],
  '7x7': [[0, 0, 0, 3, 3], [0, 2, 1, 2, 1], [1, 1, 2, 1, 1]],
  '8x2': [[0, 1, 0, 0, 2], [0, 4, 0, 0, 0]],
  '8x3': [[1, 2, 1, 0, 1], [0, 1, 0, 0, 3], [0, 2, 2, 0, 0]],
  '8x4': [[1, 1, 1, 1, 1], [0, 3, 0, 2, 0], [3, 0, 1, 0, 1]],
  '8x5': [[1, 2, 1, 1, 1], [0, 2, 0, 1, 3], [0, 3, 3, 0, 0]],
  '8x6': [[1, 1, 2, 1, 1], [1, 1, 3, 0, 0], [3, 0, 0, 4, 0]],
  '8x7': [[0, 0, 1, 3, 3], [3, 0, 0, 4, 0], [3, 2, 2, 0, 0]],
  '8x8': [[1, 2, 0, 3, 2], [2, 2, 3, 0, 0], [1, 3, 1, 1, 1]],
};

const FREQUENT_SIGNATURES: Record<string, SigTuple[]> = {
  '2x2': [[1, 0, 0, 0, 0]],
  '3x2': [[0, 2, 0, 0, 0]],
  '3x3': [[1, 1, 0, 0, 0]],
  '4x2': [[0, 2, 0, 0, 0], [0, 1, 0, 0, 1]],
  '4x3': [[0, 3, 0, 0, 0], [2, 0, 0, 0, 1]],
  '4x4': [[0, 0, 2, 0, 0], [2, 2, 0, 0, 0], [1, 0, 0, 1, 1]],
  '5x2': [[0, 2, 0, 0, 1], [0, 0, 0, 0, 2]],
  '5x3': [[1, 2, 0, 0, 1], [0, 1, 1, 0, 1]],
  '5x4': [[0, 2, 1, 1, 0], [2, 1, 0, 0, 2], [0, 1, 2, 0, 1]],
  '5x5': [[1, 2, 1, 1, 0], [0, 0, 2, 1, 1], [0, 0, 3, 0, 0]],
  '6x2': [[0, 1, 0, 0, 2], [0, 4, 0, 0, 0]],
  '6x3': [[0, 2, 2, 0, 0], [1, 3, 0, 0, 1]],
  '6x4': [[3, 2, 1, 0, 0], [0, 0, 3, 0, 0]],
  '6x5': [[2, 1, 1, 1, 1], [3, 3, 0, 0, 1], [1, 0, 2, 0, 2]],
  '6x6': [[0, 0, 5, 0, 0], [2, 0, 2, 0, 2], [0, 3, 0, 3, 0]],
  '7x2': [[0, 2, 0, 0, 2], [0, 4, 0, 0, 1]],
  '7x3': [[0, 1, 0, 0, 3], [0, 4, 1, 0, 0], [1, 1, 1, 0, 1]],
  '7x4': [[4, 2, 1, 0, 0], [1, 0, 3, 0, 0]],
  '7x5': [[2, 2, 1, 1, 1], [3, 3, 0, 1, 0], [1, 0, 3, 0, 2], [0, 0, 2, 3, 0]],
  '7x6': [[1, 0, 3, 2, 0], [2, 2, 1, 1, 1]],
  '7x7': [[1, 0, 3, 3, 0], [3, 1, 0, 1, 1], [1, 2, 2, 1, 1], [0, 0, 2, 2, 2], [0, 0, 3, 1, 1]],
  '8x2': [[0, 3, 0, 0, 2], [0, 4, 0, 0, 1], [0, 5, 0, 0, 0]],
  '8x3': [[2, 2, 0, 0, 1], [0, 1, 1, 0, 2], [0, 7, 0, 0, 0], [0, 0, 1, 0, 3]],
  '8x4': [[2, 2, 2, 0, 0], [0, 3, 0, 0, 3], [0, 1, 0, 2, 2], [3, 4, 0, 0, 0], [2, 1, 3, 0, 0]],
  '8x5': [[4, 3, 1, 0, 0], [0, 0, 2, 2, 2], [4, 0, 0, 3, 0], [0, 4, 0, 3, 0]],
  '8x6': [[0, 0, 6, 0, 0], [1, 1, 1, 2, 2], [2, 2, 0, 0, 3]],
  '8x7': [[0, 0, 2, 3, 3], [0, 0, 4, 1, 1], [3, 3, 1, 1, 1]],
  '8x8': [[0, 0, 8, 0, 0], [0, 0, 4, 2, 2], [3, 3, 3, 0, 0], [2, 2, 2, 2, 2]],
};

const ALL_SIGNATURES: Record<Density, Record<string, SigTuple[]>> = {
  [Density.RARE]: RARE_SIGNATURES,
  [Density.COMMON]: COMMON_SIGNATURES,
  [Density.FREQUENT]: FREQUENT_SIGNATURES,
};

type BondGrid = string[][];

function pickRandom<T>(items: T[], rng: Rng): T {
  return items[Math.floor(rng() * items.length)];
}

function pickPosition(
  bondGrid: BondGrid,
  occupiedCells: Array<[number, number]>,
  rng: Rng,
): [number, number] | null {
  const numRows = bondGrid.length;
  const numCols = bondGrid[0].length;

  const noWrap: Array<[number, number]> = [];
  const wrapped: Array<[number, number]> = [];

  for (let row = 0; row < numRows; row++) {
    for (let col = 0; col < numCols; col++) {
      let fitsNoWrap = true;
      let fitsWrapped = true;
      for (const [dr, dc] of occupiedCells) {
        if (row + dr >= numRows || col + dc >= numCols || bondGrid[row + dr][col + dc] !== '') {
          fitsNoWrap = false;
        }
        if (bondGrid[(row + dr) % numRows][(col + dc) % numCols] !== '') {
          fitsWrapped = false;
        }
      }
      if (fitsNoWrap) noWrap.push([row, col]);
      if (fitsWrapped) wrapped.push([row, col]);
    }
  }

  if (noWrap.length > 0) return pickRandom(noWrap, rng);
  if (wrapped.length > 0) return pickRandom(wrapped, rng);
  return null;
}

function placeHDomino(bondGrid: BondGrid, rng: Rng): void {
  const pos = pickPosition(bondGrid, [[0, 0], [0, 1]], rng);
  if (!pos) return;
  const [row, col] = pos;
  const dstCol = (col + 1) % bondGrid[0].length;
  bondGrid[row][col] = 'R';
  bondGrid[row][dstCol] = 'L';
}

function placeVDomino(bondGrid: BondGrid, rng: Rng): void {
  const pos = pickPosition(bondGrid, [[0, 0], [1, 0]], rng);
  if (!pos) return;
  const [row, col] = pos;
  const dstRow = (row + 1) % bondGrid.length;
  bondGrid[row][col] = 'D';
  bondGrid[dstRow][col] = 'U';
}

function placeSquare(bondGrid: BondGrid, rng: Rng): void {
  const pos = pickPosition(bondGrid, [[0, 0], [1, 0], [0, 1], [1, 1]], rng);
  if (!pos) return;
  const [row, col] = pos;
  const dstRow = (row + 1) % bondGrid.length;
  const dstCol = (col + 1) % bondGrid[0].length;
  bondGrid[row][col] = 'D R';
  bondGrid[dstRow][col] = 'U R';
  bondGrid[row][dstCol] = 'D L';
  bondGrid[dstRow][dstCol] = 'U L';
}

function placeHTriple(bondGrid: BondGrid, rng: Rng): void {
  const pos = pickPosition(bondGrid, [[0, 0], [0, 1], [0, 2]], rng);
  if (!pos) return;
  const [row, col] = pos;
  const numCols = bondGrid[0].length;
  const dstCol = (col + 1) % numCols;
  const dstCol2 = (dstCol + 1) % numCols;
  bondGrid[row][col] = 'R';
  bondGrid[row][dstCol] = 'R L';
  bondGrid[row][dstCol2] = 'L';
}

function placeVTriple(bondGrid: BondGrid, rng: Rng): void {
  const pos = pickPosition(bondGrid, [[0, 0], [1, 0], [2, 0]], rng);
  if (!pos) return;
  const [row, col] = pos;
  const numRows = bondGrid.length;
  const dstRow = (row + 1) % numRows;
  const dstRow2 = (dstRow + 1) % numRows;
  bondGrid[row][col] = 'D';
  bondGrid[dstRow][col] = 'U D';
  bondGrid[dstRow2][col] = 'U';
}

export function addBonds(
  numRows: number,
  numCols: number,
  board: number[],
  density: Density,
  rng: Rng = Math.random,
): string[] {
  const bondGrid: BondGrid = Array.from({ length: numRows }, () =>
    Array.from({ length: numCols }, () => ''),
  );
  const sigMap = ALL_SIGNATURES[density];
  const directKey = `${numRows}x${numCols}`;
  const transposedKey = `${numCols}x${numRows}`;

  let sig: BondSignature;
  if (sigMap[directKey]) {
    sig = toSig(pickRandom(sigMap[directKey], rng));
  } else if (sigMap[transposedKey]) {
    sig = transposeSig(toSig(pickRandom(sigMap[transposedKey], rng)));
  } else {
    sig = { numHDomino: 0, numVDomino: 0, numSquare: 0, numHTriple: 0, numVTriple: 0 };
  }

  for (let i = 0; i < sig.numHTriple; i++) placeHTriple(bondGrid, rng);
  for (let i = 0; i < sig.numVTriple; i++) placeVTriple(bondGrid, rng);
  for (let i = 0; i < sig.numSquare; i++) placeSquare(bondGrid, rng);
  for (let i = 0; i < sig.numHDomino; i++) placeHDomino(bondGrid, rng);
  for (let i = 0; i < sig.numVDomino; i++) placeVDomino(bondGrid, rng);

  const flatBonds = bondGrid.flat();
  return board.map((cellVal, idx) => {
    const bond = flatBonds[idx];
    return bond ? `${bond} ${cellVal % 6}` : String(cellVal);
  });
}
