class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    endFreq?: number
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playTap(): void {
    this.playTone(520, 0.06, 'triangle', 0.05, 0, 420);
  }

  public playMoveX(): void {
    this.playTone(440, 0.1, 'triangle', 0.08, 0, 560);
  }

  public playMoveO(): void {
    this.playTone(360, 0.1, 'sine', 0.08, 0, 290);
  }

  public playWin(): void {
    this.playTone(523.25, 0.16, 'triangle', 0.09, 0);
    this.playTone(659.25, 0.16, 'triangle', 0.09, 0.09);
    this.playTone(783.99, 0.28, 'triangle', 0.1, 0.18);
  }

  public playDraw(): void {
    this.playTone(392, 0.15, 'sine', 0.07, 0);
    this.playTone(349.23, 0.22, 'sine', 0.07, 0.12);
  }

  public playEat(): void {
    this.playTone(460, 0.09, 'sine', 0.09, 0, 760);
    this.playTone(760, 0.09, 'triangle', 0.05, 0.05, 920);
  }

  public playGameOver(): void {
    this.playTone(330, 0.18, 'sawtooth', 0.05, 0, 240);
    this.playTone(233, 0.26, 'sawtooth', 0.05, 0.14, 150);
  }
}

export const soundService = new SoundEngine();
