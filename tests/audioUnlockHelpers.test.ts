import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clampNextStepTime,
  isAudioCtxRunning,
  needsAudioResume,
  shouldStartMusicAfterUnlock,
} from '../src/game/audio/audioUnlockHelpers.ts';

test('needsAudioResume detects suspended and interrupted states on mobile Chrome/iOS', () => {
  assert.equal(needsAudioResume('suspended'), true);
  assert.equal(needsAudioResume('interrupted'), true);
  assert.equal(needsAudioResume('running'), false);
  assert.equal(needsAudioResume('closed'), false);
  assert.equal(needsAudioResume(null), false);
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
