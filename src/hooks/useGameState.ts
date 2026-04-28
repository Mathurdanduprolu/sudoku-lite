import { useState, useCallback, useEffect } from 'react';
import { generateSolution, createPuzzle } from '../logic/sudokuGenerator';
import { inSameBox } from '../logic/sudokuValidator';
import { audioEngine } from '../audio/audioEngine';
import type { Board, Difficulty } from '../types';

function buildBoard(puzzle: number[][]): Board {
  return puzzle.map(row =>
    row.map(value => ({
      value,
      isGiven: value !== 0,
      isError: false,
      notes:   [] as number[],
    }))
  );
}

function isBoardComplete(board: Board, solution: number[][]): boolean {
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 6; c++)
      if (board[r][c].value !== solution[r][c]) return false;
  return true;
}

function cloneBoard(board: Board): Board {
  return board.map(row => row.map(cell => ({ ...cell, notes: [...cell.notes] })));
}

function findNextEmpty(board: Board, fromRow: number, fromCol: number): [number, number] | null {
  for (let r = fromRow; r < 6; r++) {
    const startC = r === fromRow ? fromCol + 1 : 0;
    for (let c = startC; c < 6; c++) {
      if (board[r][c].value === 0) return [r, c];
    }
  }
  for (let r = 0; r <= fromRow; r++) {
    const endC = r === fromRow ? fromCol : 6;
    for (let c = 0; c < endC; c++) {
      if (board[r][c].value === 0) return [r, c];
    }
  }
  return null;
}

export interface GameStateHandle {
  board: Board;
  solution: number[][];
  selectedCell: [number, number] | null;
  mistakes: number;
  isNoteMode: boolean;
  isComplete: boolean;
  difficulty: Difficulty;
  startNewGame:   (difficulty: Difficulty) => void;
  selectCell:     (row: number, col: number) => void;
  enterNumber:    (num: number) => void;
  eraseCell:      () => void;
  useHint:        () => void;
  resetBoard:     () => void;
  toggleNoteMode: () => void;
}

