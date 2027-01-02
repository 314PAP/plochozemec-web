import assert from 'node:assert/strict';
import test from 'node:test';
import {
  biomeCardSilhouettePath,
  calmPulse,
  findGroundBelowRect,
  resolveBiomeSilhouetteKind,
} from '../src/game/graphics/visualPolishHelpers';
import { PlatformType, WorldTheme } from '../src/types/game';

test('findGroundBelowRect picks the closest non-faded surface underneath within maxDrop', () => {
  const platforms = [
    { id: 'far', x: 0, y: 360, width: 200, height: 24, type: PlatformType.SOLID, isFadedOut: false },
    { id: 'faded', x: 0, y: 240, width: 200, height: 24, type: PlatformType.CLOUD_FADING, isFadedOut: true },
    { id: 'near', x: 40, y: 280, width: 120, height: 24, type: PlatformType.SOLID, isFadedOut: false },
  ] as any[];

  const hit = findGroundBelowRect(platforms, 80, 220, 160);
  assert.ok(hit);
  assert.equal(hit.y, 280);
  assert.equal(hit.drop, 60);

  const missed = findGroundBelowRect(platforms, 350, 220, 160);
  assert.equal(missed, null);

  const tooFar = findGroundBelowRect(platforms, 80, 60, 120);
  assert.equal(tooFar, null);
});

test('calmPulse caps angular frequency below flicker thresholds and freezes under reducedMotion', () => {
  // Under reduced motion, always returns stable midpoint
  assert.equal(calmPulse(1.23, 20, 0.2, 0.8, true), 0.5);
  assert.equal(calmPulse(9.87, 18, 0.2, 0.8, true), 0.5);

  // With normal motion, output stays strictly in [min, max] and caps freq at 6 rad/s
  const vHigh = calmPulse(1.23, 24, 0.2, 0.8, false);
  const vCap = calmPulse(1.23, 6, 0.2, 0.8, false);
  assert.ok(vHigh >= 0.2 && vHigh <= 0.8);
  assert.equal(vHigh, vCap);
});

test('resolveBiomeSilhouetteKind maps biomes distinctly and returns valid SVG paths', () => {
  assert.equal(resolveBiomeSilhouetteKind(WorldTheme.ICE_WALL), 'ice');
  assert.equal(resolveBiomeSilhouetteKind(WorldTheme.GLASS_OCEAN), 'water');
  assert.equal(resolveBiomeSilhouetteKind(WorldTheme.FOUCAULT_LAB), 'tech');
  assert.equal(resolveBiomeSilhouetteKind(WorldTheme.MOON_STUDIO), 'studio');
  assert.equal(resolveBiomeSilhouetteKind(WorldTheme.BOSS_EMPEROR), 'boss');
  assert.equal(resolveBiomeSilhouetteKind(WorldTheme.EDGE_MEADOW), 'meadow');

  const kinds = ['ice', 'water', 'tech', 'studio', 'boss', 'meadow'] as const;
  const paths = new Set(kinds.map((k) => biomeCardSilhouettePath(k)));
  assert.equal(paths.size, kinds.length);
  for (const p of paths) {
    assert.ok(p.startsWith('M0 48') && p.endsWith('Z'));
  }
});
