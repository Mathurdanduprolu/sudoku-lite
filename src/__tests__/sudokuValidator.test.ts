import { describe, it, expect } from 'vitest';
import {
  isValidMove,
  isValidBoard,
  isComplete,
  getBoxOrigin,
  getBoxCells,
  inSameBox,
} from '../logic/sudokuValidator';

const emptyBoard = (): number[][] =>
  Array.from({ length: 6 }, () => Array(6).fill(0));

describe('getBoxOrigin', () => {
  it('returns correct origin for each of the 6 sub-grids', () => {
    expect(getBoxOrigin(0, 0)).toEqual([0, 0]);
    expect(getBoxOrigin(0, 5)).toEqual([0, 3]);
    expect(getBoxOrigin(1, 2)).toEqual([0, 0]);
    expect(getBoxOrigin(2, 0)).toEqual([2, 0]);
    expect(getBoxOrigin(3, 3)).toEqual([2, 3]);
    expect(getBoxOrigin(4, 4)).toEqual([4, 3]);
    expect(getBoxOrigin(5, 5)).toEqual([4, 3]);
  });
});

describe('isValidMove', () => {
  it('allows placement in an empty board', () => {
    const board = emptyBoard();
    expect(isValidMove(board, 0, 0, 3)).toBe(true);
  });

  it('rejects a duplicate in the same row', () => {
    const board = emptyBoard();
    board[0][3] = 4;
    expect(isValidMove(board, 0, 0, 4)).toBe(false);
  });

  it('rejects a duplicate in the same column', () => {
    const board = emptyBoard();
    board[4][2] = 2;
    expect(isValidMove(board, 0, 2, 2)).toBe(false);
  });

  it('rejects a duplicate in the same 2x3 box', () => {
    const board = emptyBoard();
    board[0][1] = 5; // box top-left
    expect(isValidMove(board, 1, 2, 5)).toBe(false); // same box
  });

  it('allows the same number in different boxes', () => {
    const board = emptyBoard();
    board[0][0] = 5;
    expect(isValidMove(board, 2, 3, 5)).toBe(true); // different box, row, col
  });

  it('allows reusing a number that is already AT the target cell (self)', () => {
    const board = emptyBoard();
    board[0][0] = 3;
    // Checking placement of 3 at (0,0) ignoring the cell itself
    expect(isValidMove(board, 0, 0, 3)).toBe(true);
  });
});

describe('isValidBoard', () => {
  it('accepts an empty board', () => {
    expect(isValidBoard(emptyBoard())).toBe(true);
  });

  it('accepts a valid partially filled board', () => {
    const board = emptyBoard();
    board[0][0] = 1;
    board[0][1] = 2;
    board[1][0] = 3;
    expect(isValidBoard(board)).toBe(true);
  });

  it('rejects a board with a row conflict', () => {
    const board = emptyBoard();
    board[0][0] = 1;
    board[0][5] = 1; // same row conflict
    expect(isValidBoard(board)).toBe(false);
  });

  it('rejects a board with a column conflict', () => {
    const board = emptyBoard();
    board[0][0] = 2;
    board[5][0] = 2; // same column conflict
    expect(isValidBoard(board)).toBe(false);
  });

  it('rejects a board with a box conflict', () => {
    const board = emptyBoard();
    board[0][0] = 6;
    board[1][2] = 6; // same box conflict
    expect(isValidBoard(board)).toBe(false);
  });
});

describe('isComplete', () => {
  it('returns false for an empty board', () => {
    expect(isComplete(emptyBoard())).toBe(false);
  });

  it('returns false when any cell is 0', () => {
    const board: number[][] = [
      [1,2,3,4,5,6],
      [4,5,6,1,2,3],
      [2,3,1,6,4,5],
      [5,6,4,3,1,2],
      [3,1,5,2,6,4],
      [6,4,2,5,3,0], // last cell empty
    ];
    expect(isComplete(board)).toBe(false);
  });

  it('returns true for a valid completely filled board', () => {
    const board: number[][] = [
      [1,2,3,4,5,6],
      [4,5,6,1,2,3],
      [2,3,1,6,4,5],
      [5,6,4,3,1,2],
      [3,1,5,2,6,4],
      [6,4,2,5,3,1],
    ];
    expect(isComplete(board)).toBe(true);
  });
});

describe('getBoxCells', () => {
  it('returns exactly 6 cells for any input', () => {
    expect(getBoxCells(0, 0)).toHaveLength(6);
    expect(getBoxCells(3, 4)).toHaveLength(6);
    expect(getBoxCells(5, 5)).toHaveLength(6);
  });

  it('returns correct cells for top-left box', () => {
    const cells = getBoxCells(0, 0);
    const expected: [number, number][] = [
      [0,0],[0,1],[0,2],
      [1,0],[1,1],[1,2],
    ];
    expect(cells).toEqual(expected);
  });

  it('returns correct cells for bottom-right box', () => {
    const cells = getBoxCells(5, 5);
    const expected: [number, number][] = [
      [4,3],[4,4],[4,5],
      [5,3],[5,4],[5,5],
    ];
    expect(cells).toEqual(expected);
  });
});

describe('inSameBox', () => {
  it('returns true for two cells in the same box', () => {
    expect(inSameBox(0, 0, 1, 2)).toBe(true);
    expect(inSameBox(2, 3, 3, 5)).toBe(true);
    expect(inSameBox(4, 0, 5, 2)).toBe(true);
  });

  it('returns false for cells in different boxes', () => {
    expect(inSameBox(0, 0, 0, 3)).toBe(false);
    expect(inSameBox(0, 0, 2, 0)).toBe(false);
    expect(inSameBox(0, 0, 4, 4)).toBe(false);
  });
});
