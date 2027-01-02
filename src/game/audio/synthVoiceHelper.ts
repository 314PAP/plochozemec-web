import { AmbienceType, InstrumentVoice } from './musicTrackTypes';

interface VoiceRecipe {
  wave: OscillatorType;
  secondWave?: OscillatorType;
  detuneCents: number;
  attack: number;
  decayRatio: number;
  sustainRatio: number;
  filterHz: number;
  harmonicRatio?: number;
}

const VOICE_RECIPES: Record<InstrumentVoice, VoiceRecipe> = {
  pluck: { wave: 'triangle', secondWave: 'sine', detuneCents: 4, attack: 0.005, decayRatio: 0.45, sustainRatio: 0.15, filterHz: 1900, harmonicRatio: 2 },
  piano: { wave: 'triangle', secondWave: 'sine', detuneCents: 2, attack: 0.008, decayRatio: 0.55, sustainRatio: 0.18, filterHz: 1600, harmonicRatio: 2 },
  bell: { wave: 'sine', secondWave: 'triangle', detuneCents: 7, attack: 0.004, decayRatio: 0.72, sustainRatio: 0.12, filterHz: 2600, harmonicRatio: 3 },
  brass: { wave: 'sawtooth', secondWave: 'triangle', detuneCents: 5, attack: 0.035, decayRatio: 0.6, sustainRatio: 0.55, filterHz: 1150, harmonicRatio: 1 },
  synth: { wave: 'sawtooth', secondWave: 'square', detuneCents: 9, attack: 0.012, decayRatio: 0.65, sustainRatio: 0.45, filterHz: 1650, harmonicRatio: 1 },
  accordion: { wave: 'sawtooth', secondWave: 'square', detuneCents: 12, attack: 0.028, decayRatio: 0.7, sustainRatio: 0.62, filterHz: 1350, harmonicRatio: 1 },
  marimba: { wave: 'sine', secondWave: 'triangle', detuneCents: 0, attack: 0.004, decayRatio: 0.36, sustainRatio: 0.06, filterHz: 1800, harmonicRatio: 4 },
  flute: { wave: 'sine', secondWave: 'triangle', detuneCents: 3, attack: 0.045, decayRatio: 0.75, sustainRatio: 0.65, filterHz: 1450, harmonicRatio: 2 },
  pulse: { wave: 'square', secondWave: 'triangle', detuneCents: 6, attack: 0.006, decayRatio: 0.48, sustainRatio: 0.25, filterHz: 1550, harmonicRatio: 1 },
  harp: { wave: 'triangle', secondWave: 'sine', detuneCents: 3, attack: 0.006, decayRatio: 0.62, sustainRatio: 0.12, filterHz: 2100, harmonicRatio: 2 },
  organ: { wave: 'triangle', secondWave: 'sine', detuneCents: 6, attack: 0.025, decayRatio: 0.85, sustainRatio: 0.82, filterHz: 1500, harmonicRatio: 2 },
  celesta: { wave: 'sine', secondWave: 'sine', detuneCents: 4, attack: 0.005, decayRatio: 0.58, sustainRatio: 0.1, filterHz: 2800, harmonicRatio: 2 },
  strings: { wave: 'sawtooth', secondWave: 'triangle', detuneCents: 8, attack: 0.09, decayRatio: 0.85, sustainRatio: 0.75, filterHz: 1180, harmonicRatio: 1 },
  chip: { wave: 'square', detuneCents: 0, attack: 0.004, decayRatio: 0.42, sustainRatio: 0.22, filterHz: 1750 },
  choir: { wave: 'sine', secondWave: 'triangle', detuneCents: 11, attack: 0.12, decayRatio: 0.88, sustainRatio: 0.8, filterHz: 1050, harmonicRatio: 2 },
};

