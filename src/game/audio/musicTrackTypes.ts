export type MusicTrackId =
  | 'menu'
  | 'world_map'
  | 'boss_rush'
  | 'world_1'
  | 'world_2'
  | 'world_3'
  | 'world_4'
  | 'world_5'
  | 'world_6'
  | 'world_7'
  | 'world_8'
  | 'world_9'
  | 'world_10'
  | 'world_11'
  | 'world_12'
  | 'world_13'
  | 'world_14'
  | 'world_15'
  | 'world_16'
  | 'bonus_1'
  | 'bonus_2'
  | 'bonus_3'
  | 'bonus_4'
  | 'bonus_5'
  | 'bonus_6';

export type InstrumentVoice =
  | 'pluck'
  | 'piano'
  | 'bell'
  | 'brass'
  | 'synth'
  | 'accordion'
  | 'marimba'
  | 'flute'
  | 'pulse'
  | 'harp'
  | 'organ'
  | 'celesta'
  | 'strings'
  | 'chip'
  | 'choir';

export type AmbienceType =
  | 'none'
  | 'birds'
  | 'wind'
  | 'ripples'
  | 'clock'
  | 'tv_static'
  | 'ocean'
  | 'radio'
  | 'night'
  | 'parchment'
  | 'thunder';

export interface ChordSpec {
  rootHz: number;
  notesHz: number[];
}

export interface TrackConfig {
  id: MusicTrackId;
  titleCz: string;
  titleEn: string;
  bpm: number;
  rootMidi: number;
  cutoffHz: number;
  chords: ChordSpec[];
  leadVoice: InstrumentVoice;
  padVoice: InstrumentVoice;
  bassVoice: InstrumentVoice;
  ambience: AmbienceType;
  padGain: number;
  bassGain: number;
  leadGain: number;
  drumGain: number;
  reverbSend: number;
  melodySteps: (number | null)[];
  arpPattern: number[];
  doubleBass: boolean;
  kickSteps: number[];
  snareSteps: number[];
  hatSteps: number[];
}

export type JingleKind = 'victory' | 'defeat' | 'collectible' | 'checkpoint';

export function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function chord(bassMidi: number, notesMidi: number[]): ChordSpec {
  return {
    rootHz: midiToHz(bassMidi),
    notesHz: notesMidi.map(midiToHz),
  };
}

export function computeHarmonisedJingleNotes(rootMidi: number, kind: JingleKind): number[] {
  const base = Math.max(48, Math.min(64, rootMidi + 12));
  switch (kind) {
    case 'victory':
      return [base, base + 4, base + 7, base + 12, base + 16].map(midiToHz);
    case 'defeat':
      return [base + 7, base + 5, base + 3, base].map(midiToHz);
    case 'checkpoint':
      return [base + 4, base + 7, base + 12].map(midiToHz);
    case 'collectible':
      return [base + 12, base + 19].map(midiToHz);
  }
}
