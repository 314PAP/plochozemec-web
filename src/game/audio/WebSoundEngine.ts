import { WorldTheme } from '../../types/game';
import { isAudioCtxRunning, needsAudioResume, shouldStartMusicAfterUnlock } from './audioUnlockHelpers';
import { getTrackDisplayTitle, resolveTrackIdForLevel } from './musicTracksBonus';
import { MusicTrackId } from './musicTrackTypes';
import { MusicLayersState, WarmSynthMusicEngine } from './WarmSynthMusicEngine';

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

export interface ResolvedMusicState {
  trackId: MusicTrackId;
  layers: MusicLayersState;
}

export const SituationalMusicResolver = {
  resolveForLevel(params: {
    levelId?: string;
    theme: WorldTheme;
    isBonusBoss: boolean;
    isBossRush?: boolean;
    isBossActive?: boolean;
    isPortalUnlocked?: boolean;
    isCriticalDanger?: boolean;
  }): ResolvedMusicState {
    const trackId = resolveTrackIdForLevel(params.levelId, params.theme, Boolean(params.isBossRush));
    return {
      trackId,
      layers: {
        bossIntensity: Boolean(params.isBonusBoss || params.isBossActive || params.isBossRush),
        dangerHeartbeat: Boolean(params.isCriticalDanger),
        portalLift: Boolean(params.isPortalUnlocked),
      },
    };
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
  private documentHidden = false;
  private resumeInFlight = false;
  private currentMusicState: ResolvedMusicState = {
    trackId: 'menu',
    layers: { bossIntensity: false, dangerHeartbeat: false, portalLift: false },
  };
  private synthMusic = new WarmSynthMusicEngine();
  private audioCtx: AudioContext | null = null;
  private unlockListeners = new Set<() => void>();
  private stateChangeBound = false;

  isRunning(): boolean {
    return isAudioCtxRunning(this.audioCtx?.state);
  }

  onRunningChange(listener: () => void): () => void {
    this.unlockListeners.add(listener);
    return () => this.unlockListeners.delete(listener);
  }

  private notifyStateChange(): void {
    for (const listener of this.unlockListeners) {
      try { listener(); } catch { /* ignore listener errors */ }
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.audioCtx) return this.audioCtx;
    if (typeof window === 'undefined') return null;
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    try {
      this.audioCtx = new Ctx();
      this.synthMusic.attachContext(this.audioCtx);
      if (!this.stateChangeBound) {
        this.stateChangeBound = true;
        this.audioCtx.addEventListener?.('statechange', () => {
          this.syncMusicAfterStateChange();
          this.notifyStateChange();
        });
      }
      // Subtle silent buffer kick unlocks WebKit/Android Chrome reliably inside user gesture
      try {
        const silentBuf = this.audioCtx.createBuffer(1, 1, 22050);
        const src = this.audioCtx.createBufferSource();
        src.buffer = silentBuf;
        src.connect(this.audioCtx.destination);
        src.start(0);
      } catch { /* ignore silent buffer restriction */ }
    } catch {
      return null;
    }
    return this.audioCtx;
  }

  private syncMusicAfterStateChange(): void {
    if (!this.audioCtx) return;
    this.synthMusic.setTrack(this.currentMusicState.trackId);
    this.synthMusic.setLayers(this.currentMusicState.layers);
    this.synthMusic.setVolume(this.musicVolume);
    this.synthMusic.setDucked(this.ducked);
    if (
      shouldStartMusicAfterUnlock({
        musicEnabled: this.musicEnabled,
        paused: this.paused,
        documentHidden: this.documentHidden,
        state: this.audioCtx.state,
      })
    ) {
      this.synthMusic.start();
    }
  }

  unlockAudio(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.synthMusic.attachContext(ctx);
    this.synthMusic.setTrack(this.currentMusicState.trackId);
    this.synthMusic.setLayers(this.currentMusicState.layers);
    this.synthMusic.setVolume(this.musicVolume);
    this.synthMusic.setDucked(this.ducked);

    if (needsAudioResume(ctx.state) && !this.resumeInFlight) {
      this.resumeInFlight = true;
      void ctx
        .resume()
        .then(() => {
          this.resumeInFlight = false;
          this.syncMusicAfterStateChange();
          this.notifyStateChange();
        })
        .catch(() => {
          this.resumeInFlight = false;
          this.notifyStateChange();
        });
      return;
    }

    this.syncMusicAfterStateChange();
    this.notifyStateChange();
  }

  handleVisibilityChange(hidden: boolean): void {
    this.documentHidden = hidden;
    if (hidden) {
      this.synthMusic.stop();
      return;
    }
    if (this.audioCtx && needsAudioResume(this.audioCtx.state)) {
      this.unlockAudio();
      return;
    }
    this.syncMusicAfterStateChange();
  }

  setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (!enabled) {
      this.synthMusic.stop();
    } else if (!this.paused && !this.documentHidden) {
      if (this.audioCtx && needsAudioResume(this.audioCtx.state)) {
        this.unlockAudio();
      } else {
        this.syncMusicAfterStateChange();
      }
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

  setPauseMuffled(muffled: boolean): void {
    this.synthMusic.setPausedMuffled(muffled);
  }

  setMusicState(next: ResolvedMusicState): void {
    this.currentMusicState = next;
    this.synthMusic.setTrack(next.trackId);
    this.synthMusic.setLayers(next.layers);
    if (this.musicEnabled && !this.paused && !this.documentHidden && this.isRunning()) {
      this.synthMusic.start();
    }
  }

  setMenuTrack(trackId: 'menu' | 'world_map'): void {
    this.synthMusic.setPausedMuffled(false);
    this.setMusicState({
      trackId,
      layers: { bossIntensity: false, dangerHeartbeat: false, portalLift: false },
    });
  }

  getCurrentTrackTitle(isEnglish: boolean): string {
    return getTrackDisplayTitle(this.currentMusicState.trackId, isEnglish);
  }

  stopMusic(): void {
    this.paused = false;
    this.ducked = false;
    this.synthMusic.setPausedMuffled(false);
    this.synthMusic.stop();
  }

  pauseAll(): void {
    this.paused = true;
    this.synthMusic.stop();
  }

  resumeAll(): void {
    this.paused = false;
    this.synthMusic.setPausedMuffled(false);
    if (this.musicEnabled && !this.documentHidden) {
      if (this.isRunning()) this.syncMusicAfterStateChange();
      else this.unlockAudio();
    }
  }

  playSoundEvent(event: GameSoundEvent): void {
    if (event === GameSoundEvent.BOSS_ENCOUNTER_START) {
      this.playSoundEvent(GameSoundEvent.BOSS_WARNING);
      this.setMusicState({
        trackId: this.currentMusicState.trackId,
        layers: { ...this.currentMusicState.layers, bossIntensity: true },
      });
      return;
    }
    if (!this.isRunning() && this.audioCtx && needsAudioResume(this.audioCtx.state)) {
      this.unlockAudio();
    }
    if (this.musicEnabled && this.isRunning() && this.musicVolume > 0.01) {
      if (event === GameSoundEvent.VICTORY) this.synthMusic.playJingle('victory');
      else if (event === GameSoundEvent.GAME_OVER) this.synthMusic.playJingle('defeat');
      else if (event === GameSoundEvent.PORTAL_OPEN) this.synthMusic.playJingle('checkpoint');
      else if (event === GameSoundEvent.COLLECTIBLE) this.synthMusic.playJingle('collectible');
    }
    if (!this.sfxEnabled || this.sfxVolume <= 0.01) return;
    const spec = SFX_SPECS[event];
    if (!spec) return;
    this.playFallbackSynth(spec);
  }

  private playFallbackSynth(spec: SfxSpec): void {
    if (!this.audioCtx || !this.isRunning()) return;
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

      const vol = Math.max(0.015, Math.min(0.32, spec.volume * this.sfxVolume * 0.28));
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

  vibrateJump(): void { this.pulse(12); }
  vibrateSlap(): void { this.pulse(16); }
  vibrateHit(): void { this.pulse([18, 22, 26]); }
  vibrateCollectible(): void { this.pulse(10); }
  vibrateHurt(): void { this.pulse([35, 30, 50]); }
  vibrateVictory(): void { this.pulse([20, 30, 20, 30, 45]); }
}
