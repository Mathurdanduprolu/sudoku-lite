import { useEffect, useRef } from 'react';
import type { CellData } from '../types';

interface CellProps {
  data: CellData;
  row: number;
  col: number;
  isSelected: boolean;
  isHighlighted: boolean;
  isSameNumber: boolean;
  /** Callback when cell gains focus (Tab / programmatic) without being the selected cell */
  onFocusSelect: () => void;
  onClick: () => void;
}

export default function Cell({
  data,
  row,
  col,
  isSelected,
  isHighlighted,
  isSameNumber,
  onFocusSelect,
  onClick,
}: CellProps) {
  const divRef = useRef<HTMLDivElement>(null);

  // Restart shake animation when a new error value lands on this cell
  useEffect(() => {
    const el = divRef.current;
    if (!el || !data.isError) return;
    el.classList.remove('animate-shake');
    void el.offsetWidth; // Force reflow so the browser resets the animation
    el.classList.add('animate-shake');
  }, [data.isError, data.value]);

  // Sub-grid thick border at box boundaries; skip redundant border on last row/col
  const borderRight =
    col === 5 ? 'none'
    : col === 2 ? '2px solid rgba(0, 212, 255, 0.78)'
    : '1px solid rgba(0, 212, 255, 0.18)';

  const borderBottom =
    row === 5 ? 'none'
    : (row === 1 || row === 3) ? '2px solid rgba(0, 212, 255, 0.78)'
    : '1px solid rgba(0, 212, 255, 0.18)';

  // Background priority: selected > error > same-number > highlighted
  let bgClass = '';
  if (isSelected)        bgClass = 'cell-selected';
  else if (data.isError)  bgClass = 'cell-error';
  else if (isSameNumber)  bgClass = 'cell-same-number';
  else if (isHighlighted) bgClass = 'cell-highlighted';

  const showNotes = data.value === 0 && data.notes.length > 0;

  const ariaLabel = [
    `Row ${row + 1} column ${col + 1}`,
    data.isGiven    ? `given ${data.value}`
    : data.value !== 0 ? `${data.isError ? 'incorrect ' : ''}${data.value}`
    : data.notes.length > 0 ? `notes ${data.notes.join(' ')}`
    : 'empty',
  ].join(', ');

  // The selected cell (or [0,0] when nothing is selected) sits in the natural Tab order
  const isTabStop = isSelected || (!isSelected && row === 0 && col === 0);

  return (
    <div
      ref={divRef}
      role="gridcell"
      aria-rowindex={row + 1}
      aria-colindex={col + 1}
      aria-selected={isSelected}
      aria-label={ariaLabel}
      data-row={row}
      data-col={col}
      tabIndex={isTabStop ? 0 : -1}
      className={`sudoku-cell ${bgClass} ${data.isGiven ? 'cell-given' : ''}`}
      style={{ borderRight, borderBottom, width: '100%', height: '100%' }}
      onClick={onClick}
      onFocus={() => {
        // Only trigger selection when focus arrives from outside (Tab, programmatic)
        // and this cell isn't already selected — prevents double-play of select sound
        if (!isSelected) onFocusSelect();
      }}
    >
      {!showNotes && data.value !== 0 && (
        <span
          // Re-key on value change so the pop animation reruns for each new entry
          key={data.value}
          className={
            data.isGiven    ? 'cell-value-given'
            : data.isError  ? 'cell-value-error'
            : 'cell-value-correct'
          }
          style={{ fontSize: 'clamp(0.9rem, 3.5cqw, 1.4rem)' }}
        >
          {data.value}
        </span>
      )}

      {showNotes && (
        <div className="cell-notes" aria-hidden="true">
          {[1, 2, 3, 4, 5, 6].map(n => (
            <span key={n} className="cell-note-digit">
              {data.notes.includes(n) ? n : ''}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
