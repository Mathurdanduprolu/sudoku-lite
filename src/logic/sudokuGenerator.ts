import { isValidMove } from './sudokuValidator';
import type { Difficulty } from '../types';

/** Fisher-Yates shuffle — returns a new shuffled array. */
function shuffle<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Finds the first empty (0) cell in reading order. */
function findEmpty(board: number[][]): [number, number] | null {
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 6; c++) {
      if (board[r][c] === 0) return [r, c];
    }
  }
  return null;
}

/**
 * Fills the board via backtracking with randomised number order,
 * producing a complete valid 6x6 solution.
 */
function fillBoard(board: number[][]): boolean {
  const empty = findEmpty(board);
  if (!empty) return true; // Board is complete

  const [row, col] = empty;
  const numbers = shuffle([1, 2, 3, 4, 5, 6]);

  for (const num of numbers) {
    if (isValidMove(board, row, col, num)) {
      board[row][col] = num;
      if (fillBoard(board)) return true;
      board[row][col] = 0;
    }
  }
  return false; // Backtrack
}

/** Returns a fully solved 6x6 Sudoku board. */
export function generateSolution(): number[][] {
  const board = Array.from({ length: 6 }, () => Array(6).fill(0));
  fillBoard(board);
  return board;
}

/**
 * Counts solutions up to `limit` (default 2).
 * Early-exits once limit is reached so uniqueness checks stay fast.
 */
function countSolutions(board: number[][], limit = 2): number {
  const empty = findEmpty(board);
  if (!empty) return 1; // Found one solution

  const [row, col] = empty;
  let count = 0;

  for (let num = 1; num <= 6; num++) {
    if (isValidMove(board, row, col, num)) {
      board[row][col] = num;
      count += countSolutions(board, limit);
      board[row][col] = 0;
      if (count >= limit) return count; // Stop searching early
    }
  }
  return count;
}

/** Number of cells to remove per difficulty (out of 36 total). */
const CELLS_TO_REMOVE: Record<Difficulty, number> = {
  easy: 18,
  medium: 23,
  hard: 27,
};

/**
 * Creates a puzzle by removing cells from a solution.
 * Guarantees a unique solution for easy/medium; best-effort for hard.
 */
export function createPuzzle(solution: number[][], difficulty: Difficulty): number[][] {
  const puzzle = solution.map(row => [...row]);
  const target = CELLS_TO_REMOVE[difficulty];

  // Randomise removal order
  const positions = shuffle(
    Array.from({ length: 36 }, (_, i): [number, number] => [Math.floor(i / 6), i % 6])
  );

  let removed = 0;
  for (const [r, c] of positions) {
    if (removed >= target) break;

    const saved = puzzle[r][c];
    puzzle[r][c] = 0;

    // Verify the puzzle still has a unique solution (skip check for hard to keep it fast)
    if (difficulty !== 'hard') {
      const copy = puzzle.map(row => [...row]);
      if (countSolutions(copy) !== 1) {
        puzzle[r][c] = saved; // Restore if not unique
        continue;
      }
    }

    removed++;
  }

  return puzzle;
}

/** Returns a copy of the board (deep clone). */
export function cloneBoard(board: number[][]): number[][] {
  return board.map(row => [...row]);
}
