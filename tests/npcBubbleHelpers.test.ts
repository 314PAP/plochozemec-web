import assert from 'node:assert/strict';
import test from 'node:test';
import {
  NPC_BUBBLE_CONFIG,
  ProximityBubbleTracker,
  SIGN_LABEL_CONFIG,
} from '../src/game/graphics/npcBubbleState.ts';
import { computeNpcBubbleBox, computeSignBoardBox } from '../src/game/graphics/signLayoutHelpers.ts';

test('NPC speech bubble shows on entry, fades out after TTL, and stays hidden while standing still', () => {
  const tracker = new ProximityBubbleTracker();
  const alphaStart = tracker.sample('world_1', 'npc_sloj', 40, 1.0, NPC_BUBBLE_CONFIG);
  assert.equal(alphaStart, 0); // smooth fade-in starts from 0

  const alphaMid = tracker.sample('world_1', 'npc_sloj', 40, 1.8, NPC_BUBBLE_CONFIG);
  assert.ok(alphaMid > 0.9, `expected visible mid-session alpha, got ${alphaMid}`);

  const alphaFading = tracker.sample('world_1', 'npc_sloj', 40, 4.9, NPC_BUBBLE_CONFIG);
  assert.ok(alphaFading > 0 && alphaFading < 0.6, `expected fading alpha, got ${alphaFading}`);

  const alphaExpired = tracker.sample('world_1', 'npc_sloj', 40, 5.25, NPC_BUBBLE_CONFIG);
  assert.equal(alphaExpired, 0);

  // Still standing near NPC after TTL must stay hidden
  const alphaStillHidden = tracker.sample('world_1', 'npc_sloj', 40, 9.0, NPC_BUBBLE_CONFIG);
  assert.equal(alphaStillHidden, 0);
});

test('Leaving proximity hides bubble and returning beyond resetRadius allows showing again', () => {
  const tracker = new ProximityBubbleTracker();
  tracker.sample('world_1', 'npc_sloj', 50, 0, NPC_BUBBLE_CONFIG);
  assert.equal(tracker.sample('world_1', 'npc_sloj', 50, 5.0, NPC_BUBBLE_CONFIG), 0);

  // Just outside showRadius doesn't reset
  assert.equal(tracker.sample('world_1', 'npc_sloj', 205, 5.5, NPC_BUBBLE_CONFIG), 0);
  assert.equal(tracker.sample('world_1', 'npc_sloj', 50, 6.0, NPC_BUBBLE_CONFIG), 0);

  // Far away (>= resetRadiusPx) resets session
  assert.equal(tracker.sample('world_1', 'npc_sloj', 250, 6.5, NPC_BUBBLE_CONFIG), 0);
  tracker.sample('world_1', 'npc_sloj', 50, 7.0, NPC_BUBBLE_CONFIG);
  const reShown = tracker.sample('world_1', 'npc_sloj', 50, 7.5, NPC_BUBBLE_CONFIG);
  assert.ok(reShown > 0.9, `expected bubble to re-show after exit+return, got ${reShown}`);
});

test('Sign label auto-fades on spawn so start sign never sticks permanently', () => {
  const tracker = new ProximityBubbleTracker();
  tracker.sample('world_1', 'sign_start', 80, 0, SIGN_LABEL_CONFIG);
  assert.ok(tracker.sample('world_1', 'sign_start', 80, 0.5, SIGN_LABEL_CONFIG) > 0.9);
  assert.equal(tracker.sample('world_1', 'sign_start', 80, 4.1, SIGN_LABEL_CONFIG), 0);
});

test('NPC bubble and signboard clamp strictly above touch controls zone on short phone landscape', () => {
  const viewH = 360;
  const clearance = 96;
  const bubble = computeNpcBubbleBox({
    viewWidth: 740,
    viewHeight: viewH,
    bottomClearancePx: clearance,
    npcScreenX: 110,
    npcGroundY: 345,
    textWidth: 220,
    fontSize: 13,
    scale: 0.85,
    verticalOffsetPx: 0,
    reservedBoxes: [],
  });
  assert.ok(
    bubble.top + bubble.height + 10 <= viewH - clearance + 0.01,
    `bubble bottom ${bubble.top + bubble.height + 10} overlaps touch zone ${viewH - clearance}`
  );

  const sign = computeSignBoardBox({
    viewWidth: 915,
    viewHeight: 412,
    bottomClearancePx: clearance,
    anchorScreenX: 140,
    groundScreenY: 400,
    textWidth: 160,
    fontSize: 12,
    scale: 0.82,
    verticalOffsetPx: 0,
  });
  assert.ok(
    sign.top + sign.height <= 412 - clearance + 0.01,
    `sign bottom ${sign.top + sign.height} overlaps touch zone ${412 - clearance}`
  );
});
