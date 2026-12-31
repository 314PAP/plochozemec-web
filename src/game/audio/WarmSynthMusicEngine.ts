import { MOOD_CONFIGS, MoodConfig, MusicMood } from './warmSynthTracks';
export type { MusicMood };

export class WarmSynthMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private lowpass: BiquadFilterNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private timerId: number | null = null;
  private playing = false;
  private currentMood: MusicMood = 'menu';
  private volume = 0.55;
  private duckFactor = 1.0;
  private nextStepTime = 0;
  private stepIndex = 0;

  attachContext(ctx: AudioContext): void {
    if (this.ctx === ctx && this.masterGain) return;
    this.ctx = ctx;
    this.lowpass = ctx.createBiquadFilter();
    this.lowpass.type = 'lowpass';
    this.lowpass.frequency.value = MOOD_CONFIGS[this.currentMood].cutoffHz;
    this.lowpass.Q.value = 0.8;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 0.0001;

    this.lowpass.connect(this.masterGain);
    this.masterGain.connect(ctx.destination);
    this.noiseBuffer = this.createSoftNoiseBuffer(ctx);
  }

  private createSoftNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const len = Math.floor(ctx.sampleRate * 0.18);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      // Slightly smoothed pink-ish noise so drums never sound harsh or hissy
      const white = Math.random() * 2 - 1;
      last = last * 0.55 + white * 0.45;
      data[i] = last;
    }
    return buf;
  }

  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, Number.isFinite(volume) ? volume : 0.55));
    this.rampMasterGain(0.06);
  }

  setDucked(ducked: boolean): void {
    this.duckFactor = ducked ? 0.38 : 1.0;
    this.rampMasterGain(0.08);
  }

  setMood(mood: MusicMood): void {
    const changed = this.currentMood !== mood;
    this.currentMood = mood;
    if (changed && this.ctx && this.lowpass && this.masterGain) {
      const now = this.ctx.currentTime;
      // Smooth warm crossfade dip & filter sweep between biomes/situations
      this.lowpass.frequency.cancelScheduledValues(now);
      this.lowpass.frequency.setTargetAtTime(Math.max(480, MOOD_CONFIGS[mood].cutoffHz * 0.65), now, 0.08);
      this.lowpass.frequency.setTargetAtTime(MOOD_CONFIGS[mood].cutoffHz, now + 0.16, 0.3);
      if (this.playing) {
        const target = Math.max(0.0001, this.volume * this.duckFactor * 0.42);
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(Math.max(0.0001, target * 0.25), now, 0.06);
        this.masterGain.gain.setTargetAtTime(target, now + 0.18, 0.28);
      }
    }
  }

  playVictoryJingle(): void {
    if (!this.ctx || this.volume <= 0.01) return;
    const now = this.ctx.currentTime;
    const vol = Math.min(0.24, this.volume * 0.32);
    // Warm C-major ascending fanfare (no harsh high pitches)
    const notes = [261.63, 329.63, 392.0, 523.25, 659.25];
    notes.forEach((hz, idx) => {
      this.playDirectJingleNote(hz, now + idx * 0.095, idx === notes.length - 1 ? 0.58 : 0.22, vol, 'triangle');
    });
  }

  playDefeatJingle(): void {
    if (!this.ctx || this.volume <= 0.01) return;
    const now = this.ctx.currentTime;
    const vol = Math.min(0.22, this.volume * 0.28);
    // Soft descending minor motif
    const notes = [329.63, 293.66, 261.63, 220.0];
    notes.forEach((hz, idx) => {
      this.playDirectJingleNote(hz, now + idx * 0.13, idx === notes.length - 1 ? 0.55 : 0.22, vol, 'sine');
    });
  }

  private playDirectJingleNote(
    freq: number,
    time: number,
    dur: number,
    gainAmt: number,
    wave: OscillatorType
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, time);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, time);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gainAmt, time + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.ctx.destination);
    osc.start(time);
    osc.stop(time + dur + 0.04);
  }

  start(): void {
    if (!this.ctx || !this.masterGain || this.playing) return;
    this.playing = true;
    this.stepIndex = 0;
    this.nextStepTime = this.ctx.currentTime + 0.06;
    this.rampMasterGain(0.28);
    this.timerId = window.setInterval(() => this.schedulerTick(), 50);
  }

  stop(): void {
    this.playing = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.05);
    }
  }

  private rampMasterGain(tau: number): void {
    if (!this.ctx || !this.masterGain || !this.playing) return;
    const now = this.ctx.currentTime;
    // Keep music comfortably warm underneath crisp SFX
    const target = Math.max(0.0001, this.volume * this.duckFactor * 0.42);
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(target, now, tau);
  }

  private schedulerTick(): void {
    if (!this.playing || !this.ctx || !this.lowpass) return;
    if (this.ctx.state !== 'running') return;

    const cfg = MOOD_CONFIGS[this.currentMood];
    const stepDur = 60 / cfg.bpm / 4; // 16th note duration
    const lookahead = 0.16;

    while (this.nextStepTime < this.ctx.currentTime + lookahead) {
      this.scheduleStep(this.stepIndex, this.nextStepTime, stepDur, cfg);
      this.nextStepTime += stepDur;
      this.stepIndex = (this.stepIndex + 1) % 64;
    }
  }

  private scheduleStep(step: number, time: number, stepDur: number, cfg: MoodConfig): void {
    const stepInBar = step % 16;
    const barIdx = Math.floor(step / 16) % cfg.chords.length;
    const chordSpec = cfg.chords[barIdx];

    // 1. Warm sustained pad chord at bar start (soft attack & release — zero click)
    if (stepInBar === 0) {
      this.playPadChord(chordSpec.notesHz, time, stepDur * 15.2, cfg.padGain, cfg.padWave);
    }

    // 2. Smooth warm bassline
    if (stepInBar === 0 || stepInBar === 8 || (cfg.doubleBass && (stepInBar === 4 || stepInBar === 12))) {
      const oct = stepInBar === 12 ? 1.0 : 1.0;
      this.playTone(
        chordSpec.rootHz * oct,
        time,
        stepDur * (cfg.doubleBass ? 3.2 : 6.4),
        cfg.bassGain,
        cfg.bassWave,
        0.018
      );
    }

    // 3. Gentle chiptune/synthwave arpeggio on eighth notes (soft high frequencies!)
    if (stepInBar % 2 === 0) {
      const patternPos = (stepInBar / 2) % cfg.arpPattern.length;
      const noteIdx = cfg.arpPattern[patternPos] % chordSpec.notesHz.length;
      const noteHz = chordSpec.notesHz[noteIdx];
      // Slight gentle accent on beat 1 & 3
      const accent = stepInBar % 4 === 0 ? 1.0 : 0.72;
      this.playTone(noteHz, time, stepDur * 1.9, cfg.arpGain * accent, cfg.arpWave, 0.014);
    }

    // 4. Soft cozy percussion
    if (cfg.kickSteps.includes(stepInBar)) {
      this.playKick(time, cfg.drumGain);
    }
    if (cfg.snareSteps.includes(stepInBar)) {
      this.playSoftSnare(time, cfg.drumGain * 0.55);
    }
    if (cfg.hatSteps.includes(stepInBar)) {
      this.playSoftHat(time, cfg.drumGain * 0.28);
    }
  }

  private playPadChord(notesHz: number[], time: number, dur: number, gainAmt: number, wave: OscillatorType): void {
    if (!this.ctx || !this.lowpass) return;
    const perNote = gainAmt / Math.max(1, notesHz.length);
    for (let i = 0; i < notesHz.length; i++) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = wave;
      // Subtle stereo warmth detune
      osc.detune.setValueAtTime((i - 1.5) * 3.5, time);
      osc.frequency.setValueAtTime(notesHz[i], time);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(perNote, time + 0.14);
      g.gain.setValueAtTime(perNote * 0.85, time + Math.max(0.2, dur - 0.28));
      g.gain.linearRampToValueAtTime(0.0001, time + dur);
      osc.connect(g);
      g.connect(this.lowpass);
      osc.start(time);
      osc.stop(time + dur + 0.03);
    }
  }

  private playTone(
    freq: number,
    time: number,
    dur: number,
    gainAmt: number,
    wave: OscillatorType,
    attack: number
  ): void {
    if (!this.ctx || !this.lowpass) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, time);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gainAmt, time + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(g);
    g.connect(this.lowpass);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  private playKick(time: number, gainAmt: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(112, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.12);
    g.gain.setValueAtTime(gainAmt * 1.15, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.15);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.17);
  }

  private playSoftSnare(time: number, gainAmt: number): void {
    if (!this.ctx || !this.lowpass || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 950;
    filter.Q.value = 1.1;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gainAmt, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.lowpass);
    src.start(time);
    src.stop(time + 0.12);
  }

  private playSoftHat(time: number, gainAmt: number): void {
    if (!this.ctx || !this.lowpass || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 2600;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gainAmt, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.lowpass);
    src.start(time);
    src.stop(time + 0.05);
  }
}
