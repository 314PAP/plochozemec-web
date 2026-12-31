import { WorldTheme } from '../../types/game';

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
  BIOME_ICE = 'BIOME_ICE',
  BIOME_LAB = 'BIOME_LAB',
  PORTAL_OPEN = 'PORTAL_OPEN',
  DANGER_CRITICAL = 'DANGER_CRITICAL',
  BOSS_BATTLE = 'BOSS_BATTLE',
  BOSS_RUSH = 'BOSS_RUSH',
}

const ICE_THEMES = new Set<WorldTheme>([
  WorldTheme.ICE_WALL,
  WorldTheme.PENGUIN_FORTRESS,
  WorldTheme.SILICON_TUNDRA,
  WorldTheme.BOSS_ANTARCTICA,
]);

const LAB_THEMES = new Set<WorldTheme>([
  WorldTheme.FOUCAULT_LAB,
  WorldTheme.MOON_STUDIO,
  WorldTheme.SATELLITE_FACTORY,
  WorldTheme.BERMUDA_VOID,
  WorldTheme.STAR_PROJECTOR,
  WorldTheme.SOLAR_CLOCKWORK,
  WorldTheme.CARTOGRAPHY_VAULT,
  WorldTheme.HYPERBOREA_CORE,
]);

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
    if (ICE_THEMES.has(params.theme)) return GameMusicSituation.BIOME_ICE;
    if (LAB_THEMES.has(params.theme)) return GameMusicSituation.BIOME_LAB;
    return GameMusicSituation.LEVEL_ADVENTURE;
  },
};

interface TrackEntry {
  src: string;
  baseVolume: number;
}

const SITUATION_TRACKS: Record<GameMusicSituation, TrackEntry[]> = {
  [GameMusicSituation.MAIN_MENU]: [
    { src: './audio/bgm_menu.ogg', baseVolume: 0.42 },
    { src: './audio/bgm_menu_cosmos.ogg', baseVolume: 0.42 },
    { src: './audio/bgm_menu_arcade.ogg', baseVolume: 0.42 },
  ],
  [GameMusicSituation.WORLD_MAP]: [
    { src: './audio/bgm_map_horizon.ogg', baseVolume: 0.4 },
    { src: './audio/bgm_map_firmament.ogg', baseVolume: 0.4 },
  ],
  [GameMusicSituation.LEVEL_ADVENTURE]: [
    { src: './audio/bgm_level.ogg', baseVolume: 0.45 },
    { src: './audio/bgm_level_arcade.ogg', baseVolume: 0.45 },
    { src: './audio/bgm_level_dome.ogg', baseVolume: 0.45 },
  ],
  [GameMusicSituation.BIOME_ICE]: [
    { src: './audio/bgm_level_ice.ogg', baseVolume: 0.45 },
    { src: './audio/bgm_ice_crystal.ogg', baseVolume: 0.45 },
  ],
  [GameMusicSituation.BIOME_LAB]: [
    { src: './audio/bgm_level_lab.ogg', baseVolume: 0.45 },
    { src: './audio/bgm_lab_conspiracy.ogg', baseVolume: 0.45 },
  ],
  [GameMusicSituation.PORTAL_OPEN]: [{ src: './audio/bgm_portal_open.ogg', baseVolume: 0.48 }],
  [GameMusicSituation.DANGER_CRITICAL]: [{ src: './audio/bgm_danger_critical.ogg', baseVolume: 0.48 }],
  [GameMusicSituation.BOSS_BATTLE]: [
    { src: './audio/bgm_boss.ogg', baseVolume: 0.5 },
    { src: './audio/bgm_boss_frenzy.ogg', baseVolume: 0.5 },
    { src: './audio/bgm_boss_emperor.ogg', baseVolume: 0.5 },
  ],
  [GameMusicSituation.BOSS_RUSH]: [
    { src: './audio/bgm_boss_rush.ogg', baseVolume: 0.52 },
    { src: './audio/bgm_boss_rush_turbo.ogg', baseVolume: 0.52 },
  ],
};

interface SfxSpec {
  src: string;
  volume: number;
  fallbackStartHz: number;
  fallbackEndHz: number;
  fallbackMs: number;
  square?: boolean;
}

