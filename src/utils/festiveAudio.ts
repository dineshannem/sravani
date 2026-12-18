// Procedural Web Audio API sound & studio celesta + warm winter pad ambience engine

class FestiveAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private ambienceTimer: number | null = null;
  private isPlayingAmbience = false;
  private stepIndex = 0;

  // Warm D-major winter celesta & harp arpeggio notes (Hz)
  private readonly melodyNotes: Array<{ freq: number; dur: number; harmony?: number; bass?: number }> = [
    { freq: 587.33, dur: 0.9, harmony: 293.66, bass: 146.83 }, // D5 + D4 + D3
    { freq: 659.25, dur: 0.45 }, // E5
    { freq: 587.33, dur: 0.9 }, // D5
    { freq: 493.88, dur: 1.35, harmony: 246.94, bass: 123.47 }, // B4 + B3 + B2
    { freq: 587.33, dur: 0.9, harmony: 293.66, bass: 146.83 }, // D5
    { freq: 659.25, dur: 0.45 }, // E5
    { freq: 587.33, dur: 0.9 }, // D5
    { freq: 493.88, dur: 1.35, harmony: 196.0, bass: 98.0 }, // B4 + G3 + G2
    { freq: 880.0, dur: 0.9, harmony: 329.63, bass: 164.81 }, // A5 + E4
    { freq: 880.0, dur: 0.45 }, // A5
    { freq: 739.99, dur: 1.35, harmony: 293.66, bass: 146.83 }, // F#5 + D4
    { freq: 783.99, dur: 0.9, harmony: 246.94, bass: 123.47 }, // G5 + B3
    { freq: 783.99, dur: 0.45 }, // G5
    { freq: 587.33, dur: 1.35, harmony: 220.0, bass: 110.0 }, // D5 + A3
    { freq: 659.25, dur: 0.9, harmony: 246.94 }, // E5 + B3
    { freq: 659.25, dur: 0.45 }, // E5
    { freq: 783.99, dur: 0.9 }, // G5
    { freq: 739.99, dur: 0.45 }, // F#5
    { freq: 659.25, dur: 0.45 }, // E5
    { freq: 587.33, dur: 1.6, harmony: 293.66, bass: 146.83 }, // D5 + D4
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.28;

      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.value = 3400;
      this.filterNode.Q.value = 0.7;

      this.filterNode.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playBellTone(freq: number, duration: number, volume = 0.14, delay = 0, type: OscillatorType = 'sine') {
    const ctx = this.ensureContext();
    if (!ctx || !this.filterNode) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const shimmer = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const shimmerGain = ctx.createGain();
    const overGain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    // Subtle celesta detune shimmer
    shimmer.type = 'sine';
    shimmer.frequency.setValueAtTime(freq * 1.0025, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    shimmerGain.gain.setValueAtTime(0.0001, now);
    shimmerGain.gain.exponentialRampToValueAtTime(volume * 0.45, now + 0.03);
    shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.9);

    overGain.gain.setValueAtTime(0.0001, now);
    overGain.gain.exponentialRampToValueAtTime(volume * 0.18, now + 0.015);
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.55);

    osc.connect(gain);
    shimmer.connect(shimmerGain);
    overtone.connect(overGain);
    gain.connect(this.filterNode);
    shimmerGain.connect(this.filterNode);
    overGain.connect(this.filterNode);

    osc.start(now);
    shimmer.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.06);
    shimmer.stop(now + duration + 0.06);
    overtone.stop(now + duration + 0.06);
  }

  private playWarmPad(freq: number, duration: number, volume = 0.045) {
    const ctx = this.ensureContext();
    if (!ctx || !this.filterNode) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.filterNode);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  public startAmbience() {
    if (this.isPlayingAmbience) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.isPlayingAmbience = true;
    this.stepIndex = 0;

    const scheduleNext = () => {
      if (!this.isPlayingAmbience) return;
      const note = this.melodyNotes[this.stepIndex % this.melodyNotes.length];
      this.playBellTone(note.freq, note.dur * 1.55, 0.1, 0, 'sine');
      if (note.harmony) {
        this.playBellTone(note.harmony, note.dur * 2.0, 0.055, 0.03, 'triangle');
      }
      if (note.bass) {
        this.playWarmPad(note.bass, note.dur * 2.6, 0.048);
      }
      this.stepIndex += 1;
      this.ambienceTimer = window.setTimeout(scheduleNext, note.dur * 640);
    };

    scheduleNext();
  }

  public stopAmbience() {
    this.isPlayingAmbience = false;
    if (this.ambienceTimer !== null) {
      window.clearTimeout(this.ambienceTimer);
      this.ambienceTimer = null;
    }
  }

  public toggleAmbience(): boolean {
    if (this.isPlayingAmbience) {
      this.stopAmbience();
      return false;
    }
    this.startAmbience();
    return true;
  }

  public getIsPlaying(): boolean {
    return this.isPlayingAmbience;
  }

  public playSparkleChime() {
    const notes = [880, 1174.66, 1318.51, 1760];
    notes.forEach((n, idx) => {
      this.playBellTone(n, 0.75, 0.08, idx * 0.065, 'sine');
    });
  }

  public playBoxShake() {
    const ctx = this.ensureContext();
    if (!ctx || !this.filterNode) return;
    const bells = [2093, 2349.32, 2637.02, 3135.96];
    bells.forEach((f, idx) => {
      this.playBellTone(f, 0.25, 0.045, idx * 0.055, 'triangle');
    });
  }

  public playRibbonUntie() {
    this.playBellTone(659.25, 0.45, 0.09, 0, 'sine');
    this.playBellTone(987.77, 0.6, 0.09, 0.12, 'sine');
    this.playBellTone(1318.51, 0.8, 0.09, 0.24, 'sine');
  }

  public playGiftBurst() {
    const chord = [293.66, 440, 587.33, 739.99, 880, 1174.66, 1479.98];
    chord.forEach((freq, i) => {
      this.playBellTone(freq, 2.2, 0.11, i * 0.04, i < 2 ? 'triangle' : 'sine');
    });
  }

  public playCardTransition() {
    this.playBellTone(1046.5, 0.4, 0.06, 0, 'sine');
    this.playBellTone(1318.51, 0.5, 0.055, 0.06, 'sine');
  }

  public playClueReveal() {
    const notes = [392.0, 466.16, 587.33, 783.99];
    notes.forEach((f, i) => {
      this.playBellTone(f, 1.0, 0.08, i * 0.11, 'triangle');
    });
  }

  public playDiceRoll() {
    const clicks = [520, 680, 590, 740, 880];
    clicks.forEach((f, i) => {
      this.playBellTone(f, 0.14, 0.055, i * 0.065, 'triangle');
    });
    this.playBellTone(1174.66, 0.5, 0.09, 0.36, 'sine');
  }

  public playSwapPass(direction: 'LEFT' | 'RIGHT') {
    const seq = direction === 'LEFT' ? [659.25, 880, 1174.66] : [1174.66, 880, 659.25];
    seq.forEach((f, i) => {
      this.playBellTone(f, 0.35, 0.075, i * 0.055, 'sine');
    });
  }

  public playEggFound(isFinal = false) {
    const notes = isFinal ? [587.33, 739.99, 880, 1174.66, 1479.98] : [783.99, 987.77, 1174.66];
    notes.forEach((f, i) => {
      this.playBellTone(f, 0.65, 0.09, i * 0.07, 'sine');
    });
  }

  public playDecoyMiss() {
    this.playBellTone(261.63, 0.25, 0.06, 0, 'triangle');
    this.playBellTone(220.0, 0.3, 0.05, 0.08, 'triangle');
  }

  public playHintPulse() {
    this.playBellTone(1046.5, 0.45, 0.055, 0, 'sine');
    this.playBellTone(1567.98, 0.55, 0.05, 0.09, 'sine');
  }
}

export const festiveAudio = new FestiveAudioEngine();
