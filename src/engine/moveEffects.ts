import { MOVE_EFFECT_HELP, wideMoveEffectHelp } from '../data/strings';
import { GameBoard } from './board';
import {
  BasicMove,
  CarouselMove,
  GearMove,
  LegalMove,
  LightningMove,
  MirrorMove,
  PillarMove,
  WideMove,
} from './moves';
import { Axis, Direction, mod } from './types';

interface MoveEffectMetadata {
  singleAxisHelpText: string;
  combinedHelpText: string;
}

export abstract class MoveEffect {
  abstract readonly effectKey: string;
  protected readonly axis: Axis;
  protected readonly metadata: MoveEffectMetadata;

  constructor(
    axis: Axis,
    metadata: MoveEffectMetadata = { singleAxisHelpText: '', combinedHelpText: '' },
  ) {
    this.axis = axis;
    this.metadata = metadata;
  }

  abstract makeMove(direction: Direction, offset: number, board: GameBoard): LegalMove;

  helpText(): string {
    return this.metadata.singleAxisHelpText;
  }

  helpTextWhenSame(): string {
    return this.metadata.combinedHelpText;
  }

  sameKindAs(other: MoveEffect): boolean {
    return this.effectKey === other.effectKey;
  }
}

export class BasicMoveEffect extends MoveEffect {
  readonly effectKey = 'BASIC';

  makeMove(direction: Direction, offset: number, board: GameBoard): LegalMove {
    return new BasicMove(this.axis, direction, offset, board.numRows, board.numCols);
  }
}

export class WideMoveEffect extends MoveEffect {
  readonly effectKey: string;
  readonly depth: number;

  constructor(axis: Axis, depth: number, metadata?: MoveEffectMetadata) {
    super(axis, metadata);
    this.depth = depth;
    this.effectKey = `WIDE:${depth}`;
  }

  makeMove(direction: Direction, offset: number, board: GameBoard): LegalMove {
    return new WideMove(this.axis, direction, offset, board.numRows, board.numCols, this.depth);
  }
}

export class GearMoveEffect extends MoveEffect {
  readonly effectKey = 'GEAR';

  makeMove(direction: Direction, offset: number, board: GameBoard): LegalMove {
    return new GearMove(this.axis, direction, offset, board.numRows, board.numCols);
  }
}

export class CarouselMoveEffect extends MoveEffect {
  readonly effectKey = 'CAROUSEL';

  makeMove(direction: Direction, offset: number, board: GameBoard): LegalMove {
    return new CarouselMove(this.axis, direction, offset, board.numRows, board.numCols);
  }
}

export class LightningMoveEffect extends MoveEffect {
  readonly effectKey = 'LIGHTNING';

  makeMove(direction: Direction, offset: number, board: GameBoard): LegalMove {
    if (
      (this.axis === Axis.HORIZONTAL && board.rowContainsLightning(offset)) ||
      (this.axis === Axis.VERTICAL && board.colContainsLightning(offset))
    ) {
      return new LightningMove(this.axis, direction, offset, board.numRows, board.numCols);
    }
    return new BasicMove(this.axis, direction, offset, board.numRows, board.numCols);
  }
}

export class MirrorMoveEffect extends MoveEffect {
  readonly effectKey = 'MIRROR';

  makeMove(direction: Direction, offset: number, board: GameBoard): LegalMove {
    if (
      (this.axis === Axis.HORIZONTAL && board.rowContainsMirror(offset)) ||
      (this.axis === Axis.VERTICAL && board.colContainsMirror(offset))
    ) {
      return new MirrorMove(this.axis, direction, offset, board.numRows, board.numCols);
    }
    return new BasicMove(this.axis, direction, offset, board.numRows, board.numCols);
  }
}

export class PillarMoveEffect extends MoveEffect {
  readonly effectKey = 'PILLAR';

  makeMove(direction: Direction, offset: number, board: GameBoard): LegalMove {
    const laneLen = this.axis === Axis.HORIZONTAL ? board.numCols : board.numRows;
    const freeIndices: number[] = [];
    for (let i = 0; i < laneLen; i++) {
      const cell =
        this.axis === Axis.HORIZONTAL
          ? board.getCell(offset, i)
          : board.getCell(i, offset);
      if (!cell.isPillar()) {
        freeIndices.push(i);
      }
    }
    if (freeIndices.length === laneLen) {
      return new BasicMove(this.axis, direction, offset, board.numRows, board.numCols);
    }
    return new PillarMove(
      this.axis,
      direction,
      offset,
      board.numRows,
      board.numCols,
      freeIndices,
    );
  }
}

export class BandagedMoveEffect extends MoveEffect {
  readonly effectKey = 'BANDAGED';

  makeMove(direction: Direction, offset: number, board: GameBoard): LegalMove {
    const [resolvedOffset, depth] = this.applyToBoard(offset, board);
    return new WideMove(
      this.axis,
      direction,
      resolvedOffset,
      board.numRows,
      board.numCols,
      depth,
    );
  }

  private applyToBoard(offset: number, board: GameBoard): [number, number] {
    let retOffset = offset;
    let depth = 1;

    if (this.axis === Axis.HORIZONTAL) {
      while (board.rowContainsBondUp(retOffset) && depth < board.numRows) {
        retOffset -= 1;
        depth += 1;
      }
      while (board.rowContainsBondDown(retOffset + depth - 1) && depth < board.numRows) {
        depth += 1;
      }
      retOffset = mod(retOffset, board.numRows);
    } else {
      while (board.colContainsBondLeft(retOffset) && depth < board.numCols) {
        retOffset -= 1;
        depth += 1;
      }
      while (board.colContainsBondRight(retOffset + depth - 1) && depth < board.numCols) {
        depth += 1;
      }
      retOffset = mod(retOffset, board.numCols);
    }

    return [retOffset, depth];
  }
}

function makeMoveEffectMetadata(id: string, axis: Axis): MoveEffectMetadata {
  const entry = MOVE_EFFECT_HELP[id] ?? MOVE_EFFECT_HELP.BASIC;
  return {
    singleAxisHelpText: axis === Axis.HORIZONTAL ? entry.row : entry.col,
    combinedHelpText: entry.both,
  };
}

function makeWideMoveEffectMetadata(depth: number, axis: Axis): MoveEffectMetadata {
  const entry = wideMoveEffectHelp(depth);
  return {
    singleAxisHelpText: axis === Axis.HORIZONTAL ? entry.row : entry.col,
    combinedHelpText: entry.both,
  };
}

export function makeMoveEffect(id: string, axis: Axis): MoveEffect {
  const trimmed = id.trim();
  if (trimmed.startsWith('WIDE')) {
    const args = trimmed.split(' ');
    const depth = Number.parseInt(args[1], 10);
    return new WideMoveEffect(axis, depth, makeWideMoveEffectMetadata(depth, axis));
  }

  const metadata = makeMoveEffectMetadata(trimmed, axis);
  switch (trimmed) {
    case 'BANDAGED':
      return new BandagedMoveEffect(axis, metadata);
    case 'BASIC':
      return new BasicMoveEffect(axis, metadata);
    case 'CAROUSEL':
      return new CarouselMoveEffect(axis, metadata);
    case 'GEAR':
      return new GearMoveEffect(axis, metadata);
    case 'LIGHTNING':
      return new LightningMoveEffect(axis, metadata);
    case 'MIRROR':
      return new MirrorMoveEffect(axis, metadata);
    case 'PILLAR':
      return new PillarMoveEffect(axis, metadata);
    default:
      return new BasicMoveEffect(axis, metadata);
  }
}
