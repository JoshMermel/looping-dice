import { validatorHelpText } from '../../data/strings';
import { GameBoard } from '../board';
import { GameplayParams } from '../gameSession';
import {
  BandagedMoveEffect,
  BasicMoveEffect,
  CarouselMoveEffect,
  GearMoveEffect,
  LightningMoveEffect,
  MoveEffect,
  WideMoveEffect,
  makeMoveEffectMetadata,
  makeWideMoveEffectMetadata,
} from '../moveEffects';
import { MoveFactory } from '../moveFactory';
import { LegalMove, Move, isLegalMove } from '../moves';
import { Axis, Direction } from '../types';
import {
  ArrowsValidator,
  DynamicBlockingValidator,
  EnablerValidator,
  MoveValidator,
  StaticCellsValidator,
} from '../validators';
import { addBonds } from './bandaged';
import {
  ColorScheme,
  Density,
  Mode,
  RandomLevelParams,
  serializeRandomLevelParams,
} from './params';
import { Rng, createRng, generateSeed } from './prng';

function shuffled<T>(items: readonly T[], rng: Rng): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function randInt(min: number, maxExclusive: number, rng: Rng): number {
  return Math.floor(rng() * (maxExclusive - min)) + min;
}

function range(start: number, endExclusive: number): number[] {
  const out: number[] = [];
  for (let i = start; i < endExclusive; i++) out.push(i);
  return out;
}

function blackToGold(i: number): number {
  return i % 6 === 4 ? i + 1 : i;
}

function fromRandomMoveEffect(
  mode: Mode,
  depth: number | null,
  axis: Axis,
): MoveEffect {
  switch (mode) {
    case Mode.GEAR:
      return new GearMoveEffect(axis, makeMoveEffectMetadata('GEAR', axis));
    case Mode.CAROUSEL:
      return new CarouselMoveEffect(axis, makeMoveEffectMetadata('CAROUSEL', axis));
    case Mode.LIGHTNING:
      return new LightningMoveEffect(axis, makeMoveEffectMetadata('LIGHTNING', axis));
    case Mode.BANDAGED:
      return new BandagedMoveEffect(axis, makeMoveEffectMetadata('BANDAGED', axis));
    case Mode.STATIC:
    case Mode.WIDE: {
      const d = depth ?? 1;
      return new WideMoveEffect(axis, d, makeWideMoveEffectMetadata(d, axis));
    }
    default:
      return new BasicMoveEffect(axis, makeMoveEffectMetadata('BASIC', axis));
  }
}

function fromRandomValidator(mode: Mode): MoveValidator {
  switch (mode) {
    case Mode.ARROWS:
      return new ArrowsValidator((theme) => validatorHelpText('ARROWS', theme));
    case Mode.DYNAMIC:
      return new DynamicBlockingValidator((theme) => validatorHelpText('DYNAMIC', theme));
    case Mode.ENABLER:
      return new EnablerValidator((theme) => validatorHelpText('ENABLER', theme));
    case Mode.STATIC:
      return new StaticCellsValidator((theme) => validatorHelpText('STATIC', theme));
    default:
      return new MoveValidator('');
  }
}

export function generateBicolorGoal(
  numRows: number,
  numCols: number,
  rng: Rng = Math.random,
): number[] {
  const colors = shuffled([0, 1, 2, 3], rng);
  const total = numRows * numCols;
  if (numCols % 2 === 0) {
    return Array.from({ length: total }, (_, idx) =>
      idx % numCols < numCols / 2 ? colors[0] : colors[1],
    );
  }
  return Array.from({ length: total }, (_, idx) =>
    idx < Math.floor(total / 2) ? colors[0] : colors[1],
  );
}

export function generateSpeckledGoal(
  numRows: number,
  numCols: number,
  indicesToAvoid: Set<number>,
  rng: Rng = Math.random,
): number[] {
  const colors = shuffled([0, 1, 2, 3], rng);
  const background = colors.shift()!;
  const total = numRows * numCols;
  const board = Array.from({ length: total }, () => background);

  const candidates = shuffled(
    range(0, total).filter((idx) => !indicesToAvoid.has(idx)),
    rng,
  );
  const count = Math.floor(Math.sqrt(total));
  for (const idx of candidates.slice(0, count)) {
    board[idx] = colors[randInt(0, colors.length, rng)];
  }
  return board;
}

export function generateUniqueGoal(numRows: number, numCols: number): number[] {
  const out: number[] = [];
  for (let i = 0; i <= 35; i++) {
    if (i < numRows * 6 && i % 6 < numCols) {
      out.push(i);
    }
  }
  return out;
}