const SFX_SPECS: Record<Exclude<GameSoundEvent, GameSoundEvent.BOSS_ENCOUNTER_START>, SfxSpec> = {
  [GameSoundEvent.JUMP]: { src: './audio/sfx_jump.wav', volume: 0.72, fallbackStartHz: 280, fallbackEndHz: 640, fallbackMs: 110 },
  [GameSoundEvent.DOUBLE_JUMP]: { src: './audio/sfx_double_jump.wav', volume: 0.75, fallbackStartHz: 420, fallbackEndHz: 980, fallbackMs: 125 },
  [GameSoundEvent.LAND]: { src: './audio/sfx_land.wav', volume: 0.52, fallbackStartHz: 160, fallbackEndHz: 65, fallbackMs: 75, square: false },
  [GameSoundEvent.BOUNCE]: { src: './audio/sfx_bounce.wav', volume: 0.78, fallbackStartHz: 240, fallbackEndHz: 1040, fallbackMs: 180 },
  [GameSoundEvent.FLYSWATTER_SWING]: { src: './audio/sfx_slap.wav', volume: 0.8, fallbackStartHz: 560, fallbackEndHz: 145, fallbackMs: 95 },
  [GameSoundEvent.FLYSWATTER_HIT_FLY]: { src: './audio/sfx_glober_pop.wav', volume: 0.85, fallbackStartHz: 220, fallbackEndHz: 920, fallbackMs: 145 },
  [GameSoundEvent.COLLECTIBLE]: { src: './audio/sfx_collectible.wav', volume: 0.78, fallbackStartHz: 784, fallbackEndHz: 1046, fallbackMs: 140 },
  [GameSoundEvent.ABILITY_UNLOCKED]: { src: './audio/sfx_ability_unlocked.wav', volume: 0.88, fallbackStartHz: 440, fallbackEndHz: 880, fallbackMs: 220 },
  [GameSoundEvent.SHIELD_HIT]: { src: './audio/sfx_shield_hit.wav', volume: 0.82, fallbackStartHz: 760, fallbackEndHz: 420, fallbackMs: 110 },
  [GameSoundEvent.SHIELD_BREAK]: { src: './audio/sfx_shield_break.wav', volume: 0.85, fallbackStartHz: 680, fallbackEndHz: 110, fallbackMs: 210 },
  [GameSoundEvent.PARRY]: { src: './audio/sfx_parry.wav', volume: 0.9, fallbackStartHz: 620, fallbackEndHz: 1320, fallbackMs: 170 },
  [GameSoundEvent.REFLECT]: { src: './audio/sfx_reflect.wav', volume: 0.86, fallbackStartHz: 520, fallbackEndHz: 1260, fallbackMs: 120 },
  [GameSoundEvent.TEA_BOOST]: { src: './audio/sfx_tea_boost.wav', volume: 0.84, fallbackStartHz: 440, fallbackEndHz: 1080, fallbackMs: 200 },
  [GameSoundEvent.SPRAY_FREEZE]: { src: './audio/sfx_spray_freeze.wav', volume: 0.84, fallbackStartHz: 1180, fallbackEndHz: 340, fallbackMs: 220, square: false },
  [GameSoundEvent.BOSS_WARNING]: { src: './audio/sfx_boss_warning.wav', volume: 0.92, fallbackStartHz: 440, fallbackEndHz: 880, fallbackMs: 280 },
  [GameSoundEvent.PORTAL_OPEN]: { src: './audio/sfx_portal_open.wav', volume: 0.88, fallbackStartHz: 523, fallbackEndHz: 1046, fallbackMs: 260 },
  [GameSoundEvent.COMBO_UP]: { src: './audio/sfx_combo_up.wav', volume: 0.78, fallbackStartHz: 587, fallbackEndHz: 988, fallbackMs: 135 },
  [GameSoundEvent.HURT]: { src: './audio/sfx_hurt.wav', volume: 0.85, fallbackStartHz: 240, fallbackEndHz: 80, fallbackMs: 190 },
  [GameSoundEvent.GAME_OVER]: { src: './audio/sfx_game_over.wav', volume: 0.85, fallbackStartHz: 330, fallbackEndHz: 110, fallbackMs: 360 },
  [GameSoundEvent.VICTORY]: { src: './audio/sfx_victory.wav', volume: 0.9, fallbackStartHz: 523, fallbackEndHz: 1046, fallbackMs: 320 },
};

