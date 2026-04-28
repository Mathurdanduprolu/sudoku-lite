/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        orbitron: ['Orbitron', 'sans-serif'],
        rajdhani: ['Rajdhani', 'sans-serif'],
      },
      colors: {
        'neon-cyan': '#00d4ff',
        'neon-purple': '#7b2fbe',
        'neon-green': '#00ff88',
        'neon-pink': '#ff2d8b',
        'space-dark': '#050510',
        'space-mid': '#0d0d2b',
        'space-light': '#1a1a4e',
      },
      keyframes: {
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%': { transform: 'translateX(-5px)' },
          '40%': { transform: 'translateX(5px)' },
          '60%': { transform: 'translateX(-5px)' },
          '80%': { transform: 'translateX(5px)' },
        },
        'glow-pulse': {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
        'float-up': {
          '0%': { transform: 'translateY(0) rotate(0deg)', opacity: '1' },
          '100%': { transform: 'translateY(-100vh) rotate(720deg)', opacity: '0' },
        },
        'win-scale': {
          '0%': { transform: 'scale(0.5)', opacity: '0' },
          '60%': { transform: 'scale(1.05)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        twinkle: {
          '0%, 100%': { opacity: '0.2' },
          '50%': { opacity: '1' },
        },
        'slide-in': {
          '0%': { transform: 'translateY(-20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'number-pop': {
          '0%': { transform: 'scale(0.5)', opacity: '0' },
          '80%': { transform: 'scale(1.1)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      animation: {
        shake: 'shake 0.4s ease',
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
        'float-up': 'float-up linear forwards',
        'win-scale': 'win-scale 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards',
        twinkle: 'twinkle ease-in-out infinite',
        'slide-in': 'slide-in 0.3s ease forwards',
        'number-pop': 'number-pop 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards',
      },
      boxShadow: {
        'neon-cyan': '0 0 10px rgba(0, 212, 255, 0.5), 0 0 30px rgba(0, 212, 255, 0.2)',
        'neon-purple': '0 0 10px rgba(123, 47, 190, 0.5), 0 0 30px rgba(123, 47, 190, 0.2)',
        'neon-green': '0 0 10px rgba(0, 255, 136, 0.5), 0 0 30px rgba(0, 255, 136, 0.2)',
        'cell-selected': 'inset 0 0 20px rgba(0, 212, 255, 0.3), 0 0 15px rgba(0, 212, 255, 0.4)',
        'cell-error': 'inset 0 0 20px rgba(255, 34, 68, 0.3), 0 0 10px rgba(255, 34, 68, 0.2)',
      },
    },
  },
  plugins: [],
}
