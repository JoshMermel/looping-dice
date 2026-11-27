import { GameCellConfiguration, parseCellConfig } from './cellConfig';

export class GameCell {
  x: number;
  y: number;
  readonly numRows: number;
  readonly numCols: number;
  readonly colorId: string;
  readonly config: GameCellConfiguration;

  offsetX = 0;
  offsetY = 0;

  shouldDrawKey = false;
  shouldDrawLock = false;

  constructor(
    x: number,
    y: number,
    numRows: number,
    numCols: number,
    colorId: string,
    config?: GameCellConfiguration,
  ) {
    this.x = x;
    this.y = y;
    this.numRows = numRows;
    this.numCols = numCols;
    this.colorId = colorId;
    this.config = config ?? parseCellConfig(colorId);
  }

  isVert(): boolean {
    return this.config.isVert;
  }

  isHoriz(): boolean {
    return this.config.isHoriz;
  }

  hasBondUp(): boolean {
    return this.config.hasBondUp;
  }

  hasBondDown(): boolean {
    return this.config.hasBondDown;
  }

  hasBondLeft(): boolean {
    return this.config.hasBondLeft;
  }

  hasBondRight(): boolean {
    return this.config.hasBondRight;
  }

  isLightning(): boolean {
    return this.config.isLightning;
  }

  isFixed(): boolean {
    return this.config.isFixed;
  }

  isEnabler(): boolean {
    return this.config.isEnabler;
  }

  isHeavy(): boolean {
    return this.config.isHeavy;
  }

  isMirror(): boolean {
    return this.config.isMirror;
  }

  copy(): GameCell {
    const cloned = new GameCell(
      this.x,
      this.y,
      this.numRows,
      this.numCols,
      this.colorId,
      this.config,
    );
    cloned.offsetX = this.offsetX;
    cloned.offsetY = this.offsetY;
    cloned.shouldDrawKey = this.shouldDrawKey;
    cloned.shouldDrawLock = this.shouldDrawLock;
    return cloned;
  }

  finalize(numRows: number, numCols: number): void {
    this.x = (((this.x + this.offsetX) % numCols) + numCols) % numCols;
    this.y = (((this.y + this.offsetY) % numRows) + numRows) % numRows;
    this.offsetX = 0;
    this.offsetY = 0;
  }

  equals(other: GameCell): boolean {
    return this.colorId === other.colorId;
  }

  toString(): string {
    return this.colorId;
  }
}
