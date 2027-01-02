import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeNpcBubbleBox,
  computeSignBoardBox,
  filterNonOverlappingSignposts,
  rectsOverlap,
} from '../src/game/graphics/signLayoutHelpers';
import {
  sanitizeTouchControlsMode,
  sanitizeTouchOpacity,
  sanitizeTouchScale,
  shouldShowTouchControls,
} from '../src/data/touchControlsHelpers';

test('filterNonOverlappingSignposts hides blank wooden sign behind story plaque', () => {
  const signs = [{ x: 150 }, { x: 1280 }, { x: 2010 }];
  const kept = filterNonOverlappingSignposts(signs, [205], 120);
  assert.deepEqual(kept, [{ x: 1280 }, { x: 2010 }]);
});

test('computeSignBoardBox keeps plaque away from player spawn and HUD top', () => {
  const box = computeSignBoardBox({
    viewWidth: 915,
    anchorScreenX: 110,
    groundScreenY: 390,
    textWidth: 120,
    fontSize: 13,
    scale: 1,
    verticalOffsetPx: 0,
    avoidPlayerScreenX: 80,
  });
  assert.ok(box.left >= 10);
  assert.ok(box.left + box.width <= 905);
  assert.ok(box.top >= 54);
});

test('computeNpcBubbleBox lifts bubble above colliding signboard', () => {
  const sign = { left: 260, top: 260, width: 140, height: 28 };
  const bubble = computeNpcBubbleBox({
    viewWidth: 915,
    npcScreenX: 330,
    npcGroundY: 340,
    textWidth: 150,
    fontSize: 13,
    scale: 1,
    verticalOffsetPx: 0,
    reservedBoxes: [sign],
  });
  assert.equal(rectsOverlap(bubble, sign, 2), false);
  assert.ok(bubble.top >= 54);
});

test('touch controls helpers sanitize values and auto-hide on desktop mouse', () => {
  assert.equal(sanitizeTouchControlsMode('weird'), 'auto');
  assert.equal(sanitizeTouchScale(5), 1.35);
  assert.equal(sanitizeTouchScale(0.1), 0.7);
  assert.equal(sanitizeTouchOpacity(0.05), 0.25);
  assert.equal(sanitizeTouchOpacity(2), 0.95);
  assert.equal(shouldShowTouchControls({ mode: 'auto', isCoarsePointer: false, hasSeenTouchInput: false }), false);
  assert.equal(shouldShowTouchControls({ mode: 'auto', isCoarsePointer: true, hasSeenTouchInput: false }), true);
  assert.equal(shouldShowTouchControls({ mode: 'auto', isCoarsePointer: false, hasSeenTouchInput: true }), true);
  assert.equal(shouldShowTouchControls({ mode: 'always', isCoarsePointer: false, hasSeenTouchInput: false }), true);
  assert.equal(shouldShowTouchControls({ mode: 'off', isCoarsePointer: true, hasSeenTouchInput: true }), false);
});
