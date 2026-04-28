# Sudoku Lite 🌌

> A mini cosmic number puzzle — 6×6 Sudoku with a sci-fi theme.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Game Rules

Fill the 6×6 grid so that every **row**, **column**, and **2×3 box** contains each of the numbers **1–6** exactly once.

## Controls

| Action | Keyboard | Click |
|---|---|---|
| Navigate cells | Arrow keys | Click a cell |
| Enter number | 1 – 6 | Number pad |
| Erase cell | Backspace / Delete | ⌫ button |
| Toggle notes | N | Notes toggle |
| Hint | — | 💡 Hint button |
| Reset board | — | ↺ Reset button |

## Features

- **3 difficulty levels** — Easy (18 hidden), Medium (23 hidden), Hard (27 hidden)
- **Notes / candidate mode** — jot down possible numbers in any cell
- **Cell highlighting** — selected cell, same row/column/box, and same number highlighted automatically
- **Mistake tracking** — wrong entries are shown in red and counted
- **Hint system** — reveals the correct value for the selected cell
- **Timer** — tracks how long you take to solve the puzzle
- **Win animation** — confetti and fanfare on completion
- **Web Audio API sounds** — generated in code; no audio files needed
  - Background ambient music (sci-fi synth pad)
  - Cell select blip, number input click, error buzz, hint arpeggio, win fanfare
  - Mute / unmute toggle (sound starts only after first user interaction)
- **Fully responsive** — works on mobile, tablet, and desktop
- **Keyboard accessible** — full keyboard navigation during gameplay

## Tech Stack

| Tool | Version |
|---|---|
| React | 18 |
| TypeScript | 5 |
| Vite | 5 |
| Tailwind CSS | 3 |
| Vitest | 1 |

No backend. No external audio files. No third-party UI libraries.

## Scripts

```bash
npm run dev      # Start dev server (http://localhost:5173)
npm run build    # Type-check + production build → dist/
npm run preview  # Preview the production build locally
npm run test     # Run unit tests (Vitest)
npm run test:watch  # Run tests in watch mode
```

## Project Structure

```
src/
├── types/           # Shared TypeScript interfaces
├── logic/
│   ├── sudokuGenerator.ts   # Board generation & puzzle creation
│   └── sudokuValidator.ts   # Constraint validation helpers
├── audio/
│   └── audioEngine.ts       # Web Audio API sound manager
├── hooks/
│   ├── useTimer.ts          # Interval-based game timer
│   └── useGameState.ts      # Core game state & keyboard handling
├── components/
│   ├── ParticleBackground   # Animated star field (canvas)
│   ├── Header               # Title + subtitle
│   ├── Board                # 6×6 grid
│   ├── Cell                 # Individual cell with highlights & notes
│   ├── NumberPad            # 1–6 input buttons + erase
│   ├── Controls             # Timer, mistakes, action buttons
│   ├── Timer                # Formatted elapsed time display
│   ├── WinAnimation         # Completion modal with confetti
│   └── DifficultySelector   # Easy / Medium / Hard picker
└── __tests__/
    ├── sudokuGenerator.test.ts
    └── sudokuValidator.test.ts
```

## Puzzle Generation

1. A valid 6×6 solution is generated via backtracking with shuffled number order (ensures randomness).
2. Cells are removed one by one in random order.  
3. For **Easy** and **Medium**, a solution counter verifies the puzzle remains uniquely solvable after each removal.  
4. **Hard** skips the uniqueness check for speed — puzzles are still solvable but may have multiple solutions.
