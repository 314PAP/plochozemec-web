export type MusicMood =
  | 'menu'
  | 'map'
  | 'adventure'
  | 'ocean'
  | 'ice'
  | 'lab'
  | 'factory'
  | 'studio'
  | 'cosmic'
  | 'portal'
  | 'danger'
  | 'boss'
  | 'boss_rush';

export interface ChordSpec {
  rootHz: number;
  notesHz: number[];
}

export interface MoodConfig {
  bpm: number;
  cutoffHz: number;
  chords: ChordSpec[];
  padGain: number;
  bassGain: number;
  arpGain: number;
  drumGain: number;
  arpPattern: number[];
  doubleBass: boolean;
  kickSteps: number[];
  snareSteps: number[];
  hatSteps: number[];
  padWave: OscillatorType;
  bassWave: OscillatorType;
  arpWave: OscillatorType;
}

const hz = (midi: number): number => 440 * Math.pow(2, (midi - 69) / 12);

const chord = (bassMidi: number, notesMidi: number[]): ChordSpec => ({
  rootHz: hz(bassMidi),
  notesHz: notesMidi.map(hz),
});

// Warm, consonant chord progressions with gentle frequencies (never shrill)
export const MOOD_CONFIGS: Record<MusicMood, MoodConfig> = {
  menu: {
    bpm: 92,
    cutoffHz: 980,
    chords: [
      chord(45, [57, 60, 64, 67]), // Am7
      chord(41, [53, 57, 60, 64]), // Fmaj7
      chord(48, [55, 60, 64, 67]), // Cmaj7
      chord(43, [55, 59, 62, 67]), // G
    ],
    padGain: 0.11,
    bassGain: 0.16,
    arpGain: 0.055,
    drumGain: 0.07,
    arpPattern: [0, 1, 2, 3, 2, 1, 2, 0],
    doubleBass: false,
    kickSteps: [0, 4, 8, 12],
    snareSteps: [4, 12],
    hatSteps: [2, 6, 10, 14],
    padWave: 'triangle',
    bassWave: 'sine',
    arpWave: 'sine',
  },
  map: {
    bpm: 98,
    cutoffHz: 1050,
    chords: [
      chord(48, [55, 60, 64, 69]), // C6
      chord(43, [55, 59, 62, 67]), // G
      chord(45, [57, 60, 64, 67]), // Am7
      chord(41, [53, 57, 60, 64]), // Fmaj7
    ],
    padGain: 0.1,
    bassGain: 0.15,
    arpGain: 0.06,
    drumGain: 0.065,
    arpPattern: [0, 2, 1, 3, 0, 2, 3, 1],
    doubleBass: false,
    kickSteps: [0, 6, 8, 14],
    snareSteps: [4, 12],
    hatSteps: [2, 4, 6, 10, 12, 14],
    padWave: 'sine',
    bassWave: 'triangle',
    arpWave: 'triangle',
  },
  adventure: {
    bpm: 112,
    cutoffHz: 1220,
    chords: [
      chord(45, [57, 60, 64, 67]), // Am
      chord(41, [53, 57, 60, 64]), // F
      chord(48, [55, 60, 64, 67]), // C
      chord(43, [55, 59, 62, 67]), // G
    ],
    padGain: 0.09,
    bassGain: 0.16,
    arpGain: 0.065,
    drumGain: 0.11,
    arpPattern: [0, 2, 1, 2, 3, 2, 1, 0],
    doubleBass: true,
    kickSteps: [0, 4, 8, 12],
    snareSteps: [4, 12],
    hatSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    padWave: 'triangle',
    bassWave: 'triangle',
    arpWave: 'triangle',
  },
  ice: {
    bpm: 100,
    cutoffHz: 1160,
    chords: [
      chord(40, [52, 55, 59, 62]), // Em7
      chord(48, [55, 60, 64, 67]), // Cmaj7
      chord(43, [55, 59, 62, 66]), // Gmaj7
      chord(38, [50, 54, 57, 62]), // D
    ],
    padGain: 0.11,
    bassGain: 0.14,
    arpGain: 0.06,
    drumGain: 0.06,
    arpPattern: [0, 3, 2, 1, 0, 2, 3, 2],
    doubleBass: false,
    kickSteps: [0, 8],
    snareSteps: [6, 14],
    hatSteps: [2, 6, 10, 14],
    padWave: 'sine',
    bassWave: 'sine',
    arpWave: 'sine',
  },
  lab: {
    bpm: 108,
    cutoffHz: 1020,
    chords: [
      chord(38, [50, 53, 57, 60]), // Dm7
      chord(46, [53, 58, 62, 65]), // Bbmaj7
      chord(48, [55, 60, 64, 67]), // C
      chord(45, [57, 60, 64, 67]), // Am7
    ],
    padGain: 0.095,
    bassGain: 0.17,
    arpGain: 0.06,
    drumGain: 0.105,
    arpPattern: [0, 1, 3, 2, 0, 2, 1, 3],
    doubleBass: true,
    kickSteps: [0, 3, 8, 11],
    snareSteps: [4, 12],
    hatSteps: [2, 6, 10, 14],
    padWave: 'triangle',
    bassWave: 'triangle',
    arpWave: 'sine',
  },
  ocean: {
    bpm: 102,
    cutoffHz: 1120,
    chords: [
      chord(43, [55, 59, 62, 66]), // Gmaj7
      chord(40, [52, 55, 59, 62]), // Em7
      chord(48, [55, 60, 64, 67]), // Cmaj7
      chord(38, [50, 54, 57, 60]), // D7
    ],
    padGain: 0.12,
    bassGain: 0.15,
    arpGain: 0.058,
    drumGain: 0.072,
    arpPattern: [0, 1, 2, 1, 3, 2, 1, 2],
    doubleBass: false,
    kickSteps: [0, 6, 8, 12],
    snareSteps: [4, 12],
    hatSteps: [2, 6, 10, 14],
    padWave: 'sine',
    bassWave: 'sine',
    arpWave: 'sine',
  },
  factory: {
    bpm: 116,
    cutoffHz: 1140,
    chords: [
      chord(38, [50, 53, 57, 60]), // Dm7
      chord(43, [55, 59, 62, 65]), // G7
      chord(41, [53, 57, 60, 64]), // Fmaj7
      chord(45, [57, 60, 64, 67]), // Am7
    ],
    padGain: 0.09,
    bassGain: 0.175,
    arpGain: 0.068,
    drumGain: 0.12,
    arpPattern: [0, 2, 3, 1, 0, 3, 2, 1],
    doubleBass: true,
    kickSteps: [0, 4, 8, 10, 12],
    snareSteps: [4, 12],
    hatSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    padWave: 'triangle',
    bassWave: 'triangle',
    arpWave: 'triangle',
  },
  studio: {
    bpm: 106,
    cutoffHz: 1200,
    chords: [
      chord(41, [53, 57, 60, 64]), // Fmaj7
      chord(45, [57, 60, 64, 67]), // Am7
      chord(38, [50, 53, 57, 60]), // Dm7
      chord(46, [53, 58, 62, 65]), // Bbmaj7
    ],
    padGain: 0.105,
    bassGain: 0.16,
    arpGain: 0.062,
    drumGain: 0.095,
    arpPattern: [0, 1, 3, 2, 1, 3, 0, 2],
    doubleBass: true,
    kickSteps: [0, 4, 8, 14],
    snareSteps: [4, 12],
    hatSteps: [2, 4, 6, 10, 12, 14],
    padWave: 'triangle',
    bassWave: 'sine',
    arpWave: 'triangle',
  },
  cosmic: {
    bpm: 96,
    cutoffHz: 1080,
    chords: [
      chord(40, [52, 55, 59, 62]), // Em7
      chord(45, [57, 60, 64, 67]), // Am7
      chord(48, [55, 60, 64, 69]), // C6
      chord(47, [54, 59, 62, 66]), // Bm7
    ],
    padGain: 0.125,
    bassGain: 0.145,
    arpGain: 0.056,
    drumGain: 0.058,
    arpPattern: [0, 3, 1, 2, 3, 0, 2, 1],
    doubleBass: false,
    kickSteps: [0, 8],
    snareSteps: [6, 14],
    hatSteps: [2, 6, 10, 14],
    padWave: 'sine',
    bassWave: 'sine',
    arpWave: 'sine',
  },
  portal: {
    bpm: 118,
    cutoffHz: 1350,
    chords: [
      chord(41, [53, 57, 60, 64]), // Fmaj7
      chord(43, [55, 59, 62, 67]), // G
      chord(45, [57, 60, 64, 67]), // Am7
      chord(48, [55, 60, 64, 67]), // Cmaj7
    ],
    padGain: 0.1,
    bassGain: 0.16,
    arpGain: 0.07,
    drumGain: 0.115,
    arpPattern: [0, 1, 2, 3, 2, 3, 1, 2],
    doubleBass: true,
    kickSteps: [0, 4, 8, 12],
    snareSteps: [4, 12],
    hatSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    padWave: 'triangle',
    bassWave: 'triangle',
    arpWave: 'triangle',
  },
  danger: {
    bpm: 122,
    cutoffHz: 1080,
    chords: [
      chord(45, [57, 60, 64, 67]), // Am
      chord(43, [55, 59, 62, 67]), // G
      chord(41, [53, 57, 60, 64]), // F
      chord(40, [52, 56, 59, 64]), // E
    ],
    padGain: 0.09,
    bassGain: 0.18,
    arpGain: 0.06,
    drumGain: 0.12,
    arpPattern: [0, 2, 0, 3, 1, 2, 0, 1],
    doubleBass: true,
    kickSteps: [0, 4, 8, 10, 12],
    snareSteps: [4, 12],
    hatSteps: [2, 6, 10, 14],
    padWave: 'triangle',
    bassWave: 'triangle',
    arpWave: 'sine',
  },
  boss: {
    bpm: 128,
    cutoffHz: 1180,
    chords: [
      chord(45, [57, 60, 64, 67]), // Am7
      chord(41, [53, 57, 60, 65]), // F
      chord(38, [50, 53, 57, 62]), // Dm
      chord(40, [52, 56, 59, 64]), // E
    ],
    padGain: 0.095,
    bassGain: 0.2,
    arpGain: 0.068,
    drumGain: 0.13,
    arpPattern: [0, 2, 3, 2, 1, 3, 2, 0],
    doubleBass: true,
    kickSteps: [0, 2, 4, 8, 10, 12],
    snareSteps: [4, 12],
    hatSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    padWave: 'triangle',
    bassWave: 'triangle',
    arpWave: 'triangle',
  },
  boss_rush: {
    bpm: 134,
    cutoffHz: 1240,
    chords: [
      chord(40, [52, 55, 59, 62]), // Em7
      chord(48, [55, 60, 64, 67]), // C
      chord(45, [57, 60, 64, 67]), // Am
      chord(47, [54, 59, 62, 66]), // Bm/B
    ],
    padGain: 0.09,
    bassGain: 0.2,
    arpGain: 0.07,
    drumGain: 0.135,
    arpPattern: [0, 3, 2, 3, 1, 2, 3, 0],
    doubleBass: true,
    kickSteps: [0, 4, 6, 8, 12, 14],
    snareSteps: [4, 12],
    hatSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    padWave: 'triangle',
    bassWave: 'triangle',
    arpWave: 'triangle',
  },
};
