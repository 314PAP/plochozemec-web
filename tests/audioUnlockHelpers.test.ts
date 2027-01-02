import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clampNextStepTime,
  isAudioCtxRunning,
  isTestSoundExplicitlyMuted,
  needsAudioResume,
  sanitizeAudioVolume,
  shouldRecreateAudioCtx,
  shouldRetryResume,
  shouldStartMusicAfterUnlock,
} from '../src/game/audio/audioUnlockHelpers.ts';

test('needsAudioResume detects suspended and interrupted states on mobile Chrome/iOS', () => {
  assert.equal(needsAudioResume('suspended'), true);
  assert.equal(needsAudioResume('interrupted'), true);
  assert.equal(needsAudioResume('running'), false);
  assert.equal(needsAudioResume('closed'), false);
  assert.equal(needsAudioResume(null), false);
});

test('shouldRecreateAudioCtx detects closed context so dead contexts are replaced', () => {
  assert.equal(shouldRecreateAudioCtx('closed'), true);
  assert.equal(shouldRecreateAudioCtx('suspended'), false);
  assert.equal(shouldRecreateAudioCtx('running'), false);
});

test('shouldRetryResume allows forced trusted gestures even within debounce window', () => {
  assert.equal(shouldRetryResume({ state: 'suspended', lastAttemptMs: 1000, nowMs: 1020, force: false }), false);
  assert.equal(shouldRetryResume({ state: 'suspended', lastAttemptMs: 1000, nowMs: 1020, force: true }), true);
  assert.equal(shouldRetryResume({ state: 'interrupted', lastAttemptMs: 1000, nowMs: 1120, force: false }), true);
  assert.equal(shouldRetryResume({ state: 'running', lastAttemptMs: 1000, nowMs: 2000, force: true }), false);
});

test('isAudioCtxRunning and shouldStartMusicAfterUnlock gate music strictly', () => {
  assert.equal(isAudioCtxRunning('running'), true);
  assert.equal(isAudioCtxRunning('suspended'), false);

  assert.equal(
    shouldStartMusicAfterUnlock({ musicEnabled: true, paused: false, documentHidden: false, state: 'running' }),
    true
  );
  assert.equal(
    shouldStartMusicAfterUnlock({ musicEnabled: false, paused: false, documentHidden: false, state: 'running' }),
    false
  );
  assert.equal(
    shouldStartMusicAfterUnlock({ musicEnabled: true, paused: false, documentHidden: true, state: 'running' }),
    false
  );
  assert.equal(
    shouldStartMusicAfterUnlock({ musicEnabled: true, paused: false, documentHidden: false, state: 'suspended' }),
    false
  );
});

test('clampNextStepTime prevents burst catch-up after tab suspension', () => {
  assert.equal(clampNextStepTime(2.0, 12.0), 12.03);
  assert.equal(clampNextStepTime(12.05, 12.0), 12.05);
  assert.equal(clampNextStepTime(Number.NaN, 5.0), 5.03);
});

test('sanitizeAudioVolume keeps explicit 0% while recovering corrupt values', () => {
  assert.equal(sanitizeAudioVolume(0, 0.75), 0);
  assert.equal(sanitizeAudioVolume('0', 0.75), 0);
  assert.equal(sanitizeAudioVolume(0.75, 0.55), 0.75);
  assert.equal(sanitizeAudioVolume('0.8', 0.55), 0.8);
  assert.equal(sanitizeAudioVolume(Number.NaN, 0.55), 0.55);
  assert.equal(sanitizeAudioVolume(0.001, 0.55), 0.55);
  assert.equal(sanitizeAudioVolume(1.4, 0.55), 1);
  assert.equal(sanitizeAudioVolume(-0.2, 0.55), 0);
});

test('isTestSoundExplicitlyMuted respects user mute toggles and 0% sliders', () => {
  assert.equal(isTestSoundExplicitlyMuted({ musicEnabled: false, sfxEnabled: false, musicVolume: 0.75, sfxVolume: 0.75 }), true);
  assert.equal(isTestSoundExplicitlyMuted({ musicEnabled: true, sfxEnabled: true, musicVolume: 0, sfxVolume: 0 }), true);
  assert.equal(isTestSoundExplicitlyMuted({ musicEnabled: true, sfxEnabled: false, musicVolume: 0.75, sfxVolume: 0 }), false);
  assert.equal(isTestSoundExplicitlyMuted({ musicEnabled: false, sfxEnabled: true, musicVolume: 0, sfxVolume: 0.5 }), false);
});
