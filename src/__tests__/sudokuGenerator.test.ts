import { describe, it, expect } from 'vitest';
import { generateSolution, createPuzzle, cloneBoard } from '../logic/sudokuGenerator';
import { isValidBoard, isComplete } from '../logic/sudokuValidator';
import type { Difficulty } from '../types';

describe('generateSolution', () => {
  it('returns a 6x6 grid', () => {
    const sol = generateSolution();
    expect(sol).toHaveLength(6);
    sol.forEach(row => expect(row).toHaveLength(6));
  });

  it('produces a fully filled board (no zeros)', () => {
    const sol = generateSolution();
    sol.forEach(row => row.forEach(v => expect(v).toBeGreaterThan(0)));
  });

  it('uses only numbers 1–6', () => {
    const sol = generateSolution();
    sol.forEach(row => row.forEach(v => {
      expect(v).toBeGreaterThanOrEqual(1);
      expect(v).toBeLessThanOrEqual(6);
    }));
  });

  it('satisfies all Sudoku constraints', () => {
    const sol = generateSolution();
    expect(isValidBoard(sol)).toBe(true);
    expect(isComplete(sol)).toBe(true);
  });

  it('produces different boards on successive calls (randomness)', () => {
    const a = generateSolution();
    const b = generateSolution();
    const same = a.every((row, r) => row.every((v, c) => v === b[r][c]));
    // Statistically near-impossible to get identical boards twice
    expect(same).toBe(false);
  });
});

describe('createPuzzle', () => {
  const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];

  difficulties.forEach(diff => {
    describe(`difficulty: ${diff}`, () => {
      it('returns a 6x6 grid', () => {
        const sol = generateSolution();
        const puzzle = createPuzzle(sol, diff);
        expect(puzzle).toHaveLength(6);
        puzzle.forEach(row => expect(row).toHaveLength(6));
      });

      it('has at least one empty cell', () => {
        const sol = generateSolution();
        const puzzle = createPuzzle(sol, diff);
        const empties = puzzle.flat().filter(v => v === 0).length;
        expect(empties).toBeGreaterThan(0);
      });

      it('preserves all non-zero cells as valid solution values', () => {
        const sol = generateSolution();
        const puzzle = createPuzzle(sol, diff);
        for (let r = 0; r < 6; r++) {
          for (let c = 0; c < 6; c++) {
            if (puzzle[r][c] !== 0) {
              expect(puzzle[r][c]).toBe(sol[r][c]);
            }
          }
        }
      });

      it('has fewer given cells than the solution (some were removed)', () => {
        const sol = generateSolution();
        const puzzle = createPuzzle(sol, diff);
        const givens = puzzle.flat().filter(v => v !== 0).length;
        expect(givens).toBeLessThan(36);
      });

      it('only contains values 0–6', () => {
        const sol = generateSolution();
        const puzzle = createPuzzle(sol, diff);
        puzzle.flat().forEach(v => {
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(6);
        });
      });
    });
  });

  it('easy difficulty retains more givens than hard', () => {
    const sol = generateSolution();
    const easy = createPuzzle(sol, 'easy');
    const hard = createPuzzle(cloneBoard(sol), 'hard');
    const easyGivens = easy.flat().filter(v => v !== 0).length;
    const hardGivens = hard.flat().filter(v => v !== 0).length;
    expect(easyGivens).toBeGreaterThan(hardGivens);
  });
});

describe('cloneBoard', () => {
  it('produces an independent deep copy', () => {
    const original = [[1, 2, 3, 4, 5, 6], [4, 5, 6, 1, 2, 3], [2, 3, 1, 6, 4, 5], [5, 6, 4, 3, 1, 2], [3, 1, 5, 2, 6, 4], [6, 4, 2, 5, 3, 1]];
    const clone = cloneBoard(original);
    clone[0][0] = 99;
    expect(original[0][0]).toBe(1);
  });
});
