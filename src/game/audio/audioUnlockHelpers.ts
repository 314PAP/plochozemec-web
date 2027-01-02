export type AudioCtxStateLike = 'suspended' | 'running' | 'closed' | 'interrupted' | string;

export interface AudioDiagnosticSnapshot {
  state: 'not created' | AudioCtxStateLike;
  sampleRate: number | null;
  resumeAttempts: number;
  lastError: string | null;
}

export type TestSoundStatus = 'played' | 'queued' | 'muted' | 'suspended' | 'unavailable';

export interface TestSoundResult {
  ok: boolean;
  status: TestSoundStatus;
  state: 'not created' | AudioCtxStateLike;
  sampleRate: number | null;
}

export function needsAudioResume(state: AudioCtxStateLike | null | undefined): boolean {
  if (!state) return false;
  return state === 'suspended' || state === 'interrupted';
}

export function shouldRecreateAudioCtx(state: AudioCtxStateLike | null | undefined): boolean {
  return state === 'closed';
}

export function isAudioCtxRunning(state: AudioCtxStateLike | null | undefined): boolean {
  return state === 'running';
}

export function shouldStartMusicAfterUnlock(params: {
  musicEnabled: boolean;
  paused: boolean;
  documentHidden: boolean;
  state: AudioCtxStateLike | null | undefined;
}): boolean {
  return (
    params.musicEnabled &&
    !params.paused &&
    !params.documentHidden &&
    isAudioCtxRunning(params.state)
  );
}

export function shouldRetryResume(params: {
  state: AudioCtxStateLike | null | undefined;
  lastAttemptMs: number;
  nowMs: number;
  force?: boolean;
  debounceMs?: number;
}): boolean {
  if (!needsAudioResume(params.state)) return false;
  if (params.force) return true;
  const debounce = params.debounceMs ?? 80;
  return params.nowMs - params.lastAttemptMs >= debounce;
}

export function clampNextStepTime(
  nextStepTime: number,
  currentTime: number,
  maxLagSeconds = 0.08,
  leadSeconds = 0.03
): number {
  if (!Number.isFinite(nextStepTime) || nextStepTime < currentTime - maxLagSeconds) {
    return currentTime + leadSeconds;
  }
  return nextStepTime;
}

/**
 * Sanitizes stored audio volumes while preserving explicit user 0% mute.
 * Recovers invalid/NaN/string numbers and tiny corrupt nonzero legacy values (< 0.04).
 */
export function sanitizeAudioVolume(raw: unknown, fallback: number): number {
  const safeFallback = Number.isFinite(fallback) ? Math.max(0.05, Math.min(1, fallback)) : 0.75;
  const parsed = typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : raw;
  if (typeof parsed !== 'number' || !Number.isFinite(parsed)) return safeFallback;
  if (parsed === 0) return 0;
  const clamped = Math.max(0, Math.min(1, parsed));
  if (clamped > 0 && clamped < 0.04) return safeFallback;
  return clamped;
}

export function isTestSoundExplicitlyMuted(params: {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
}): boolean {
  const musicOn = params.musicEnabled && params.musicVolume > 0;
  const sfxOn = params.sfxEnabled && params.sfxVolume > 0;
  return !musicOn && !sfxOn;
}
