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

  rowContainsBondDown(offset: number): boolean {
    for (let col = 0; col < this.numCols; col++) {
      if (this.getCell(offset, col).hasBondDown()) return true;
    }
    return false;
  }

  rowContainsBondUp(offset: number): boolean {
    for (let col = 0; col < this.numCols; col++) {
      if (this.getCell(offset, col).hasBondUp()) return true;
    }
    return false;
  }

  colContainsBondLeft(offset: number): boolean {
    for (let row = 0; row < this.numRows; row++) {
      if (this.getCell(row, offset).hasBondLeft()) return true;
    }
    return false;
  }

  colContainsBondRight(offset: number): boolean {
    for (let row = 0; row < this.numRows; row++) {
      if (this.getCell(row, offset).hasBondRight()) return true;
    }
    return false;
  }

  rowContainsLightning(offset: number): boolean {
    for (let col = 0; col < this.numCols; col++) {
      if (this.getCell(offset, col).isLightning()) return true;
    }
    return false;
  }

  colContainsLightning(offset: number): boolean {
    for (let row = 0; row < this.numRows; row++) {
      if (this.getCell(row, offset).isLightning()) return true;
    }
    return false;
  }

  rowContainsMirror(offset: number): boolean {
    for (let col = 0; col < this.numCols; col++) {
      if (this.getCell(offset, col).isMirror()) return true;
    }
    return false;
  }

  colContainsMirror(offset: number): boolean {
    for (let row = 0; row < this.numRows; row++) {
      if (this.getCell(row, offset).isMirror()) return true;
    }
    return false;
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
