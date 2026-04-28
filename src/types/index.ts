export type Difficulty = 'easy' | 'medium' | 'hard';
export type GamePhase = 'welcome' | 'playing' | 'won';

export interface CellData {
  value: number;       // 0 = empty
  isGiven: boolean;    // part of the original puzzle (not editable)
  isError: boolean;    // user entered a number that doesn't match solution
  notes: number[];     // candidate numbers in notes mode
}

export type Board = CellData[][];

export interface GameStats {
  time: number;        // seconds elapsed
  mistakes: number;
  difficulty: Difficulty;
}
