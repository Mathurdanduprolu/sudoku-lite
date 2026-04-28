type ACtx = AudioContext;

/** Manages all game audio via the Web Audio API (no external files). */
class AudioEngine {
  private ctx: ACtx | null = null;
  private masterGain: GainNode | null = null;
  private bgOscillators: OscillatorNode[] = [];
  private bgGains: GainNode[] = [];
  private bgStarted = false;
  private _muted = false;

  get muted(): boolean { return this._muted; }

  /** Must be called inside a user-gesture handler to satisfy browser autoplay policy. */
  initialize(): void {
    if (this.ctx) return;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;

    this.ctx = new Ctx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 1;
    this.masterGain.connect(this.ctx.destination);
  }

  private get isReady(): boolean {
    return !!(this.ctx && this.masterGain && !this._muted);
  }

  toggleMute(): boolean {
    this._muted = !this._muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this._muted ? 0 : 1,
        this.ctx.currentTime,
        0.05
      );
    }
    // Resume AudioContext if needed (browser may suspend it)
    if (!this._muted && this.ctx?.state === 'suspended') {
      this.ctx.resume();
    }
    if (!this._muted && !this.bgStarted) {
      this.startBgMusic();
    }
    return this._muted;
  }

  /** Starts a subtle ambient sci-fi loop using oscillators. */
  startBgMusic(): void {
    if (!this.ctx || !this.masterGain || this.bgStarted) return;
    this.bgStarted = true;

    const ctx = this.ctx;
    const master = this.masterGain;

    // Low bass drone at A1
    const bassOsc = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bassOsc.type = 'sine';
    bassOsc.frequency.value = 55;
    bassGain.gain.value = 0.06;
    bassOsc.connect(bassGain);
    bassGain.connect(master);
    bassOsc.start();
    this.bgOscillators.push(bassOsc);
    this.bgGains.push(bassGain);

    // Mid-range pad — Am7 chord (A, E, G, C)
    const padFrequencies = [220, 329.63, 392, 261.63];
    padFrequencies.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.value = freq;

      // Slight detuning for warmth
      osc.detune.value = i % 2 === 0 ? 3 : -3;

      // LFO tremolo
      lfo.type = 'sine';
      lfo.frequency.value = 0.08 + i * 0.04;
      lfoGain.gain.value = 0.015;

      gain.gain.value = 0.025;

      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      osc.connect(gain);
      gain.connect(master);

      osc.start();
      lfo.start();

      this.bgOscillators.push(osc, lfo);
      this.bgGains.push(gain, lfoGain);
    });

    // High shimmer at A5
    const shimmerOsc = ctx.createOscillator();
    const shimmerGain = ctx.createGain();
    const shimmerLfo = ctx.createOscillator();
    const shimmerLfoGain = ctx.createGain();

    shimmerOsc.type = 'sine';
    shimmerOsc.frequency.value = 880;
    shimmerLfo.frequency.value = 0.15;
    shimmerLfoGain.gain.value = 0.008;
    shimmerGain.gain.value = 0.008;

    shimmerLfo.connect(shimmerLfoGain);
    shimmerLfoGain.connect(shimmerGain.gain);
    shimmerOsc.connect(shimmerGain);
    shimmerGain.connect(master);

    shimmerOsc.start();
    shimmerLfo.start();

    this.bgOscillators.push(shimmerOsc, shimmerLfo);
    this.bgGains.push(shimmerGain, shimmerLfoGain);
  }

  stopBgMusic(): void {
    this.bgOscillators.forEach(osc => { try { osc.stop(); } catch { /* already stopped */ } });
    this.bgOscillators = [];
    this.bgGains = [];
    this.bgStarted = false;
  }

  /** Short electronic blip for cell selection. */
  playSelect(): void {
    if (!this.isReady) return;
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 660;
    gain.gain.setValueAtTime(0.07, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
    osc.connect(gain);
    gain.connect(this.masterGain!);
    osc.start();
    osc.stop(ctx.currentTime + 0.08);
  }

  /** Soft digital click for correct number input. */
  playInput(): void {
    if (!this.isReady) return;
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(500, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(this.masterGain!);
    osc.start();
    osc.stop(ctx.currentTime + 0.12);
  }

  /** Harsh buzz for wrong number entry. */
  playError(): void {
    if (!this.isReady) return;
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = 120;
    gain.gain.setValueAtTime(0.09, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(this.masterGain!);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  }

  /** Ascending arpeggio for hint reveal. */
  playHint(): void {
    if (!this.isReady) return;
    const ctx = this.ctx!;
    const freqs = [261.63, 329.63, 392, 523.25]; // C4 E4 G4 C5
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + i * 0.1;
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.35);
    });
  }

  /** Triumphant fanfare for puzzle completion. */
  playWin(): void {
    if (!this.isReady) return;
    const ctx = this.ctx!;

    // Rising arpeggio then chord
    const melody = [
      { freq: 261.63, t: 0 },
      { freq: 329.63, t: 0.12 },
      { freq: 392,    t: 0.24 },
      { freq: 523.25, t: 0.36 },
      { freq: 659.25, t: 0.52 },
      { freq: 783.99, t: 0.64 },
      { freq: 1046.5, t: 0.8 },
    ];

    melody.forEach(({ freq, t }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + t;
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.6);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + 0.6);
    });

    // Final chord sustained
    [523.25, 659.25, 783.99].forEach(freq => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + 1.0;
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 1.5);
    });
  }

  destroy(): void {
    this.stopBgMusic();
    this.ctx?.close();
    this.ctx = null;
    this.masterGain = null;
  }
}

// Module-level singleton so audio state persists across renders
export const audioEngine = new AudioEngine();
