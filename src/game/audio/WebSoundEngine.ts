import { WorldTheme } from '../../types/game';
import { MusicMood, WarmSynthMusicEngine } from './WarmSynthMusicEngine';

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

export enum GameMusicSituation {
  MAIN_MENU = 'MAIN_MENU',
  WORLD_MAP = 'WORLD_MAP',
  LEVEL_ADVENTURE = 'LEVEL_ADVENTURE',
  BIOME_OCEAN = 'BIOME_OCEAN',
  BIOME_ICE = 'BIOME_ICE',
  BIOME_LAB = 'BIOME_LAB',
  BIOME_FACTORY = 'BIOME_FACTORY',
  BIOME_STUDIO = 'BIOME_STUDIO',
  BIOME_COSMIC = 'BIOME_COSMIC',
  PORTAL_OPEN = 'PORTAL_OPEN',
  DANGER_CRITICAL = 'DANGER_CRITICAL',
  BOSS_BATTLE = 'BOSS_BATTLE',
  BOSS_RUSH = 'BOSS_RUSH',
}

const OCEAN_THEMES = new Set<WorldTheme>([WorldTheme.GLASS_OCEAN]);

const ICE_THEMES = new Set<WorldTheme>([
  WorldTheme.ICE_WALL,
  WorldTheme.PENGUIN_FORTRESS,
  WorldTheme.SILICON_TUNDRA,
  WorldTheme.BOSS_ANTARCTICA,
]);

const FACTORY_THEMES = new Set<WorldTheme>([
  WorldTheme.SATELLITE_FACTORY,
  WorldTheme.SOLAR_CLOCKWORK,
]);

const STUDIO_THEMES = new Set<WorldTheme>([
  WorldTheme.MOON_STUDIO,
  WorldTheme.PERSPECTIVE_TOWER,
]);

const COSMIC_THEMES = new Set<WorldTheme>([
  WorldTheme.FIRMAMENT_DOME,
  WorldTheme.STAR_PROJECTOR,
  WorldTheme.BERMUDA_VOID,
  WorldTheme.EDGE_ABYSS,
]);

const LAB_THEMES = new Set<WorldTheme>([
  WorldTheme.FOUCAULT_LAB,
  WorldTheme.CARTOGRAPHY_VAULT,
  WorldTheme.HYPERBOREA_CORE,
]);

const SITUATION_TO_MOOD: Record<GameMusicSituation, MusicMood> = {
  [GameMusicSituation.MAIN_MENU]: 'menu',
  [GameMusicSituation.WORLD_MAP]: 'map',
  [GameMusicSituation.LEVEL_ADVENTURE]: 'adventure',
  [GameMusicSituation.BIOME_OCEAN]: 'ocean',
  [GameMusicSituation.BIOME_ICE]: 'ice',
  [GameMusicSituation.BIOME_LAB]: 'lab',
  [GameMusicSituation.BIOME_FACTORY]: 'factory',
  [GameMusicSituation.BIOME_STUDIO]: 'studio',
  [GameMusicSituation.BIOME_COSMIC]: 'cosmic',
  [GameMusicSituation.PORTAL_OPEN]: 'portal',
  [GameMusicSituation.DANGER_CRITICAL]: 'danger',
  [GameMusicSituation.BOSS_BATTLE]: 'boss',
  [GameMusicSituation.BOSS_RUSH]: 'boss_rush',
};

export const SituationalMusicResolver = {
  resolveForLevel(params: {
    theme: WorldTheme;
    isBonusBoss: boolean;
    isBossRush?: boolean;
    isBossActive?: boolean;
    isPortalUnlocked?: boolean;
    isCriticalDanger?: boolean;
  }): GameMusicSituation {
    if (params.isBossRush) return GameMusicSituation.BOSS_RUSH;
    if (params.isBonusBoss || params.isBossActive) return GameMusicSituation.BOSS_BATTLE;
    if (params.isCriticalDanger) return GameMusicSituation.DANGER_CRITICAL;
    if (params.isPortalUnlocked) return GameMusicSituation.PORTAL_OPEN;
    if (OCEAN_THEMES.has(params.theme)) return GameMusicSituation.BIOME_OCEAN;
    if (ICE_THEMES.has(params.theme)) return GameMusicSituation.BIOME_ICE;
    if (FACTORY_THEMES.has(params.theme)) return GameMusicSituation.BIOME_FACTORY;
    if (STUDIO_THEMES.has(params.theme)) return GameMusicSituation.BIOME_STUDIO;
    if (COSMIC_THEMES.has(params.theme)) return GameMusicSituation.BIOME_COSMIC;
    if (LAB_THEMES.has(params.theme)) return GameMusicSituation.BIOME_LAB;
    return GameMusicSituation.LEVEL_ADVENTURE;
  },
};

