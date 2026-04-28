import Timer from './Timer';
import type { Difficulty } from '../types';

interface ControlsProps {
  formattedTime: string;
  mistakes: number;
  difficulty: Difficulty;
  isNoteMode: boolean;
  isMuted: boolean;
  onHint: () => void;
  onReset: () => void;
  onNewGame: () => void;
  onToggleNotes: () => void;
  onToggleMute: () => void;
}

const DIFF_LABELS: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

export default function Controls({
  formattedTime,
  mistakes,
  difficulty,
  isNoteMode,
  isMuted,
  onHint,
  onReset,
  onNewGame,
  onToggleNotes,
  onToggleMute,
}: ControlsProps) {
  return (
    <div className="flex flex-col gap-3">

      {/* ── Stats row ── */}
      <div className="flex items-center justify-between px-1" role="status" aria-live="polite" aria-atomic="false">
        <Timer formattedTime={formattedTime} />

        <div className="stats-divider" aria-hidden="true" />

        <div className="flex flex-col items-center">
          <span
            className="text-xs uppercase tracking-widest mb-0.5"
            style={{ fontFamily: 'Rajdhani, sans-serif', color: 'rgba(0,212,255,0.5)' }}
          >
            Mistakes
          </span>
          <span
            aria-label={`${mistakes} mistake${mistakes !== 1 ? 's' : ''}`}
            className="text-xl font-bold tracking-wider"
            style={{
              fontFamily: 'Orbitron, sans-serif',
              color: mistakes > 0 ? '#ff4466' : '#00d4ff',
              textShadow: mistakes > 0
                ? '0 0 10px rgba(255,68,102,0.6)'
                : '0 0 10px rgba(0,212,255,0.5)',
              transition: 'color 0.3s ease, text-shadow 0.3s ease',
            }}
          >
            {mistakes}
          </span>
        </div>

        <div className="stats-divider" aria-hidden="true" />

        <div className="flex flex-col items-center">
          <span
            className="text-xs uppercase tracking-widest mb-0.5"
            style={{ fontFamily: 'Rajdhani, sans-serif', color: 'rgba(0,212,255,0.5)' }}
          >
            Level
          </span>
          <span className={`difficulty-badge diff-${difficulty}`}>
            {DIFF_LABELS[difficulty]}
          </span>
        </div>
      </div>

      {/* ── Action buttons ── */}
      <div className="flex gap-2 justify-center flex-wrap" role="toolbar" aria-label="Game controls">
        <button
          type="button"
          className={`action-btn action-btn-purple px-3 py-2 text-sm ${isNoteMode ? 'action-btn-active' : ''}`}
          onClick={onToggleNotes}
          title="Toggle notes mode (N)"
          aria-pressed={isNoteMode}
          aria-label={`Notes mode ${isNoteMode ? 'on' : 'off'}`}
        >
          <span aria-hidden="true">✏️</span>
          <span>Notes</span>
        </button>

        <button
          type="button"
          className="action-btn action-btn-cyan px-3 py-2 text-sm"
          onClick={onHint}
          title="Reveal selected cell answer"
          aria-label="Get a hint"
        >
          <span aria-hidden="true">💡</span>
          <span>Hint</span>
        </button>

        <button
          type="button"
          className="action-btn action-btn-cyan px-3 py-2 text-sm"
          onClick={onReset}
          title="Reset board to starting state"
          aria-label="Reset board"
        >
          <span aria-hidden="true">↺</span>
          <span>Reset</span>
        </button>

        <button
          type="button"
          className="action-btn action-btn-green px-3 py-2 text-sm"
          onClick={onNewGame}
          title="Start a new game"
          aria-label="New game"
        >
          <span aria-hidden="true">⬡</span>
          <span>New</span>
        </button>

        <button
          type="button"
          className={`action-btn px-3 py-2 text-sm ${isMuted ? 'action-btn-purple' : 'action-btn-cyan'}`}
          onClick={onToggleMute}
          title={isMuted ? 'Unmute audio' : 'Mute audio'}
          aria-label={isMuted ? 'Unmute' : 'Mute'}
          aria-pressed={isMuted}
        >
          <span aria-hidden="true">{isMuted ? '🔇' : '🔊'}</span>
        </button>
      </div>
    </div>
  );
}