export class WebSoundEngine {
  private musicEnabled = true;
  private sfxEnabled = true;
  private musicVolume = 1.0;
  private sfxVolume = 1.0;
  private ducked = false;
  private paused = false;
  private currentSituation: GameMusicSituation | null = null;
  private currentTrack: TrackEntry | null = null;
  private lastTrackBySituation = new Map<GameMusicSituation, string>();
  private musicAudio: HTMLAudioElement | null = null;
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
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      void this.audioCtx.resume().catch(() => {});
    }
    if (this.musicEnabled && !this.paused && this.currentSituation && (!this.musicAudio || this.musicAudio.paused)) {
      this.startSituationTrack(this.currentSituation);
    }
  }

  setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (!enabled) {
      this.releaseMusicElement();
    } else if (!this.paused && this.currentSituation) {
      this.startSituationTrack(this.currentSituation);
    }
  }

  setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
  }

  setMusicVolume(volume: number): void {
    const safe = Number.isFinite(volume) ? Math.max(0, Math.min(1, volume)) : 1.0;
    this.musicVolume = safe;
    this.applyMusicVolume();
  }

  setSfxVolume(volume: number): void {
    const safe = Number.isFinite(volume) ? Math.max(0, Math.min(1, volume)) : 1.0;
    this.sfxVolume = safe;
  }

  setMusicDucked(ducked: boolean): void {
    this.ducked = ducked;
    this.applyMusicVolume();
  }

  setMusicSituation(situation: GameMusicSituation): void {
    if (this.currentSituation === situation && this.musicAudio && !this.musicAudio.paused) {
      return;
    }
    this.currentSituation = situation;
    this.paused = false;
    if (!this.musicEnabled) return;
    this.startSituationTrack(situation);
  }

  stopMusic(): void {
    this.currentSituation = null;
    this.paused = false;
    this.ducked = false;
    this.releaseMusicElement();
  }

  pauseAll(): void {
    this.paused = true;
    if (this.musicAudio && !this.musicAudio.paused) {
      this.musicAudio.pause();
    }
  }

  resumeAll(): void {
    this.paused = false;
    if (!this.musicEnabled || !this.currentSituation) return;
    if (this.musicAudio) {
      this.applyMusicVolume();
      void this.musicAudio.play().catch(() => {});
    } else {
      this.startSituationTrack(this.currentSituation);
    }
  }

  playSoundEvent(event: GameSoundEvent): void {
    if (event === GameSoundEvent.BOSS_ENCOUNTER_START) {
      this.playSoundEvent(GameSoundEvent.BOSS_WARNING);
      this.setMusicSituation(GameMusicSituation.BOSS_BATTLE);
      return;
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
          void p.catch(() => {
            this.playFallbackSynth(spec);
          });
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
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = spec.square === false ? 'triangle' : 'square';
      osc.frequency.setValueAtTime(spec.fallbackStartHz, now);
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(40, spec.fallbackEndHz),
        now + spec.fallbackMs / 1000
      );
      const vol = Math.max(0.01, Math.min(0.32, spec.volume * this.sfxVolume * 0.22));
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + spec.fallbackMs / 1000);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + spec.fallbackMs / 1000);
    } catch {
      // Ignore synth playback failure
    }
  }

  private startSituationTrack(situation: GameMusicSituation): void {
    if (typeof Audio === 'undefined') return;
    const pool = SITUATION_TRACKS[situation];
    if (!pool || pool.length === 0) return;

    const prevSrc = this.lastTrackBySituation.get(situation);
    const candidates = pool.length > 1 ? pool.filter((t) => t.src !== prevSrc) : pool;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] ?? pool[0];

    this.releaseMusicElement();
    this.currentTrack = chosen;
    this.lastTrackBySituation.set(situation, chosen.src);

    const el = new Audio(chosen.src);
    el.preload = 'auto';
    el.loop = pool.length === 1;
    el.onended = () => {
      if (this.musicEnabled && !this.paused && this.currentSituation === situation) {
        this.startSituationTrack(situation);
      }
    };
    this.musicAudio = el;
    this.applyMusicVolume();

    if (this.userUnlocked) {
      void el.play().catch(() => {
        // Autoplay may wait until next user interaction
      });
    }
  }

  private applyMusicVolume(): void {
    if (!this.musicAudio || !this.currentTrack) return;
    const duckFactor = this.ducked ? 0.35 : 1.0;
    const effective = this.currentTrack.baseVolume * this.musicVolume * duckFactor;
    this.musicAudio.volume = Math.max(0, Math.min(1, effective));
  }

  private releaseMusicElement(): void {
    if (!this.musicAudio) return;
    this.musicAudio.onended = null;
    try {
      this.musicAudio.pause();
      this.musicAudio.src = '';
    } catch {
      // Ignore
    }
    this.musicAudio = null;
    this.currentTrack = null;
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