interface SfxSpec {
  src: string;
  volume: number;
  fallbackStartHz: number;
  fallbackEndHz: number;
  fallbackMs: number;
  wave?: OscillatorType;
}

const SFX_SPECS: Record<Exclude<GameSoundEvent, GameSoundEvent.BOSS_ENCOUNTER_START>, SfxSpec> = {
  [GameSoundEvent.JUMP]: { src: './audio/sfx_jump.wav', volume: 0.7, fallbackStartHz: 240, fallbackEndHz: 520, fallbackMs: 110, wave: 'triangle' },
  [GameSoundEvent.DOUBLE_JUMP]: { src: './audio/sfx_double_jump.wav', volume: 0.72, fallbackStartHz: 330, fallbackEndHz: 680, fallbackMs: 120, wave: 'triangle' },
  [GameSoundEvent.LAND]: { src: './audio/sfx_land.wav', volume: 0.5, fallbackStartHz: 140, fallbackEndHz: 62, fallbackMs: 75, wave: 'sine' },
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
  [GameSoundEvent.HURT]: { src: './audio/sfx_hurt.wav', volume: 0.82, fallbackStartHz: 210, fallbackEndHz: 78, fallbackMs: 185, wave: 'triangle' },
  [GameSoundEvent.GAME_OVER]: { src: './audio/sfx_game_over.wav', volume: 0.82, fallbackStartHz: 294, fallbackEndHz: 110, fallbackMs: 360, wave: 'triangle' },
  [GameSoundEvent.VICTORY]: { src: './audio/sfx_victory.wav', volume: 0.9, fallbackStartHz: 440, fallbackEndHz: 880, fallbackMs: 320, wave: 'triangle' },
};

export class WebSoundEngine {
  private musicEnabled = true;
  private sfxEnabled = true;
  private musicVolume = 0.55;
  private sfxVolume = 0.85;
  private ducked = false;
  private paused = false;
  private currentSituation: GameMusicSituation = GameMusicSituation.MAIN_MENU;
  private synthMusic = new WarmSynthMusicEngine();
  private sfxPool = new Map<string, HTMLAudioElement[]>();
  private audioCtx: AudioContext | null = null;
  private userUnlocked = false;
  private preloaded = false;

  preloadSfx(): void {
    if (this.preloaded || typeof Audio === 'undefined') return;
    this.preloaded = true;
    for (const spec of Object.values(SFX_SPECS)) {
      const pool: HTMLAudioElement[] = [];
      for (let i = 0; i < 2; i++) {
        const el = new Audio(spec.src);
        el.preload = 'auto';
        pool.push(el);
      }
      this.sfxPool.set(spec.src, pool);
    }
  }

