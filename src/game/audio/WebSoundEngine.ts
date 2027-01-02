import { WorldTheme } from '../../types/game';
import { playAudibleTestMelody, playSilentUnlockKick, playSoftUiUnlockTick } from './audioTestTone';
import {
  AudioDiagnosticSnapshot,
  isAudioCtxRunning,
  isTestSoundExplicitlyMuted,
  needsAudioResume,
  shouldRecreateAudioCtx,
  shouldRetryResume,
  shouldStartMusicAfterUnlock,
  TestSoundResult,
} from './audioUnlockHelpers';
import { getTrackDisplayTitle, resolveTrackIdForLevel } from './musicTracksBonus';
import { MusicTrackId } from './musicTrackTypes';
import { GameSoundEvent, playProceduralSfx, SFX_SPECS } from './sfxSpecs';
import { MusicLayersState, WarmSynthMusicEngine } from './WarmSynthMusicEngine';

export { GameSoundEvent };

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

export class WebSoundEngine {
  private musicEnabled = true;
  private sfxEnabled = true;
  private musicVolume = 0.55;
  private sfxVolume = 0.85;
  private ducked = false;
  private paused = false;
  private documentHidden = false;
  private lastResumeAttemptMs = 0;
  private resumeAttempts = 0;
  private lastError: string | null = null;
  private firstTapCuePlayed = false;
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

  hasEverUnlocked(): boolean {
    return this.firstTapCuePlayed;
  }