export function useGameState(): GameStateHandle {
  const [board,        setBoard]        = useState<Board>([]);
  const [solution,     setSolution]     = useState<number[][]>([]);
  const [selectedCell, setSelectedCell] = useState<[number, number] | null>(null);
  const [mistakes,     setMistakes]     = useState(0);
  const [isNoteMode,   setIsNoteMode]   = useState(false);
  const [isComplete,   setIsComplete]   = useState(false);
  const [difficulty,   setDifficulty]   = useState<Difficulty>('easy');

  const startNewGame = useCallback((diff: Difficulty) => {
    const sol    = generateSolution();
    const puzzle = createPuzzle(sol, diff);
    setBoard(buildBoard(puzzle));
    setSolution(sol);
    setSelectedCell(null);
    setMistakes(0);
    setIsNoteMode(false);
    setIsComplete(false);
    setDifficulty(diff);
  }, []);

  const selectCell = useCallback((row: number, col: number) => {
    setSelectedCell(prev => {
      // Avoid re-render and duplicate sound when the same cell is re-focused
      if (prev && prev[0] === row && prev[1] === col) return prev;
      audioEngine.playSelect();
      return [row, col];
    });
  }, []);

  const enterNumber = useCallback((num: number) => {
    if (!selectedCell) return;
    const [row, col] = selectedCell;

    setBoard(prev => {
      const cell = prev[row][col];
      if (cell.isGiven) return prev;

      const next = cloneBoard(prev);

      if (isNoteMode) {
        // In notes mode: toggle candidate on the cell.
        // If the cell already holds a definitive value, clear it first so the
        // user can annotate without a separate erase step.
        const currentNotes = cell.value !== 0 ? [] : [...cell.notes];
        next[row][col].value   = 0;
        next[row][col].isError = false;

        const noteSet = new Set(currentNotes);
        if (noteSet.has(num)) noteSet.delete(num);
        else                   noteSet.add(num);
        next[row][col].notes = Array.from(noteSet).sort((a, b) => a - b);
        return next;
      }

      // Normal mode — place or replace the number
      const isCorrect = solution[row][col] === num;

      if (!isCorrect) {
        setMistakes(m => m + 1);
        audioEngine.playError();
      } else {
        audioEngine.playInput();

        // Remove this candidate from notes in peers (same row, col, or box)
        for (let r = 0; r < 6; r++) {
          for (let c = 0; c < 6; c++) {
            if (r === row && c === col) continue;
            if (r === row || c === col || inSameBox(r, c, row, col)) {
              next[r][c].notes = next[r][c].notes.filter(n => n !== num);
            }
          }
        }
      }

      next[row][col] = { value: num, isGiven: false, isError: !isCorrect, notes: [] };

      if (isCorrect) {
        if (isBoardComplete(next, solution)) {
          setIsComplete(true);
        } else {
          setSelectedCell(findNextEmpty(next, row, col));
        }
      }

      return next;
    });
  }, [selectedCell, isNoteMode, solution]);

  const eraseCell = useCallback(() => {
    if (!selectedCell) return;
    const [row, col] = selectedCell;
    setBoard(prev => {
      if (prev[row][col].isGiven) return prev;
      const next = cloneBoard(prev);
      next[row][col] = { value: 0, isGiven: false, isError: false, notes: [] };
      return next;
    });
  }, [selectedCell]);

  const useHint = useCallback(() => {
    if (!selectedCell) return;
    const [row, col] = selectedCell;
    setBoard(prev => {
      if (prev[row][col].isGiven) return prev;
      const next       = cloneBoard(prev);
      const correctVal = solution[row][col];
      next[row][col]   = { value: correctVal, isGiven: false, isError: false, notes: [] };

      // Propagate: remove the revealed number from peer notes
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 6; c++) {
          if (r === row && c === col) continue;
          if (r === row || c === col || inSameBox(r, c, row, col)) {
            next[r][c].notes = next[r][c].notes.filter(n => n !== correctVal);
          }
        }
      }

      if (isBoardComplete(next, solution)) setIsComplete(true);
      return next;
    });
    audioEngine.playHint();
  }, [selectedCell, solution]);

  const resetBoard = useCallback(() => {
    setBoard(prev =>
      prev.map(row =>
        row.map(cell =>
          cell.isGiven ? cell : { value: 0, isGiven: false, isError: false, notes: [] }
        )
      )
    );
    setMistakes(0);
    setIsNoteMode(false);
    setIsComplete(false);
    setSelectedCell(null);
  }, []);

  const toggleNoteMode = useCallback(() => setIsNoteMode(n => !n), []);

  // Global keyboard handler — only active when a game is in progress
  useEffect(() => {
    if (board.length === 0) return; // No game started yet

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isComplete) return;

      // Number entry (also works with numpad)
      const digit = parseInt(e.key, 10);
      if (digit >= 1 && digit <= 6) {
        enterNumber(digit);
        return;
      }

      // Erase
      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        eraseCell();
        return;
      }

      // Notes mode toggle
      if (e.key === 'n' || e.key === 'N') {
        toggleNoteMode();
        return;
      }

      // Arrow-key navigation within the grid
      if (!selectedCell) return;
      const dirs: Record<string, [number, number]> = {
        ArrowUp:    [-1,  0],
        ArrowDown:  [ 1,  0],
        ArrowLeft:  [ 0, -1],
        ArrowRight: [ 0,  1],
      };
      const d = dirs[e.key];
      if (d) {
        e.preventDefault();
        const [r, c] = selectedCell;
        const nr = Math.max(0, Math.min(5, r + d[0]));
        const nc = Math.max(0, Math.min(5, c + d[1]));
        setSelectedCell([nr, nc]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [board.length, selectedCell, isComplete, enterNumber, eraseCell, toggleNoteMode]);

  return {
    board, solution, selectedCell, mistakes, isNoteMode, isComplete, difficulty,
    startNewGame, selectCell, enterNumber, eraseCell, useHint, resetBoard, toggleNoteMode,
  };
}
