import { GameCellConfiguration, parseCellConfig } from './cellConfig';
import { mod } from './types';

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

  isPillar(): boolean {
    return this.config.isPillar;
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

  finalize(): void {
    this.x = mod(Math.round(this.x + this.offsetX), this.numCols);
    this.y = mod(Math.round(this.y + this.offsetY), this.numRows);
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
