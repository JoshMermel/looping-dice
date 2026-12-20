import { GameCell } from './cell';
import { Coord, mod } from './types';

export class GameBoard {
  private readonly board: GameCell[][];
  readonly numRows: number;
  readonly numCols: number;

  constructor(board: GameCell[][]) {
    this.board = board;
    this.numRows = board.length;
    this.numCols = board[0]?.length ?? 0;
  }

  static fromStrings(
    numRows: number,
    numCols: number,
    contents: readonly string[],
  ): GameBoard {
    const grid: GameCell[][] = [];
    for (let row = 0; row < numRows; row++) {
      const rowCells: GameCell[] = [];
      for (let col = 0; col < numCols; col++) {
        rowCells.push(
          new GameCell(col, row, numRows, numCols, contents[row * numCols + col]),
        );
      }
      grid.push(rowCells);
    }
    return new GameBoard(grid);
  }

  copy(): GameBoard {
    const grid: GameCell[][] = [];
    for (let row = 0; row < this.numRows; row++) {
      const rowCells: GameCell[] = [];
      for (let col = 0; col < this.numCols; col++) {
        rowCells.push(this.getCell(row, col).copy());
      }
      grid.push(rowCells);
    }
    return new GameBoard(grid);
  }

  getCell(row: number, col: number): GameCell {
    return this.board[mod(row, this.numRows)][mod(col, this.numCols)];
  }

  setCell(row: number, col: number, cell: GameCell): void {
    this.board[mod(row, this.numRows)][mod(col, this.numCols)] = cell;
  }

  findEnablers(): Coord[] {
    const ret: Coord[] = [];
    for (let row = 0; row < this.numRows; row++) {
      for (let col = 0; col < this.numCols; col++) {
        if (this.getCell(row, col).isEnabler()) {
          ret.push({ row, col });
        }
      }
    }
    return ret;
  }

  private rowSome(offset: number, pred: (cell: GameCell) => boolean): boolean {
    for (let col = 0; col < this.numCols; col++) {
      if (pred(this.getCell(offset, col))) return true;
    }
    return false;
  }

  private colSome(offset: number, pred: (cell: GameCell) => boolean): boolean {
    for (let row = 0; row < this.numRows; row++) {
      if (pred(this.getCell(row, offset))) return true;
    }
    return false;
  }

  rowContainsBondDown(offset: number): boolean {
    return this.rowSome(offset, (c) => c.hasBondDown());
  }

  rowContainsBondUp(offset: number): boolean {
    return this.rowSome(offset, (c) => c.hasBondUp());
  }

  colContainsBondLeft(offset: number): boolean {
    return this.colSome(offset, (c) => c.hasBondLeft());
  }

  colContainsBondRight(offset: number): boolean {
    return this.colSome(offset, (c) => c.hasBondRight());
  }

  rowContainsLightning(offset: number): boolean {
    return this.rowSome(offset, (c) => c.isLightning());
  }

  colContainsLightning(offset: number): boolean {
    return this.colSome(offset, (c) => c.isLightning());
  }

  rowContainsMirror(offset: number): boolean {
    return this.rowSome(offset, (c) => c.isMirror());
  }

  colContainsMirror(offset: number): boolean {
    return this.colSome(offset, (c) => c.isMirror());
  }

  toArray(): string[] {
    const out: string[] = [];
    for (let row = 0; row < this.numRows; row++) {
      for (let col = 0; col < this.numCols; col++) {
        out.push(this.board[row][col].toString());
      }
    }
    return out;
  }

  toString(): string {
    return this.toArray().join(',');
  }

  equals(other: GameBoard): boolean {
    if (this === other) return true;
    if (this.numRows !== other.numRows || this.numCols !== other.numCols) {
      return false;
    }
    for (let row = 0; row < this.numRows; row++) {
      for (let col = 0; col < this.numCols; col++) {
        if (!this.board[row][col].equals(other.getCell(row, col))) {
          return false;
        }
      }
    }
    return true;
  }
}
