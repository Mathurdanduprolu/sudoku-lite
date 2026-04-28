interface TimerProps {
  formattedTime: string;
}

export default function Timer({ formattedTime }: TimerProps) {
  return (
    <div className="flex flex-col items-center">
      <span className="text-xs text-cyan-400/50 uppercase tracking-widest mb-0.5" style={{ fontFamily: 'Rajdhani, sans-serif' }}>
        Time
      </span>
      <span
        className="text-xl font-bold text-cyan-300 tracking-wider"
        style={{ fontFamily: 'Orbitron, sans-serif', textShadow: '0 0 8px rgba(0,212,255,0.5)' }}
      >
        {formattedTime}
      </span>
    </div>
  );
}
