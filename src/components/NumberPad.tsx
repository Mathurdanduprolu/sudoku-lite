interface NumberPadProps {
  onNumber: (n: number) => void;
  onErase: () => void;
  isNoteMode: boolean;
  disabled: boolean;
}

export default function NumberPad({ onNumber, onErase, isNoteMode, disabled }: NumberPadProps) {
  const fontSize = 'clamp(0.9rem, 4cqw, 1.3rem)';

  return (
    <div className="num-pad-grid" role="group" aria-label="Number input">
      {[1, 2, 3, 4, 5, 6].map(n => (
        <button
          key={n}
          type="button"
          className="num-btn"
          style={{
            fontSize,
            // Subtle purple tint in notes mode to reinforce mode state
            borderColor: isNoteMode ? 'rgba(168, 85, 247, 0.5)' : undefined,
            color: isNoteMode ? '#a855f7' : undefined,
          }}
          onClick={() => onNumber(n)}
          disabled={disabled}
          aria-label={`${isNoteMode ? 'Add note ' : 'Enter '}${n}`}
        >
          {n}
        </button>
      ))}

      <button
        type="button"
        className="num-btn"
        style={{ fontSize: 'clamp(0.75rem, 3.5cqw, 1rem)' }}
        onClick={onErase}
        disabled={disabled}
        aria-label="Erase cell"
        title="Erase (Backspace / Delete)"
      >
        ⌫
      </button>
    </div>
  );
}
