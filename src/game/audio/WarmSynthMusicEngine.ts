import { clampNextStepTime } from './audioUnlockHelpers';
import { MUSIC_TRACKS } from './musicTracksBonus';
import {
  computeHarmonisedJingleNotes,
  JingleKind,
  MusicTrackId,
  TrackConfig,
} from './musicTrackTypes';
import { playBiomeAmbienceStep, playInstrumentNote } from './synthVoiceHelper';

export type { MusicTrackId };

export interface MusicLayersState {
  bossIntensity: boolean;
  dangerHeartbeat: boolean;
  portalLift: boolean;
}

export class WarmSynthMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private lowpass: BiquadFilterNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private delaySendGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private timerId: number | null = null;
  private playing = false;
  private currentTrackId: MusicTrackId = 'menu';
  private layers: MusicLayersState = { bossIntensity: false, dangerHeartbeat: false, portalLift: false };
  private volume = 0.55;
  private duckFactor = 1.0;
  private pausedMuffled = false;
  private nextStepTime = 0;
  private stepIndex = 0;

  private getEffectiveCutoff(cfg: TrackConfig): number {
    if (this.pausedMuffled) return 860;
    return Math.min(3400, Math.max(2000, cfg.cutoffHz * 1.85));
  }

  attachContext(ctx: AudioContext): void {
    if (this.ctx === ctx && this.masterGain && ctx.state !== 'closed') return;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    this.playing = false;
    this.ctx = ctx;
    this.lowpass = ctx.createBiquadFilter();
    this.lowpass.type = 'lowpass';
    this.lowpass.frequency.value = this.getEffectiveCutoff(MUSIC_TRACKS[this.currentTrackId]);
    this.lowpass.Q.value = 0.65;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 0.0001;

    try {
      this.compressor = ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -16;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 4;
      this.compressor.attack.value = 0.008;
      this.compressor.release.value = 0.12;
    } catch {
      this.compressor = null;
    }

    // Gentle cathedral / spatial echo tail
    this.delayNode = ctx.createDelay(0.6);
    this.delayNode.delayTime.value = 0.24;
    this.delayFeedback = ctx.createGain();
    this.delayFeedback.gain.value = 0.24;
    this.delaySendGain = ctx.createGain();
    this.delaySendGain.gain.value = MUSIC_TRACKS[this.currentTrackId].reverbSend * 0.45;

    this.lowpass.connect(this.masterGain);
    this.lowpass.connect(this.delaySendGain);
    this.delaySendGain.connect(this.delayNode);
    this.delayNode.connect(this.delayFeedback);
    this.delayFeedback.connect(this.delayNode);
    this.delayNode.connect(this.masterGain);

    if (this.compressor) {
      this.masterGain.connect(this.compressor);
      this.compressor.connect(ctx.destination);
    } else {
      this.masterGain.connect(ctx.destination);
    }
    this.noiseBuffer = this.createSoftNoiseBuffer(ctx);
  }

  private createSoftNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const sr = Math.max(8000, Math.round(ctx.sampleRate || 44100));
    const len = Math.floor(sr * 0.22);
    const buf = ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = last * 0.58 + white * 0.42;
      data[i] = last;
    }
    return buf;
  }

  getCurrentTrack(): TrackConfig {
    return MUSIC_TRACKS[this.currentTrackId];
  }

  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, Number.isFinite(volume) ? volume : 0.55));
    this.rampMasterGain(0.06);
  }

  setDucked(ducked: boolean): void {
    this.duckFactor = ducked ? 0.4 : 1.0;
    this.rampMasterGain(0.08);
  }

  setPausedMuffled(muffled: boolean): void {
    if (this.pausedMuffled === muffled) return;
    this.pausedMuffled = muffled;
    this.updateFilterCutoff(0.12);
    this.rampMasterGain(0.12);
  }

  setLayers(next: MusicLayersState): void {
    this.layers = next;
  }

  setTrack(trackId: MusicTrackId): void {
    const changed = this.currentTrackId !== trackId;
    this.currentTrackId = trackId;
    const cfg = MUSIC_TRACKS[trackId];
    if (this.delaySendGain && this.ctx) {
      this.delaySendGain.gain.setTargetAtTime(cfg.reverbSend * 0.45, this.ctx.currentTime, 0.15);
    }
    if (this.delayFeedback && this.ctx) {
      this.delayFeedback.gain.setTargetAtTime(Math.min(0.42, cfg.reverbSend * 0.72), this.ctx.currentTime, 0.15);
    }
    if (changed && this.ctx && this.lowpass && this.masterGain) {
      const now = this.ctx.currentTime;
      const targetCutoff = this.getEffectiveCutoff(cfg);
      this.lowpass.frequency.cancelScheduledValues(now);
      this.lowpass.frequency.setTargetAtTime(Math.max(700, targetCutoff * 0.65), now, 0.06);
      this.lowpass.frequency.setTargetAtTime(targetCutoff, now + 0.14, 0.24);
      if (this.playing) {
        const target = this.computeTargetGain();
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(Math.max(0.0001, target * 0.35), now, 0.05);
        this.masterGain.gain.setTargetAtTime(target, now + 0.16, 0.22);
      }
    }
  }

  playJingle(kind: JingleKind): void {
    if (!this.ctx || this.volume <= 0) return;
    const now = this.ctx.currentTime;
    const cfg = MUSIC_TRACKS[this.currentTrackId];
    const notes = computeHarmonisedJingleNotes(cfg.rootMidi, kind);
    const vol = Math.min(0.42, Math.max(0.06, this.volume * (kind === 'collectible' ? 0.36 : 0.46)));
    const step = kind === 'victory' ? 0.095 : kind === 'defeat' ? 0.13 : kind === 'checkpoint' ? 0.085 : 0.065;
    notes.forEach((hz, idx) => {
      const isLast = idx === notes.length - 1;
      const dur = isLast ? (kind === 'collectible' ? 0.2 : 0.55) : 0.22;
      this.playDirectJingleNote(hz, now + idx * step, dur, vol, kind === 'defeat' ? 'sine' : 'triangle');
    });
  }

  private playDirectJingleNote(freq: number, time: number, dur: number, gainAmt: number, wave: OscillatorType): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, time);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2800, time);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gainAmt, time + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.compressor ?? this.ctx.destination);
    osc.start(time);
    osc.stop(time + dur + 0.04);
  }

  isPlaying(): boolean {
    return this.playing && this.timerId !== null;
  }

  resyncSchedule(): void {
    if (!this.ctx) return;
    this.nextStepTime = clampNextStepTime(this.nextStepTime, this.ctx.currentTime, 0.08, 0.03);
    if (this.playing && this.timerId === null) {
      this.timerId = window.setInterval(() => this.schedulerTick(), 45);
    }
  }

  start(): void {
    if (!this.ctx || !this.masterGain) return;
    if (this.playing && this.timerId !== null) {
      this.resyncSchedule();
      this.rampMasterGain(0.08);
      return;
    }
    this.playing = true;
    this.stepIndex = 0;
    this.nextStepTime = this.ctx.currentTime + 0.03;
    this.updateFilterCutoff(0.08);
    this.rampMasterGain(0.08);
    this.timerId = window.setInterval(() => this.schedulerTick(), 45);
    // Fire first tick immediately so tapping gives instant audible music
    this.schedulerTick();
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

  private computeTargetGain(): number {
    if (this.volume <= 0) return 0.0001;
    const pauseScale = this.pausedMuffled ? 0.62 : 1.0;
    return Math.max(0.0001, this.volume * this.duckFactor * pauseScale * 0.78);
  }

  private updateFilterCutoff(tau: number): void {
    if (!this.ctx || !this.lowpass) return;
    const target = this.getEffectiveCutoff(MUSIC_TRACKS[this.currentTrackId]);
    this.lowpass.frequency.cancelScheduledValues(this.ctx.currentTime);
    this.lowpass.frequency.setTargetAtTime(target, this.ctx.currentTime, tau);
  }

  private rampMasterGain(tau: number): void {
    if (!this.ctx || !this.masterGain || !this.playing) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(this.computeTargetGain(), now, tau);
  }

  private schedulerTick(): void {
    if (!this.playing || !this.ctx || !this.lowpass) return;
    if (this.ctx.state !== 'running') return;

    const cfg = MUSIC_TRACKS[this.currentTrackId];
    const tempoScale = this.layers.bossIntensity ? 1.06 : 1.0;
    const stepDur = 60 / (cfg.bpm * tempoScale) / 4;
    const lookahead = 0.16;

    this.nextStepTime = clampNextStepTime(this.nextStepTime, this.ctx.currentTime, 0.08, 0.03);

    while (this.nextStepTime < this.ctx.currentTime + lookahead) {
      this.scheduleStep(this.stepIndex, this.nextStepTime, stepDur, cfg);
      this.nextStepTime += stepDur;
      this.stepIndex = (this.stepIndex + 1) % 64;
    }
  }

  private scheduleStep(step: number, time: number, stepDur: number, cfg: TrackConfig): void {
    if (!this.ctx || !this.lowpass) return;
    const stepInBar = step % 16;
    const barIdx = Math.floor(step / 16) % cfg.chords.length;
    const chordSpec = cfg.chords[barIdx];

    if (stepInBar === 0) {
      this.playPadChord(chordSpec.notesHz, time, stepDur * 15.2, cfg.padGain, cfg.padVoice);
    }

    const bassHit = stepInBar === 0 || stepInBar === 8 || ((cfg.doubleBass || this.layers.bossIntensity) && (stepInBar === 4 || stepInBar === 12));
    if (bassHit) {
      const octShift = this.layers.bossIntensity && stepInBar === 12 ? 2.0 : 1.0;
      playInstrumentNote(this.ctx, this.lowpass, chordSpec.rootHz * octShift, time, stepDur * (cfg.doubleBass ? 3.1 : 6.2), cfg.bassGain, cfg.bassVoice);
    }

    // Distinct melodic motif
    const melodyDeg = cfg.melodySteps[stepInBar % cfg.melodySteps.length];
    if (melodyDeg !== null && melodyDeg !== undefined) {
      const freq = chordSpec.notesHz[melodyDeg % chordSpec.notesHz.length];
      const glide = cfg.id === 'world_9' && stepInBar % 8 === 2 ? 1.08 : 1.0;
      playInstrumentNote(this.ctx, this.lowpass, freq, time, stepDur * 2.5, cfg.leadGain, cfg.leadVoice, glide);
    } else if (stepInBar % 2 === 0) {
      const arpIdx = cfg.arpPattern[(stepInBar / 2) % cfg.arpPattern.length] % chordSpec.notesHz.length;
      const arpHz = chordSpec.notesHz[arpIdx] * (this.layers.portalLift ? 2 : 1);
      playInstrumentNote(this.ctx, this.lowpass, arpHz, time, stepDur * 1.75, cfg.leadGain * 0.52, cfg.leadVoice);
    }

    // Biome ambience layer
    playBiomeAmbienceStep(this.ctx, this.lowpass, this.noiseBuffer, cfg.ambience, step, time);

    // Drum layer + Boss intensity boost + Critical HP heartbeat
    const drumMult = this.layers.bossIntensity ? 1.25 : 1.0;
    if (cfg.kickSteps.includes(stepInBar) || (this.layers.bossIntensity && stepInBar % 4 === 0)) {
      this.playKick(time, cfg.drumGain * drumMult);
    }
    if (cfg.snareSteps.includes(stepInBar) || (this.layers.bossIntensity && (stepInBar === 4 || stepInBar === 12))) {
      this.playSoftSnare(time, cfg.drumGain * 0.55 * drumMult);
    }
    if (cfg.hatSteps.includes(stepInBar)) {
      this.playSoftHat(time, cfg.drumGain * 0.28);
    }
    if (this.layers.dangerHeartbeat && !this.pausedMuffled && (stepInBar === 0 || stepInBar === 3)) {
      this.playKick(time, 0.14);
    }
  }

  private playPadChord(notesHz: number[], time: number, dur: number, gainAmt: number, voice: TrackConfig['padVoice']): void {
    if (!this.ctx || !this.lowpass) return;
    const perNote = gainAmt / Math.max(1, notesHz.length);
    for (let i = 0; i < notesHz.length; i++) {
      playInstrumentNote(this.ctx, this.lowpass, notesHz[i], time, dur, perNote, voice);
    }
  }

  private playKick(time: number, gainAmt: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(148, time);
    osc.frequency.exponentialRampToValueAtTime(68, time + 0.12);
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
    filter.frequency.value = 960;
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