export function generateColumnsGoal(numRows: number, numCols: number): number[] {
  const out: number[] = [];
  for (let i = 0; i <= 47; i++) {
    if (i < numRows * 6 && i % 6 < numCols) {
      out.push(i % 6);
    }
  }
  return out;
}

function generateBasicGoal(
  numRows: number,
  numCols: number,
  scheme: ColorScheme,
  rng: Rng,
): number[] {
  switch (scheme) {
    case ColorScheme.BICOLOR:
      return generateBicolorGoal(numRows, numCols, rng);
    case ColorScheme.SPECKLED:
      return generateSpeckledGoal(numRows, numCols, new Set(), rng);
    case ColorScheme.COLUMNS:
      return generateColumnsGoal(numRows, numCols);
    case ColorScheme.UNIQUE:
      return generateUniqueGoal(numRows, numCols);
  }
}

function generateEnablerGoal(
  numRows: number,
  numCols: number,
  scheme: ColorScheme,
  density: Density,
  rng: Rng,
): string[] {
  const total = numRows * numCols;
  let enablerIndices: Set<number>;
  if (density === Density.RARE) {
    enablerIndices = new Set([0]);
  } else if (density === Density.COMMON) {
    enablerIndices = new Set(
      shuffled(range(1, total), rng).slice(0, Math.max(2, Math.floor(total / 8))),
    );
  } else {
    enablerIndices = new Set(
      shuffled(range(1, total), rng).slice(0, Math.max(3, Math.floor(total / 4))),
    );
  }

  const base =
    scheme === ColorScheme.SPECKLED
      ? generateSpeckledGoal(numRows, numCols, enablerIndices, rng)
      : generateBasicGoal(numRows, numCols, scheme, rng);

  const goal = base.map(String);
  for (const idx of enablerIndices) {
    goal[idx] = 'E';
  }
  return goal;
}

function generateDynamicBlockingGoal(
  numRows: number,
  numCols: number,
  scheme: ColorScheme,
  density: Density,
  rng: Rng,
): string[] {
  const total = numRows * numCols;
  const count =
    density === Density.RARE
      ? Math.floor(total / 6) + 1
      : density === Density.COMMON
        ? Math.floor(total / 2)
        : Math.floor((2 * total) / 3);

  const fixedIndices = shuffled(range(1, total), rng).slice(0, count);

  let board: string[];
  if (scheme === ColorScheme.BICOLOR || scheme === ColorScheme.SPECKLED) {
    const color = String(randInt(0, 4, rng));
    board = Array.from({ length: total }, () => color);
  } else {
    board = generateBasicGoal(numRows, numCols, scheme, rng).map((v) =>
      String(blackToGold(v)),
    );
  }

  const modulus =
    scheme === ColorScheme.SPECKLED || scheme === ColorScheme.UNIQUE ? 6 : 1;

  let pips = 0;
  for (const idx of fixedIndices) {
    board[idx] = `F ${pips + 1}`;
    pips = (pips + 1) % modulus;
  }
  return board;
}

function generateArrowsGoal(
  numRows: number,
  numCols: number,
  scheme: ColorScheme,
  density: Density,
  rng: Rng,
): string[] {
  const total = numRows * numCols;
  const count =
    1 +
    (density === Density.RARE
      ? Math.floor(total / 6)
      : density === Density.COMMON
        ? Math.floor(total / 4)
        : Math.floor(total / 3));

  const indices = new Set(shuffled(range(1, total), rng).slice(0, count));
  return generateBasicGoal(numRows, numCols, scheme, rng).map((val, idx) => {
    if (!indices.has(idx)) return String(val);
    const prefix = rng() < 0.5 ? 'H ' : 'V ';
    return `${prefix}${val % 6}`;
  });
}

function generateLightningGoal(
  numRows: number,
  numCols: number,
  scheme: ColorScheme,
  density: Density,
  rng: Rng,
): string[] {
  const total = numRows * numCols;
  const count =
    1 +
    (density === Density.RARE
      ? 1
      : density === Density.COMMON
        ? Math.floor(total / 8)
        : Math.floor(total / 4));

  const indices = new Set(shuffled(range(1, total), rng).slice(0, count));
  return generateBasicGoal(numRows, numCols, scheme, rng).map((val, idx) =>
    indices.has(idx) ? `B ${val % 6}` : String(val),
  );
}

