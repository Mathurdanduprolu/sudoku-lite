// 6x6 Sudoku uses 2x3 sub-grids (2 rows × 3 cols)

/** Returns the top-left corner of the 2x3 box containing (row, col). */
export function getBoxOrigin(row: number, col: number): [number, number] {
  return [Math.floor(row / 2) * 2, Math.floor(col / 3) * 3];
}

/** Returns true if placing `num` at (row, col) violates no Sudoku constraints. */
export function isValidMove(
  board: number[][],
  row: number,
  col: number,
  num: number
): boolean {
  // Check row
  for (let c = 0; c < 6; c++) {
    if (c !== col && board[row][c] === num) return false;
  }

  // Check column
  for (let r = 0; r < 6; r++) {
    if (r !== row && board[r][col] === num) return false;
  }

  // Check 2x3 box
  const [br, bc] = getBoxOrigin(row, col);
  for (let r = br; r < br + 2; r++) {
    for (let c = bc; c < bc + 3; c++) {
      if ((r !== row || c !== col) && board[r][c] === num) return false;
    }
  }

  return true;
}

/** Returns true if the board has no constraint violations (ignores empty cells). */
export function isValidBoard(board: number[][]): boolean {
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 6; c++) {
      const val = board[r][c];
      if (val === 0) continue;
      if (val < 1 || val > 6) return false;

      // Temporarily clear the cell to reuse isValidMove
      board[r][c] = 0;
      const valid = isValidMove(board, r, c, val);
      board[r][c] = val;

      if (!valid) return false;
    }
  }
  return true;
}

/** Returns true if the board is fully filled and valid. */
export function isComplete(board: number[][]): boolean {
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 6; c++) {
      if (board[r][c] === 0) return false;
    }
  }
  return isValidBoard(board);
}

/** Returns all [row, col] positions in the same 2x3 box as (row, col). */
export function getBoxCells(row: number, col: number): [number, number][] {
  const [br, bc] = getBoxOrigin(row, col);
  const cells: [number, number][] = [];
  for (let r = br; r < br + 2; r++) {
    for (let c = bc; c < bc + 3; c++) {
      cells.push([r, c]);
    }
  }
  return cells;
}

/** Returns true if (r1,c1) and (r2,c2) are in the same 2x3 box. */
export function inSameBox(r1: number, c1: number, r2: number, c2: number): boolean {
  return Math.floor(r1 / 2) === Math.floor(r2 / 2) &&
         Math.floor(c1 / 3) === Math.floor(c2 / 3);
}
