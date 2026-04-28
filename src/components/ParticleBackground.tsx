import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
  twinkleSpeed: number;
  twinkleDir: 1 | -1;
  colorTemplate: string;
}

const COLOR_TEMPLATES = [
  'rgba(150, 200, 255, VAL)',
  'rgba(180, 148, 255, VAL)',
  'rgba(100, 220, 255, VAL)',
  'rgba(200, 200, 255, VAL)',
];

function buildStars(w: number, h: number, count: number): Star[] {
  return Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    size: Math.random() * 1.6 + 0.3,
    speed: Math.random() * 0.14 + 0.03,
    opacity: Math.random() * 0.65 + 0.1,
    twinkleSpeed: Math.random() * 0.014 + 0.004,
    twinkleDir: (Math.random() > 0.5 ? 1 : -1) as 1 | -1,
    colorTemplate: COLOR_TEMPLATES[Math.floor(Math.random() * COLOR_TEMPLATES.length)],
  }));
}

export default function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;

    // Honour prefers-reduced-motion: show static stars only
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const setSize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    setSize();

    const STAR_COUNT = 180;
    let stars = buildStars(canvas.width, canvas.height, STAR_COUNT);
    let animId: number;

    if (reducedMotion) {
      // One-shot static render — no animation loop
      for (const s of stars) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = s.colorTemplate.replace('VAL', s.opacity.toFixed(2));
        ctx.fill();
      }
      // Still listen for resize to keep stars covering the canvas
      const onResize = () => {
        setSize();
        stars = buildStars(canvas.width, canvas.height, STAR_COUNT);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const s of stars) {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
          ctx.fillStyle = s.colorTemplate.replace('VAL', s.opacity.toFixed(2));
          ctx.fill();
        }
      };
      window.addEventListener('resize', onResize);
      return () => window.removeEventListener('resize', onResize);
    }

    // Animated path
    const onResize = () => {
      setSize();
      // Regenerate stars so they fill the new dimensions
      stars = buildStars(canvas.width, canvas.height, STAR_COUNT);
    };
    window.addEventListener('resize', onResize);

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const s of stars) {
        // Twinkle
        s.opacity += s.twinkleSpeed * s.twinkleDir;
        if (s.opacity >= 0.8)  { s.opacity = 0.8;  s.twinkleDir = -1; }
        if (s.opacity <= 0.06) { s.opacity = 0.06; s.twinkleDir =  1; }

        // Slow downward drift; wrap at bottom
        s.y += s.speed;
        if (s.y > canvas.height + 2) {
          s.y = -2;
          s.x = Math.random() * canvas.width;
        }

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = s.colorTemplate.replace('VAL', s.opacity.toFixed(2));
        ctx.fill();
      }

      animId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none"
    />
  );
}
