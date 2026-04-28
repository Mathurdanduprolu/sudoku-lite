import { useState, useEffect, useRef } from 'react';
import ParticleBackground from './components/ParticleBackground';
import Header from './components/Header';
import Board from './components/Board';
import NumberPad from './components/NumberPad';
import Controls from './components/Controls';
import WinAnimation from './components/WinAnimation';
import DifficultySelector from './components/DifficultySelector';
import { useGameState } from './hooks/useGameState';
import { useTimer } from './hooks/useTimer';
import { audioEngine } from './audio/audioEngine';
import type { Difficulty, GamePhase, GameStats } from './types';

export default function App() {
  const [phase, setPhase]           = useState<GamePhase>('welcome');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [isMuted, setIsMuted]       = useState(false);
  const [winStats, setWinStats]     = useState<GameStats | null>(null);

  const game  = useGameState();
  const timer = useTimer();

  // Keep a ref that always has the latest timer seconds so the win handler
  // captures an accurate time without needing timer.seconds in the effect's deps
  // (which would cause the effect to fire every second).
  const timerSecondsRef = useRef(0);
  timerSecondsRef.current = timer.seconds;

  // Transition to the win screen the moment the puzzle is solved
  useEffect(() => {
    if (!game.isComplete || phase !== 'playing') return;
    timer.pause();
    setWinStats({
      time:       timerSecondsRef.current,
      mistakes:   game.mistakes,
      difficulty: game.difficulty,
    });
    setPhase('won');
    audioEngine.playWin();
  // timer.pause is a stable useCallback; game.mistakes/difficulty are needed so
  // the captured values match the board state at the exact moment of completion.
  }, [game.isComplete, game.mistakes, game.difficulty, phase, timer.pause]);

  const handleStart = (diff: Difficulty) => {
    setDifficulty(diff);
    game.startNewGame(diff);
    timer.reset();
    timer.start();
    setPhase('playing');
    // Audio must be initialised inside a user-gesture handler (browser autoplay policy)
    audioEngine.initialize();
    if (!isMuted) audioEngine.startBgMusic();
  };

  const handlePlayAgain = () => {
    game.startNewGame(difficulty);
    timer.reset();
    timer.start();
    setPhase('playing');
    setWinStats(null);
  };

  const handleNewGame = () => {
    timer.reset();
    setPhase('welcome');
    setWinStats(null);
  };

  const handleToggleMute = () => {
    audioEngine.initialize(); // No-op if already initialised
    setIsMuted(audioEngine.toggleMute());
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center py-8 px-4">
      <ParticleBackground />

      {/* Subtle CRT scanline overlay */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background:
            'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,212,255,0.011) 3px, rgba(0,212,255,0.011) 4px)',
        }}
      />

      {/* Narrow on mobile, wider on tablet/desktop */}
      <div className="relative z-10 w-full max-w-sm sm:max-w-md lg:max-w-lg">
        <Header />

        {/* ── WELCOME SCREEN ── */}
        {phase === 'welcome' && (
          <div className="welcome-card p-6 sm:p-8 scanlines">
            <div className="mb-8 text-center">
              <p
                className="text-base leading-relaxed"
                style={{ fontFamily: 'Rajdhani, sans-serif', color: 'rgba(0,212,255,0.68)', lineHeight: 1.8 }}
              >
                Fill the 6×6 grid so every row, column,<br />
                and 2×3 box contains the numbers 1–6.
              </p>
            </div>

            <DifficultySelector
              selected={difficulty}
              onSelect={setDifficulty}
              onStart={() => handleStart(difficulty)}
            />

            <div className="mt-6 flex justify-center">
              <button
                type="button"
                className={`action-btn px-4 py-2 text-sm ${isMuted ? 'action-btn-purple' : 'action-btn-cyan'}`}
                onClick={handleToggleMute}
                aria-label={isMuted ? 'Enable sound' : 'Disable sound'}
                aria-pressed={isMuted}
              >
                <span aria-hidden="true">{isMuted ? '🔇' : '🔊'}</span>
                <span>{isMuted ? 'Sound Off' : 'Sound On'}</span>
              </button>
            </div>
          </div>
        )}

        {/* ── PLAYING / WON SCREEN ── */}
        {(phase === 'playing' || phase === 'won') && (
          <main className="game-card p-4 sm:p-5 scanlines flex flex-col gap-4">
            <Controls
              formattedTime={timer.formattedTime}
              mistakes={game.mistakes}
              difficulty={game.difficulty}
              isNoteMode={game.isNoteMode}
              isMuted={isMuted}
              onHint={game.useHint}
              onReset={game.resetBoard}
              onNewGame={handleNewGame}
              onToggleNotes={game.toggleNoteMode}
              onToggleMute={handleToggleMute}
            />

            <Board
              board={game.board}
              selectedCell={game.selectedCell}
              onSelectCell={game.selectCell}
            />

            <NumberPad
              onNumber={game.enterNumber}
              onErase={game.eraseCell}
              isNoteMode={game.isNoteMode}
              disabled={game.isComplete}
            />

            <p
              aria-hidden="true"
              className="text-center text-xs"
              style={{
                fontFamily: 'Rajdhani, sans-serif',
                color: 'rgba(0,212,255,0.3)',
                letterSpacing: '0.1em',
              }}
            >
              Arrows to navigate · N for notes · 1–6 to enter
            </p>
          </main>
        )}

        {/* ── WIN OVERLAY ── */}
        {phase === 'won' && winStats && (
          <WinAnimation
            stats={winStats}
            onPlayAgain={handlePlayAgain}
            onNewGame={handleNewGame}
          />
        )}
      </div>
    </div>
  );
}