export function playInstrumentNote(
  ctx: AudioContext,
  dest: AudioNode,
  freq: number,
  time: number,
  dur: number,
  gainAmt: number,
  voice: InstrumentVoice,
  glideRatio = 1
): void {
  if (!Number.isFinite(freq) || freq <= 0 || !Number.isFinite(dur) || dur <= 0 || !Number.isFinite(gainAmt) || gainAmt <= 0) {
    return;
  }
  const recipe = VOICE_RECIPES[voice];
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = recipe.wave;
  osc.frequency.setValueAtTime(freq, time);
  if (glideRatio !== 1) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq * glideRatio), time + Math.min(0.18, dur * 0.8));
  }

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(4200, Math.max(1850, recipe.filterHz * 1.35)), time);

  const atk = Math.min(dur * 0.35, recipe.attack);
  const decEnd = time + Math.max(atk + 0.02, dur * recipe.decayRatio);
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(gainAmt, time + atk);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, gainAmt * recipe.sustainRatio), decEnd);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  osc.start(time);
  osc.stop(time + dur + 0.03);

  if (recipe.secondWave && recipe.harmonicRatio) {
    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    const harmonic = freq < 180 ? Math.max(2, recipe.harmonicRatio) : recipe.harmonicRatio;
    osc2.type = recipe.secondWave;
    osc2.frequency.setValueAtTime(freq * harmonic, time);
    osc2.detune.setValueAtTime(recipe.detuneCents, time);
    const subGain = gainAmt * (harmonic > 1 ? 0.34 : 0.44);
    g2.gain.setValueAtTime(0.0001, time);
    g2.gain.linearRampToValueAtTime(subGain, time + atk);
    g2.gain.exponentialRampToValueAtTime(0.0001, time + dur * 0.85);
    osc2.connect(g2);
    g2.connect(filter);
    osc2.start(time);
    osc2.stop(time + dur + 0.03);
  }
}

export function playBiomeAmbienceStep(
  ctx: AudioContext,
  dest: AudioNode,
  noiseBuffer: AudioBuffer | null,
  ambience: AmbienceType,
  stepInLoop: number,
  time: number
): void {
  if (ambience === 'none') return;
  const barStep = stepInLoop % 16;

  if (ambience === 'clock' && barStep % 4 === 0) {
    const isTick = barStep % 8 === 0;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isTick ? 1680 : 1240, time);
    osc.frequency.exponentialRampToValueAtTime(420, time + 0.025);
    g.gain.setValueAtTime(0.024, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.032);
    osc.connect(g);
    g.connect(dest);
    osc.start(time);
    osc.stop(time + 0.04);
    return;
  }

  if (ambience === 'birds' && (stepInLoop === 10 || stepInLoop === 42)) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    const base = stepInLoop === 10 ? 1580 : 1860;
    osc.frequency.setValueAtTime(base, time);
    osc.frequency.exponentialRampToValueAtTime(base * 1.24, time + 0.05);
    osc.frequency.exponentialRampToValueAtTime(base * 0.94, time + 0.11);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.022, time + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.13);
    osc.connect(g);
    g.connect(dest);
    osc.start(time);
    osc.stop(time + 0.15);
    return;
  }

  if (ambience === 'radio' && (stepInLoop === 14 || stepInLoop === 46)) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(stepInLoop === 14 ? 1320 : 990, time);
    g.gain.setValueAtTime(0.02, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.075);
    osc.connect(g);
    g.connect(dest);
    osc.start(time);
    osc.stop(time + 0.09);
    return;
  }

  if (!noiseBuffer) return;

  if ((ambience === 'wind' || ambience === 'ocean' || ambience === 'ripples') && barStep === 0) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(ambience === 'wind' ? 460 : 620, time);
    filter.frequency.linearRampToValueAtTime(ambience === 'ripples' ? 980 : 340, time + 0.85);
    filter.Q.value = ambience === 'ripples' ? 2.4 : 1.3;
    const g = ctx.createGain();
    const peak = ambience === 'ocean' ? 0.026 : 0.018;
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(peak, time + 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 1.05);
    src.connect(filter);
    filter.connect(g);
    g.connect(dest);
    src.start(time);
    src.stop(time + 1.1);
    return;
  }

  if (ambience === 'tv_static' && barStep % 8 === 2) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2100;
    filter.Q.value = 1.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.014, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.06);
    src.connect(filter);
    filter.connect(g);
    g.connect(dest);
    src.start(time);
    src.stop(time + 0.07);
    return;
  }

  if (ambience === 'parchment' && (barStep === 6 || barStep === 14)) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1600;
    filter.Q.value = 1.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.022, time + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.14);
    src.connect(filter);
    filter.connect(g);
    g.connect(dest);
    src.start(time);
    src.stop(time + 0.16);
    return;
  }

  if (ambience === 'thunder' && stepInLoop === 0) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(72, time);
    osc.frequency.exponentialRampToValueAtTime(38, time + 0.55);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.055, time + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.62);
    osc.connect(g);
    g.connect(dest);
    osc.start(time);
    osc.stop(time + 0.65);
  }
}