  getDiagnostic(): AudioDiagnosticSnapshot {
    return {
      state: this.audioCtx ? this.audioCtx.state : 'not created',
      sampleRate: this.audioCtx ? Math.round(this.audioCtx.sampleRate || 0) || null : null,
      resumeAttempts: this.resumeAttempts,
      lastError: this.lastError,
    };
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
    if (this.audioCtx && shouldRecreateAudioCtx(this.audioCtx.state)) {
      this.audioCtx = null;
      this.stateChangeBound = false;
      this.lastResumeAttemptMs = 0;
    }
    if (this.audioCtx) return this.audioCtx;
    if (typeof window === 'undefined') return null;
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) {
      this.lastError = 'AudioContext unavailable';
      return null;
    }
    try {
      this.audioCtx = new Ctx();
      this.lastError = null;
      this.synthMusic.attachContext(this.audioCtx);
      if (!this.stateChangeBound) {
        this.stateChangeBound = true;
        this.audioCtx.addEventListener?.('statechange', () => {
          if (this.audioCtx?.state === 'running') {
            this.synthMusic.resyncSchedule();
          }
          this.syncMusicAfterStateChange();
          this.notifyStateChange();
        });
      }
    } catch (err) {
      this.lastError = err instanceof Error ? err.message : 'create AudioContext failed';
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

  private maybePlayFirstTapCue(ctx: AudioContext): void {
    if (this.firstTapCuePlayed || !isAudioCtxRunning(ctx.state)) return;
    this.firstTapCuePlayed = true;
    if (this.sfxEnabled && this.sfxVolume > 0) {
      try { playSoftUiUnlockTick(ctx, this.sfxVolume); } catch { /* ignore */ }
    }
  }

  unlockAudio(options?: { playTapCue?: boolean; force?: boolean }): void {
    const ctx = this.ensureContext();
    if (!ctx) {
      this.notifyStateChange();
      return;
    }

    this.synthMusic.attachContext(ctx);
    this.synthMusic.setTrack(this.currentMusicState.trackId);
    this.synthMusic.setLayers(this.currentMusicState.layers);
    this.synthMusic.setVolume(this.musicVolume);
    this.synthMusic.setDucked(this.ducked);

    if (needsAudioResume(ctx.state)) {
      try { playSilentUnlockKick(ctx); } catch { /* ignore */ }
      const nowMs = Date.now();
      if (shouldRetryResume({ state: ctx.state, lastAttemptMs: this.lastResumeAttemptMs, nowMs, force: options?.force })) {
        this.lastResumeAttemptMs = nowMs;
        this.resumeAttempts += 1;
        void ctx
          .resume()
          .then(() => {
            this.lastError = null;
            this.synthMusic.resyncSchedule();
            this.syncMusicAfterStateChange();
            if (options?.playTapCue) this.maybePlayFirstTapCue(ctx);
            this.notifyStateChange();
          })
          .catch((err: unknown) => {
            this.lastError = err instanceof Error ? err.message : 'resume rejected';
            this.notifyStateChange();
          });
      }
      this.notifyStateChange();
      return;
    }

    this.synthMusic.resyncSchedule();
    this.syncMusicAfterStateChange();
    if (options?.playTapCue) this.maybePlayFirstTapCue(ctx);
    this.notifyStateChange();
  }

  playTestTone(): TestSoundResult {
    const explicitlyMuted = isTestSoundExplicitlyMuted({
      musicEnabled: this.musicEnabled,
      sfxEnabled: this.sfxEnabled,
      musicVolume: this.musicVolume,
      sfxVolume: this.sfxVolume,
    });
    const ctx = this.ensureContext();
    if (!ctx) {
      this.notifyStateChange();
      return { ok: false, status: 'unavailable', state: 'not created', sampleRate: null };
    }
    if (explicitlyMuted) {
      this.unlockAudio({ force: true });
      const d = this.getDiagnostic();
      return { ok: false, status: 'muted', state: d.state, sampleRate: d.sampleRate };
    }

    try { playSilentUnlockKick(ctx); } catch { /* ignore */ }
    const targetPeak = Math.max(0.24, Math.min(0.42, Math.max(this.sfxVolume, this.musicVolume) * 0.42));

    if (needsAudioResume(ctx.state)) {
      this.lastResumeAttemptMs = Date.now();
      this.resumeAttempts += 1;
      void ctx
        .resume()
        .then(() => {
          this.lastError = null;
          this.synthMusic.resyncSchedule();
          this.syncMusicAfterStateChange();
          if (isAudioCtxRunning(ctx.state)) {
            this.firstTapCuePlayed = true;
            try { playAudibleTestMelody(ctx, targetPeak); } catch { /* ignore */ }
          }
          this.notifyStateChange();
        })
        .catch((err: unknown) => {
          this.lastError = err instanceof Error ? err.message : 'resume rejected';
          this.notifyStateChange();
        });
      const d = this.getDiagnostic();
      return { ok: false, status: 'queued', state: d.state, sampleRate: d.sampleRate };
    }

    if (!isAudioCtxRunning(ctx.state)) {
      const d = this.getDiagnostic();
      return { ok: false, status: 'suspended', state: d.state, sampleRate: d.sampleRate };
    }

    this.firstTapCuePlayed = true;
    this.syncMusicAfterStateChange();
    try {
      playAudibleTestMelody(ctx, targetPeak);
    } catch (err) {
      this.lastError = err instanceof Error ? err.message : 'test tone failed';
      this.notifyStateChange();
      const d = this.getDiagnostic();
      return { ok: false, status: 'suspended', state: d.state, sampleRate: d.sampleRate };
    }
    this.notifyStateChange();
    const d = this.getDiagnostic();
    return { ok: true, status: 'played', state: d.state, sampleRate: d.sampleRate };
  }

  handleVisibilityChange(hidden: boolean): void {
    this.documentHidden = hidden;
    if (hidden) {
      this.synthMusic.stop();
      return;
    }
    this.lastResumeAttemptMs = 0;
    if (this.audioCtx && needsAudioResume(this.audioCtx.state)) {
      this.unlockAudio({ force: true });
      return;
    }
    this.synthMusic.resyncSchedule();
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

  playSoundEvent(event: GameSoundEvent, options?: { pitchRatio?: number }): void {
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
    if (!this.sfxEnabled || this.sfxVolume <= 0) return;
    const spec = SFX_SPECS[event];
    if (!spec || !this.audioCtx || !this.isRunning()) return;
    try {
      playProceduralSfx(this.audioCtx, spec, this.sfxVolume, options?.pitchRatio ?? 1);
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