export function partitionAxis(
  size: number,
  numBlocked: number,
  depth: number,
  rng: Rng = Math.random,
): Set<number> {
  const maxNumPartitions = Math.floor((size - numBlocked) / depth);
  if (maxNumPartitions < 1) {
    return new Set(range(0, numBlocked));
  }
  const numPartitions = Math.min(numBlocked, randInt(1, maxNumPartitions + 1, rng));
  const lanes = Array.from({ length: numBlocked }, (_, i) =>
    i < numPartitions ? depth : 0,
  );

  const extra = size - numPartitions * depth - numBlocked;
  for (let i = 0; i < extra; i++) {
    lanes[randInt(0, numPartitions, rng)] += 1;
  }
  const shuffledLanes = shuffled(lanes, rng);

  const ret = Array.from({ length: numBlocked }, () => randInt(0, size, rng));
  for (let i = 1; i < numBlocked; i++) {
    ret[i] = (ret[i - 1] + shuffledLanes[i] + 1) % size;
  }
  return new Set(ret);
}

function generateStaticCellGoal(
  numRows: number,
  numCols: number,
  scheme: ColorScheme,
  rowDepth: number,
  colDepth: number,
  numBlockedRows: number,
  numBlockedCols: number,
  rng: Rng,
): string[] {
  const blockedRows = partitionAxis(numRows, numBlockedRows, rowDepth, rng);
  const blockedCols = partitionAxis(numCols, numBlockedCols, colDepth, rng);
  const blocked = new Set<number>();
  for (let idx = 0; idx < numRows * numCols; idx++) {
    if (blockedRows.has(Math.floor(idx / numCols)) && blockedCols.has(idx % numCols)) {
      blocked.add(idx);
    }
  }

  const base =
    scheme === ColorScheme.SPECKLED
      ? generateSpeckledGoal(numRows, numCols, blocked, rng)
      : generateBasicGoal(numRows, numCols, scheme, rng).map(blackToGold);

  const ret = base.map(String);
  for (const idx of blocked) {
    ret[idx] = 'F 0';
  }
  return ret;
}

function generateBandagedGoal(
  numRows: number,
  numCols: number,
  scheme: ColorScheme,
  density: Density,
  rng: Rng,
): string[] {
  if (scheme !== ColorScheme.SPECKLED) {
    const goal = generateBasicGoal(numRows, numCols, scheme, rng).map(blackToGold);
    return addBonds(numRows, numCols, goal, density, rng);
  }

  const colors = shuffled([0, 1, 2, 3], rng);
  const background = colors.shift()!;
  const total = numRows * numCols;
  const board = addBonds(
    numRows,
    numCols,
    Array.from({ length: total }, () => background),
    density,
    rng,
  );

  const bonded = new Set<number>();
  board.forEach((cell, idx) => {
    if (/[UDLR]/.test(cell)) bonded.add(idx);
  });

  const candidates = shuffled(
    range(0, total).filter((idx) => !bonded.has(idx)),
    rng,
  );
  const count = Math.floor(Math.sqrt(total));
  for (const idx of candidates.slice(0, count)) {
    board[idx] = String(colors[randInt(0, colors.length, rng)]);
  }
  return board;
}

function uniqueLegalMoves(board: GameBoard, factory: MoveFactory): LegalMove[] {
  const candidates: Move[] = [];
  for (let r = 0; r < board.numRows; r++) {
    candidates.push(factory.makeMove(Axis.HORIZONTAL, Direction.FORWARD, r, board));
    candidates.push(factory.makeMove(Axis.HORIZONTAL, Direction.BACKWARD, r, board));
  }
  for (let c = 0; c < board.numCols; c++) {
    candidates.push(factory.makeMove(Axis.VERTICAL, Direction.FORWARD, c, board));
    candidates.push(factory.makeMove(Axis.VERTICAL, Direction.BACKWARD, c, board));
  }

  const uniqueLegal = new Map<string, LegalMove>();
  for (const m of candidates) {
    if (isLegalMove(m)) {
      uniqueLegal.set(m.toString(), m);
    }
  }
  return [...uniqueLegal.values()];
}

export function effectiveLegalMoves(
  board: GameBoard,
  factory: MoveFactory,
): LegalMove[] {
  return uniqueLegalMoves(board, factory).filter((m) => {
    const next = board.copy();
    m.animateProgress(1.0, next);
    m.finalize(next);
    return !next.equals(board);
  });
}

function randomLegalMove(
  board: GameBoard,
  factory: MoveFactory,
  rng: Rng,
): LegalMove | null {
  const legalList = uniqueLegalMoves(board, factory);
  if (legalList.length === 0) return null;
  return legalList[randInt(0, legalList.length, rng)];
}

