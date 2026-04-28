import { useRef, useEffect, useState, useCallback } from 'react';
import Cell from './Cell';
import { inSameBox } from '../logic/sudokuValidator';
import type { Board as BoardType } from '../types';

interface BoardProps {
  board: BoardType;
  selectedCell: [number, number] | null;
  onSelectCell: (row: number, col: number) => void;
}

export default function Board({ board, selectedCell, onSelectCell }: BoardProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [cellSize, setCellSize] = useState(64);

  // Derive cell size from container width
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const compute = () => {
      const available = el.clientWidth;
      // Board border is 2px each side = 4px total; cells fill the remainder exactly
      setCellSize(Math.floor((available - 4) / 6));
    };
    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Move DOM focus to the newly selected cell so keyboard users see the correct highlight
  useEffect(() => {
    if (!selectedCell || !wrapperRef.current) return;
    const [r, c] = selectedCell;
    const el = wrapperRef.current.querySelector<HTMLElement>(
      `[data-row="${r}"][data-col="${c}"]`
    );
    if (el && document.activeElement !== el) {
      el.focus({ preventScroll: true });
    }
  }, [selectedCell]);

  const [sr, sc] = selectedCell ?? [-1, -1];
  const selectedValue = sr >= 0 ? board[sr]?.[sc]?.value ?? 0 : 0;

  const getCellHighlight = useCallback(
    (r: number, c: number) => {
      const isSelected    = r === sr && c === sc;
      const isHighlighted = !isSelected && sr >= 0 && (r === sr || c === sc || inSameBox(r, c, sr, sc));
      // Exclude error cells from same-number highlight (an error is not a meaningful match)
      const isSameNumber  = !isSelected && selectedValue !== 0 && board[r][c].value === selectedValue && !board[r][c].isError;
      return { isSelected, isHighlighted, isSameNumber };
    },
    [sr, sc, selectedValue, board]
  );

  if (board.length === 0) return null;

  return (
    <div ref={wrapperRef} className="w-full">
      <div
        role="grid"
        aria-label="Sudoku puzzle, 6 rows by 6 columns. Use arrow keys to navigate."
        aria-rowcount={6}
        aria-colcount={6}
        className="sudoku-board mx-auto"
        style={{
          // +4 accounts for the 2px border on each side (border-box sizing)
          width:  cellSize * 6 + 4,
          height: cellSize * 6 + 4,
          gridTemplateColumns: `repeat(6, ${cellSize}px)`,
          gridTemplateRows:    `repeat(6, ${cellSize}px)`,
        }}
      >
        {board.map((row, r) =>
          row.map((cell, c) => {
            const { isSelected, isHighlighted, isSameNumber } = getCellHighlight(r, c);
            return (
              <Cell
                key={`${r}-${c}`}
                data={cell}
                row={r}
                col={c}
                isSelected={isSelected}
                isHighlighted={isHighlighted}
                isSameNumber={isSameNumber}
                onClick={() => onSelectCell(r, c)}
                onFocusSelect={() => onSelectCell(r, c)}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