  unlockAudio(): void {
    this.userUnlocked = true;
    this.preloadSfx();
    if (!this.audioCtx && typeof window !== 'undefined') {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctx) {
        try {
          this.audioCtx = new Ctx();
        } catch {
          // Ignore AudioContext restriction errors
        }
      }
    }
    if (this.audioCtx) {
      this.synthMusic.attachContext(this.audioCtx);
      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume().catch(() => {});
      }
      this.synthMusic.setMood(SITUATION_TO_MOOD[this.currentSituation]);
      this.synthMusic.setVolume(this.musicVolume);
      this.synthMusic.setDucked(this.ducked);
      if (this.musicEnabled && !this.paused) {
        this.synthMusic.start();
      }
    }
  }

  setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (!enabled) {
      this.synthMusic.stop();
    } else if (this.userUnlocked && !this.paused) {
      this.synthMusic.setMood(SITUATION_TO_MOOD[this.currentSituation]);
      this.synthMusic.start();
    }
  }

  setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
  }

  setMusicVolume(volume: number): void {
    const safe = Number.isFinite(volume) ? Math.max(0, Math.min(1, volume)) : 0.55;
    this.musicVolume = safe;
    this.synthMusic.setVolume(safe);
  }

  setSfxVolume(volume: number): void {
    const safe = Number.isFinite(volume) ? Math.max(0, Math.min(1, volume)) : 0.85;
    this.sfxVolume = safe;
  }

  setMusicDucked(ducked: boolean): void {
    this.ducked = ducked;
    this.synthMusic.setDucked(ducked);
  }

  setMusicSituation(situation: GameMusicSituation): void {
    this.currentSituation = situation;
    this.synthMusic.setMood(SITUATION_TO_MOOD[situation]);
    if (this.musicEnabled && this.userUnlocked && !this.paused) {
      this.synthMusic.start();
    }
  }

  stopMusic(): void {
    this.paused = false;
    this.ducked = false;
    this.synthMusic.stop();
  }

  pauseAll(): void {
    this.paused = true;
    this.synthMusic.stop();
  }

  resumeAll(): void {
    this.paused = false;
    if (this.musicEnabled && this.userUnlocked) {
      this.synthMusic.setMood(SITUATION_TO_MOOD[this.currentSituation]);
      this.synthMusic.start();
    }
  }

  playSoundEvent(event: GameSoundEvent): void {
    if (event === GameSoundEvent.BOSS_ENCOUNTER_START) {
      this.playSoundEvent(GameSoundEvent.BOSS_WARNING);
      this.setMusicSituation(GameMusicSituation.BOSS_BATTLE);
      return;
    }
    if (event === GameSoundEvent.VICTORY && this.musicEnabled && this.userUnlocked) {
      this.synthMusic.playVictoryJingle();
    } else if (event === GameSoundEvent.GAME_OVER && this.musicEnabled && this.userUnlocked) {
      this.synthMusic.playDefeatJingle();
    }
    if (!this.sfxEnabled || this.sfxVolume <= 0.01) return;
    const spec = SFX_SPECS[event];
    if (!spec) return;

    this.preloadSfx();
    const pool = this.sfxPool.get(spec.src);
    if (pool && pool.length > 0) {
      const target = pool.find((el) => el.paused || el.ended) ?? pool[0];
      target.volume = Math.max(0, Math.min(1, spec.volume * this.sfxVolume));
      try {
        target.currentTime = 0;
        const p = target.play();
        if (p) {
          void p.catch(() => this.playFallbackSynth(spec));
        }
        return;
      } catch {
        this.playFallbackSynth(spec);
        return;
      }
    }
    this.playFallbackSynth(spec);
  }

  private playFallbackSynth(spec: SfxSpec): void {
    if (!this.audioCtx || !this.userUnlocked) return;
    try {
      const now = this.audioCtx.currentTime;
      const dur = spec.fallbackMs / 1000;
      const osc = this.audioCtx.createOscillator();
      const filter = this.audioCtx.createBiquadFilter();
      const gain = this.audioCtx.createGain();
      osc.type = spec.wave ?? 'triangle';
      osc.frequency.setValueAtTime(spec.fallbackStartHz, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(48, spec.fallbackEndHz), now + dur);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, now);

      const vol = Math.max(0.01, Math.min(0.28, spec.volume * this.sfxVolume * 0.24));
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.015);
    } catch {
      // Ignore synth playback failure
    }
  }
}

export class WebHapticEngine {
  enabled = true;

  private pulse(pattern: number | number[]): void {
    if (!this.enabled) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore unsupported vibration calls
      }
    }
  }

  vibrateJump(): void {
    this.pulse(12);
  }

  vibrateSlap(): void {
    this.pulse(16);
  }

  vibrateHit(): void {
    this.pulse([18, 22, 26]);
  }

  vibrateCollectible(): void {
    this.pulse(10);
  }

  vibrateHurt(): void {
    this.pulse([35, 30, 50]);
  }

  vibrateVictory(): void {
    this.pulse([20, 30, 20, 30, 45]);
  }
}
