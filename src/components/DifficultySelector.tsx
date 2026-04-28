import type { Difficulty } from '../types';

interface DifficultySelectorProps {
  selected: Difficulty;
  onSelect: (d: Difficulty) => void;
  onStart: () => void;
}

interface DiffOption {
  id: Difficulty;
  label: string;
  desc: string;
  color: string;
  borderColor: string;
  glowColor: string;
  selectedBg: string;
}

const OPTIONS: DiffOption[] = [
  {
    id: 'easy',
    label: 'Easy',
    desc: '18 hidden',
    color: '#00ff88',
    borderColor: 'rgba(0, 255, 136, 0.4)',
    glowColor: 'rgba(0, 255, 136, 0.35)',
    selectedBg: 'rgba(0, 255, 136, 0.14)',
  },
  {
    id: 'medium',
    label: 'Medium',
    desc: '23 hidden',
    color: '#fbbf24',
    borderColor: 'rgba(251, 191, 36, 0.4)',
    glowColor: 'rgba(251, 191, 36, 0.35)',
    selectedBg: 'rgba(251, 191, 36, 0.14)',
  },
  {
    id: 'hard',
    label: 'Hard',
    desc: '27 hidden',
    color: '#f87171',
    borderColor: 'rgba(248, 113, 113, 0.4)',
    glowColor: 'rgba(248, 113, 113, 0.35)',
    selectedBg: 'rgba(248, 113, 113, 0.14)',
  },
];

export default function DifficultySelector({ selected, onSelect, onStart }: DifficultySelectorProps) {
  return (
    <div className="flex flex-col items-center gap-6">
      <p
        className="text-xs uppercase tracking-widest"
        style={{ fontFamily: 'Rajdhani, sans-serif', color: 'rgba(0, 212, 255, 0.55)', letterSpacing: '0.2em' }}
      >
        Select Difficulty
      </p>

      <div role="radiogroup" aria-label="Game difficulty" className="flex gap-3 flex-wrap justify-center">
        {OPTIONS.map(opt => {
          const isSelected = selected === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className="diff-select-btn flex flex-col items-center gap-1"
              style={{
                border: `1px solid ${isSelected ? opt.color : opt.borderColor}`,
                background: isSelected ? opt.selectedBg : 'rgba(255, 255, 255, 0.025)',
                color: opt.color,
                boxShadow: isSelected ? `0 0 22px ${opt.glowColor}` : 'none',
                transform: isSelected ? 'scale(1.07)' : 'scale(1)',
              }}
              onClick={() => onSelect(opt.id)}
            >
              <span style={{ fontFamily: 'Orbitron, sans-serif', fontWeight: 700, fontSize: '0.88rem' }}>
                {opt.label}
              </span>
              <span style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: '0.7rem', opacity: 0.65 }}>
                {opt.desc}
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className="start-btn"
        onClick={onStart}
        aria-label="Start new game"
      >
        ▶ START GAME
      </button>
    </div>
  );
}
