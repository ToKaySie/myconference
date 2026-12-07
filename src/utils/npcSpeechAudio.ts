// Synthesizes gentle Animal Crossing-style NPC syllable blips via Web Audio API.

const PENTATONIC_RATIOS = [1, 1.122, 1.26, 1.498, 1.682, 2];

class NpcSpeechSynth {
  private ctx: AudioContext | null = null;
  private lastBlipAt = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  unlock(): void {
    this.ensureContext();
  }

  playSyllable(char: string, index: number, muted: boolean): void {
    if (muted) return;
    if (!char || /[\s.,;:!?’'"()\-—]/.test(char)) return;
    // Play roughly every 2 characters for natural syllabic cadence
    if (index % 2 !== 0) return;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const nowMs = performance.now();
    if (nowMs - this.lastBlipAt < 55) return;
    this.lastBlipAt = nowMs;

    try {
      const now = ctx.currentTime;
      const code = char.toLowerCase().charCodeAt(0);
      const ratio = PENTATONIC_RATIOS[(code + index) % PENTATONIC_RATIOS.length];
      const baseFreq = 440;
      const jitter = ((code % 7) - 3) * 6;
      const startFreq = baseFreq * ratio + jitter;

      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(startFreq * 1.07, now + 0.042);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1450, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.062);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.068);
    } catch {
      // Ignore audio errors cleanly in constrained environments.
    }
  }
}

export const npcSpeechAudio = new NpcSpeechSynth();
