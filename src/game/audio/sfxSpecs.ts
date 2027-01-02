export enum GameSoundEvent {
  JUMP = 'JUMP',
  DOUBLE_JUMP = 'DOUBLE_JUMP',
  LAND = 'LAND',
  BOUNCE = 'BOUNCE',
  FLYSWATTER_SWING = 'FLYSWATTER_SWING',
  FLYSWATTER_HIT_FLY = 'FLYSWATTER_HIT_FLY',
  COLLECTIBLE = 'COLLECTIBLE',
  ABILITY_UNLOCKED = 'ABILITY_UNLOCKED',
  SHIELD_HIT = 'SHIELD_HIT',
  SHIELD_BREAK = 'SHIELD_BREAK',
  PARRY = 'PARRY',
  REFLECT = 'REFLECT',
  TEA_BOOST = 'TEA_BOOST',
  SPRAY_FREEZE = 'SPRAY_FREEZE',
  BOSS_WARNING = 'BOSS_WARNING',
  BOSS_ENCOUNTER_START = 'BOSS_ENCOUNTER_START',
  PORTAL_OPEN = 'PORTAL_OPEN',
  COMBO_UP = 'COMBO_UP',
  HURT = 'HURT',
  GAME_OVER = 'GAME_OVER',
  VICTORY = 'VICTORY',
}

export interface SfxSpec {
  src: string;
  volume: number;
  fallbackStartHz: number;
  fallbackEndHz: number;
  fallbackMs: number;
  wave?: OscillatorType;
}

export const SFX_SPECS: Record<Exclude<GameSoundEvent, GameSoundEvent.BOSS_ENCOUNTER_START>, SfxSpec> = {
  [GameSoundEvent.JUMP]: { src: './audio/sfx_jump.wav', volume: 0.7, fallbackStartHz: 240, fallbackEndHz: 520, fallbackMs: 110, wave: 'triangle' },
  [GameSoundEvent.DOUBLE_JUMP]: { src: './audio/sfx_double_jump.wav', volume: 0.72, fallbackStartHz: 330, fallbackEndHz: 680, fallbackMs: 120, wave: 'triangle' },
  [GameSoundEvent.LAND]: { src: './audio/sfx_land.wav', volume: 0.5, fallbackStartHz: 140, fallbackEndHz: 90, fallbackMs: 75, wave: 'sine' },
  [GameSoundEvent.BOUNCE]: { src: './audio/sfx_bounce.wav', volume: 0.78, fallbackStartHz: 210, fallbackEndHz: 780, fallbackMs: 175, wave: 'triangle' },
  [GameSoundEvent.FLYSWATTER_SWING]: { src: './audio/sfx_slap.wav', volume: 0.82, fallbackStartHz: 420, fallbackEndHz: 140, fallbackMs: 95, wave: 'triangle' },
  [GameSoundEvent.FLYSWATTER_HIT_FLY]: { src: './audio/sfx_glober_pop.wav', volume: 0.88, fallbackStartHz: 260, fallbackEndHz: 640, fallbackMs: 140, wave: 'triangle' },
  [GameSoundEvent.COLLECTIBLE]: { src: './audio/sfx_collectible.wav', volume: 0.8, fallbackStartHz: 587, fallbackEndHz: 880, fallbackMs: 135, wave: 'sine' },
  [GameSoundEvent.ABILITY_UNLOCKED]: { src: './audio/sfx_ability_unlocked.wav', volume: 0.86, fallbackStartHz: 392, fallbackEndHz: 784, fallbackMs: 220, wave: 'triangle' },
  [GameSoundEvent.SHIELD_HIT]: { src: './audio/sfx_shield_hit.wav', volume: 0.8, fallbackStartHz: 520, fallbackEndHz: 320, fallbackMs: 110, wave: 'triangle' },
  [GameSoundEvent.SHIELD_BREAK]: { src: './audio/sfx_shield_break.wav', volume: 0.84, fallbackStartHz: 460, fallbackEndHz: 110, fallbackMs: 210, wave: 'triangle' },
  [GameSoundEvent.PARRY]: { src: './audio/sfx_parry.wav', volume: 0.9, fallbackStartHz: 494, fallbackEndHz: 988, fallbackMs: 165, wave: 'triangle' },
  [GameSoundEvent.REFLECT]: { src: './audio/sfx_reflect.wav', volume: 0.85, fallbackStartHz: 440, fallbackEndHz: 880, fallbackMs: 120, wave: 'triangle' },
  [GameSoundEvent.TEA_BOOST]: { src: './audio/sfx_tea_boost.wav', volume: 0.82, fallbackStartHz: 392, fallbackEndHz: 784, fallbackMs: 190, wave: 'sine' },
  [GameSoundEvent.SPRAY_FREEZE]: { src: './audio/sfx_spray_freeze.wav', volume: 0.82, fallbackStartHz: 760, fallbackEndHz: 290, fallbackMs: 210, wave: 'sine' },
  [GameSoundEvent.BOSS_WARNING]: { src: './audio/sfx_boss_warning.wav', volume: 0.88, fallbackStartHz: 220, fallbackEndHz: 330, fallbackMs: 260, wave: 'triangle' },
  [GameSoundEvent.PORTAL_OPEN]: { src: './audio/sfx_portal_open.wav', volume: 0.88, fallbackStartHz: 440, fallbackEndHz: 880, fallbackMs: 250, wave: 'sine' },
  [GameSoundEvent.COMBO_UP]: { src: './audio/sfx_combo_up.wav', volume: 0.82, fallbackStartHz: 523, fallbackEndHz: 784, fallbackMs: 130, wave: 'triangle' },
  [GameSoundEvent.HURT]: { src: './audio/sfx_hurt.wav', volume: 0.82, fallbackStartHz: 210, fallbackEndHz: 96, fallbackMs: 185, wave: 'triangle' },
  [GameSoundEvent.GAME_OVER]: { src: './audio/sfx_game_over.wav', volume: 0.82, fallbackStartHz: 294, fallbackEndHz: 110, fallbackMs: 360, wave: 'triangle' },
  [GameSoundEvent.VICTORY]: { src: './audio/sfx_victory.wav', volume: 0.9, fallbackStartHz: 440, fallbackEndHz: 880, fallbackMs: 320, wave: 'triangle' },
};

export function playProceduralSfx(ctx: AudioContext, spec: SfxSpec, sfxVolume: number, pitchMultiplier = 1): void {
  if (!Number.isFinite(sfxVolume) || sfxVolume <= 0) return;
  const now = ctx.currentTime;
  const dur = Math.max(0.05, spec.fallbackMs / 1000);
  const pitch = Number.isFinite(pitchMultiplier) ? Math.max(0.75, Math.min(1.8, pitchMultiplier)) : 1;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  osc.type = spec.wave ?? 'triangle';
  osc.frequency.setValueAtTime(Math.max(120, spec.fallbackStartHz * pitch), now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(90, spec.fallbackEndHz * pitch), now + dur);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(3200, now);

  const vol = Math.max(0.06, Math.min(0.48, spec.volume * sfxVolume * 0.46));
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(vol, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur + 0.015);
}