export function scrambleBoard(
  solved: readonly string[],
  factory: MoveFactory,
  numRows: number,
  numCols: number,
  steps = 2001,
  rng: Rng = Math.random,
): string[] {
  const board = GameBoard.fromStrings(numRows, numCols, solved);
  const solvedBoard = GameBoard.fromStrings(numRows, numCols, solved);
  if (effectiveLegalMoves(solvedBoard, factory).length === 0) {
    return board.toArray();
  }
  for (let i = 0; i < steps; i++) {
    const move = randomLegalMove(board, factory, rng);
    if (!move) break;
    move.animateProgress(1.0, board);
    move.finalize(board);
  }
  // Avoid dealing an already-solved puzzle on small boards (e.g. 2x2 bicolor).
  // Filter to moves that change the board so no-op moves can't leave it solved.
  if (board.equals(solvedBoard)) {
    const effective = effectiveLegalMoves(board, factory);
    if (effective.length > 0) {
      const move = effective[randInt(0, effective.length, rng)];
      move.animateProgress(1.0, board);
      move.finalize(board);
    }
  }
  return board.toArray();
}

export function infinityLevelId(options: RandomLevelParams, seed?: string): string {
  const base = `∞${serializeRandomLevelParams(options)}`;
  return seed ? `${base}@${seed}` : base;
}

function generateGoalForOptions(options: RandomLevelParams, rng: Rng): string[] {
  const density = options.density ?? Density.COMMON;
  switch (options.rowMode) {
    case Mode.ENABLER:
      return generateEnablerGoal(
        options.numRows,
        options.numCols,
        options.colorScheme,
        density,
        rng,
      );
    case Mode.DYNAMIC:
      return generateDynamicBlockingGoal(
        options.numRows,
        options.numCols,
        options.colorScheme,
        density,
        rng,
      );
    case Mode.STATIC:
      return generateStaticCellGoal(
        options.numRows,
        options.numCols,
        options.colorScheme,
        options.rowDepth ?? 1,
        options.colDepth ?? 1,
        options.blockedRows ?? 1,
        options.blockedCols ?? 1,
        rng,
      );
    case Mode.ARROWS:
      return generateArrowsGoal(
        options.numRows,
        options.numCols,
        options.colorScheme,
        density,
        rng,
      );
    case Mode.LIGHTNING:
      return generateLightningGoal(
        options.numRows,
        options.numCols,
        options.colorScheme,
        density,
        rng,
      );
    case Mode.BANDAGED:
      return generateBandagedGoal(
        options.numRows,
        options.numCols,
        options.colorScheme,
        density,
        rng,
      );
    default:
      return generateBasicGoal(
        options.numRows,
        options.numCols,
        options.colorScheme,
        rng,
      ).map(String);
  }
}

export function generateRandomLevel(
  options: RandomLevelParams,
  seed?: string,
  savedInitial?: string[],
  savedGoal?: string[],
): GameplayParams {
  const effectiveSeed = seed || generateSeed();
  const rng = createRng(effectiveSeed);

  const rowEffect = fromRandomMoveEffect(
    options.rowMode,
    options.rowDepth,
    Axis.HORIZONTAL,
  );
  const colEffect = fromRandomMoveEffect(
    options.colMode ?? options.rowMode,
    options.colDepth,
    Axis.VERTICAL,
  );
  const validator = fromRandomValidator(options.rowMode);
  const factory = new MoveFactory(rowEffect, colEffect, validator);
  const id = infinityLevelId(options, effectiveSeed);

  if (savedInitial && savedGoal) {
    return {
      id,
      displayId: '∞',
      numRows: options.numRows,
      numCols: options.numCols,
      moveFactory: factory,
      initial: savedInitial,
      goal: savedGoal,
      tutorialText: '',
      fourStar: 1_000_000,
      threeStar: 1_000_000,
      twoStar: 1_000_000,
      next: null,
    };
  }

  let goal = generateGoalForOptions(options, rng);
  let initial = scrambleBoard(goal, factory, options.numRows, options.numCols, 2001, rng);

  // If the generated goal had no moves that change the board (e.g. 2x2 Lightning/Arrows),
  // deterministically derive a retry seed so other seeds keep producing identical boards.
  for (let attempt = 1; attempt <= 64; attempt++) {
    const initialBoard = GameBoard.fromStrings(options.numRows, options.numCols, initial);
    const goalBoard = GameBoard.fromStrings(options.numRows, options.numCols, goal);
    if (!initialBoard.equals(goalBoard) && effectiveLegalMoves(initialBoard, factory).length > 0) {
      break;
    }
    const retryRng = createRng(`${effectiveSeed}#retry${attempt}`);
    goal = generateGoalForOptions(options, retryRng);
    initial = scrambleBoard(goal, factory, options.numRows, options.numCols, 2001, retryRng);
  }

  return {
    id,
    displayId: '∞',
    numRows: options.numRows,
    numCols: options.numCols,
    moveFactory: factory,
    initial,
    goal,
    tutorialText: '',
    fourStar: 1_000_000,
    threeStar: 1_000_000,
    twoStar: 1_000_000,
    next: null,
  };
}
