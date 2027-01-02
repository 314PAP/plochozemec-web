/**
 * Direct audible confirmation tones for mobile unlock and Settings "Test zvuku".
 * Uses bright mid-range harmonics (523–1046 Hz) that project clearly on phone speakers.
 */
export function playAudibleTestMelody(ctx: AudioContext, peakVolume = 0.34): void {
  const now = ctx.currentTime + 0.01;
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 - E5 - G5 - C6
  const safePeak = Math.max(0.14, Math.min(0.45, peakVolume));

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(3600, now);
  filter.connect(ctx.destination);

  notes.forEach((hz, idx) => {
    const start = now + idx * 0.11;
    const dur = idx === notes.length - 1 ? 0.34 : 0.14;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(hz, start);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(safePeak, start + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g);
    g.connect(filter);
    osc.start(start);
    osc.stop(start + dur + 0.03);
  });
}

export function playSoftUiUnlockTick(ctx: AudioContext, sfxVolume: number): void {
  const now = ctx.currentTime + 0.005;
  const vol = Math.max(0.08, Math.min(0.24, sfxVolume * 0.22));
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(587.33, now);
  osc.frequency.exponentialRampToValueAtTime(880, now + 0.075);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(vol, now + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.11);
}

export function playSilentUnlockKick(ctx: AudioContext): void {
  const sr = Math.max(8000, Math.round(ctx.sampleRate || 44100));
  const silentBuf = ctx.createBuffer(1, 1, sr);
  const src = ctx.createBufferSource();
  src.buffer = silentBuf;
  src.connect(ctx.destination);
  src.start(0);
}
