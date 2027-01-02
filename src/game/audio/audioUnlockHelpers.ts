export type AudioCtxStateLike = 'suspended' | 'running' | 'closed' | 'interrupted' | string;

export function needsAudioResume(state: AudioCtxStateLike | null | undefined): boolean {
  if (!state) return false;
  return state === 'suspended' || state === 'interrupted';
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
