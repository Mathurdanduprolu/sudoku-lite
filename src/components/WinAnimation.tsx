import { useEffect, useRef, useState } from 'react';
import type { Difficulty, GameStats } from '../types';

interface WinAnimationProps {
  stats: GameStats;
  onPlayAgain: () => void;
  onNewGame: () => void;
}

interface Particle {
  id: number;
  left: string;
  size: number;
  color: string;
  duration: number;
  delay: number;
  shape: 'circle' | 'square';
}

const COLORS = ['#00d4ff', '#7b2fbe', '#00ff88', '#fbbf24', '#f87171', '#ffffff'];
const DIFF_LABELS: Record<Difficulty, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export default function WinAnimation({ stats, onPlayAgain, onNewGame }: WinAnimationProps) {
  const [particles, setParticles] = useState<Particle[]>([]);
  const playAgainRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  // Spawn confetti once on mount
  useEffect(() => {
    const ps: Particle[] = Array.from({ length: 45 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      size: Math.random() * 14 + 6,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      duration: Math.random() * 2.5 + 1.8,
      delay: Math.random() * 1.4,
      shape: Math.random() > 0.5 ? 'circle' : 'square',
    }));
    setParticles(ps);
  }, []);

  // Move focus into the dialog when it opens
  useEffect(() => {
    playAgainRef.current?.focus();
  }, []);

  // Dismiss on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onNewGame();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onNewGame]);

  // Trap focus inside the dialog
  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;
    const focusable = () =>
      Array.from(overlay.querySelectorAll<HTMLElement>('button, [tabindex="0"]'));

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const els = focusable();
      if (els.length === 0) return;
      const first = els[0];
      const last  = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    overlay.addEventListener('keydown', onKey);
    return () => overlay.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div
      ref={overlayRef}
      className="win-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="win-title"
      aria-describedby="win-desc"
    >
      {/* Confetti — particles start at bottom of viewport and fly up off-screen */}
      {particles.map(p => (
        <div
          key={p.id}
          aria-hidden="true"
          className="confetti-particle"
          style={{
            left: p.left,
            bottom: '-10px',
            width:  p.size,
            height: p.size,
            background: p.color,
            animationDuration: `${p.duration}s`,
            animationDelay:    `${p.delay}s`,
            borderRadius: p.shape === 'circle' ? '50%' : '2px',
            boxShadow: `0 0 8px ${p.color}88`,
          }}
        />
      ))}

      <div className="win-card" role="document">
        {/* Trophy */}
        <div
          aria-hidden="true"
          className="text-6xl mb-4"
          style={{ filter: 'drop-shadow(0 0 18px rgba(0,212,255,0.85))' }}
        >
          🏆
        </div>

        <h2
          id="win-title"
          className="text-2xl sm:text-3xl font-black mb-1 tracking-widest"
          style={{
            fontFamily: 'Orbitron, sans-serif',
            color: '#00d4ff',
            textShadow: '0 0 22px rgba(0,212,255,0.85), 0 0 50px rgba(0,212,255,0.4)',
          }}
        >
          SOLVED!
        </h2>

        <p
          id="win-desc"
          className="text-sm mb-6 tracking-widest"
          style={{ fontFamily: 'Rajdhani, sans-serif', color: 'rgba(0,212,255,0.6)' }}
        >
          COSMIC PUZZLE COMPLETE
        </p>

        {/* Stats */}
        <div className="flex justify-center gap-6 mb-7">
          <div className="flex flex-col items-center gap-0.5">
            <span style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: '0.65rem', color: 'rgba(0,212,255,0.5)', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
              Time
            </span>
            <span style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '1.35rem', color: '#00d4ff', textShadow: '0 0 10px rgba(0,212,255,0.5)' }}>
              {formatTime(stats.time)}
            </span>
          </div>

          <div className="stats-divider" aria-hidden="true" />

          <div className="flex flex-col items-center gap-0.5">
            <span style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: '0.65rem', color: 'rgba(0,212,255,0.5)', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
              Mistakes
            </span>
            <span style={{
              fontFamily: 'Orbitron, sans-serif',
              fontSize: '1.35rem',
              color: stats.mistakes === 0 ? '#00ff88' : '#fbbf24',
              textShadow: `0 0 10px ${stats.mistakes === 0 ? 'rgba(0,255,136,0.5)' : 'rgba(251,191,36,0.5)'}`,
            }}>
              {stats.mistakes}
            </span>
          </div>

          <div className="stats-divider" aria-hidden="true" />

          <div className="flex flex-col items-center gap-0.5">
            <span style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: '0.65rem', color: 'rgba(0,212,255,0.5)', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
              Level
            </span>
            <span
              className={`difficulty-badge diff-${stats.difficulty}`}
              style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '0.8rem' }}
            >
              {DIFF_LABELS[stats.difficulty]}
            </span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 justify-center">
          <button
            ref={playAgainRef}
            type="button"
            className="action-btn action-btn-cyan px-6 py-3"
            style={{ fontSize: '0.88rem', fontFamily: 'Orbitron, sans-serif', letterSpacing: '0.05em' }}
            onClick={onPlayAgain}
          >
            ↺ Play Again
          </button>
          <button
            type="button"
            className="action-btn action-btn-green px-6 py-3"
            style={{ fontSize: '0.88rem', fontFamily: 'Orbitron, sans-serif', letterSpacing: '0.05em' }}
            onClick={onNewGame}
          >
            ⬡ New Game
          </button>
        </div>
      </div>
    </div>
  );
}
