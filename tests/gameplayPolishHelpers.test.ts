import assert from 'node:assert/strict';
import test from 'node:test';
import {
  COMBO_MAX_MULTIPLIER,
  COMBO_WINDOW_SECONDS,
  computeCoinMagnetPull,
  computeCoinStreakPitchRatio,
  computeComboBonusPoints,
  computeComboMultiplier,
  computeIsNewBestScore,
  computeIsNewBestTime,
  computeLevelStarsDetailed,
  computeTotalStars,
  formatComboMultiplierLabel,
  MAX_TOTAL_STARS,
} from '../src/game/engine/gameplayPolishHelpers';
import { GameProgressSave } from '../src/types/game';

test('combo multiplier scales monotonically and caps cleanly', () => {
  assert.equal(COMBO_WINDOW_SECONDS, 3.5);
  assert.equal(computeComboMultiplier(0), 1);
  assert.equal(computeComboMultiplier(1), 1);
  assert.equal(computeComboMultiplier(2), 1.25);
  assert.equal(computeComboMultiplier(3), 1.5);
  assert.equal(computeComboMultiplier(5), 2);
  assert.equal(computeComboMultiplier(9), COMBO_MAX_MULTIPLIER);
  assert.equal(computeComboMultiplier(15), COMBO_MAX_MULTIPLIER);
  assert.equal(formatComboMultiplierLabel(1), '1');
  assert.equal(formatComboMultiplierLabel(2), '1.25');
  assert.equal(formatComboMultiplierLabel(3), '1.5');
  assert.equal(formatComboMultiplierLabel(9), '3');
});

test('combo bonus points apply multiplier cleanly', () => {
  assert.equal(computeComboBonusPoints(100, 1), 100);
  assert.equal(computeComboBonusPoints(100, 2), 125);
  assert.equal(computeComboBonusPoints(100, 3), 150);
  assert.equal(computeComboBonusPoints(100, 9), 300);
  assert.equal(computeComboBonusPoints(0, 9), 0);
});

test('coin magnet pull respects passive radius, powerup radius, and inner snap', () => {
  assert.equal(computeCoinMagnetPull(150, false), 0);
  assert.equal(computeCoinMagnetPull(2, false), 0);
  const passiveNear = computeCoinMagnetPull(20, false);
  const passiveFar = computeCoinMagnetPull(80, false);
  assert.ok(passiveNear > passiveFar && passiveFar > 0);
  const powerupFar = computeCoinMagnetPull(220, true);
  assert.ok(powerupFar > passiveNear);
  assert.equal(computeCoinMagnetPull(300, true), 0);
});

test('coin streak pitch rises smoothly and caps cleanly at octave (2x)', () => {
  const p1 = computeCoinStreakPitchRatio(1);
  const p2 = computeCoinStreakPitchRatio(2);
  const p7 = computeCoinStreakPitchRatio(7);
  const p12 = computeCoinStreakPitchRatio(12);
  assert.equal(p1, 1);
  assert.ok(p2 > p1);
  assert.equal(p7, 2);
  assert.equal(p12, 2);
});

test('level stars and best comparison helpers behave accurately', () => {
  assert.equal(
    computeLevelStarsDetailed({
      isVictory: false,
      hp: 3,
      collectedCoins: 10,
      totalCoins: 10,
      enemiesSlapped: 5,
      totalEnemies: 5,
      elapsedSeconds: 30,
    }),
    0,
  );
  assert.equal(
    computeLevelStarsDetailed({
      isVictory: true,
      hp: 3,
      collectedCoins: 7,
      totalCoins: 10,
      enemiesSlapped: 5,
      totalEnemies: 5,
      elapsedSeconds: 120,
    }),
    3,
  );
  assert.equal(
    computeLevelStarsDetailed({
      isVictory: true,
      hp: 2,
      collectedCoins: 2,
      totalCoins: 10,
      enemiesSlapped: 1,
      totalEnemies: 5,
      elapsedSeconds: 120,
    }),
    2,
  );
  assert.equal(
    computeLevelStarsDetailed({
      isVictory: true,
      hp: 1,
      collectedCoins: 0,
      totalCoins: 10,
      enemiesSlapped: 0,
      totalEnemies: 5,
      elapsedSeconds: 140,
    }),
    1,
  );

  assert.equal(computeIsNewBestScore(1500, 1000), true);
  assert.equal(computeIsNewBestScore(1000, 1000), false);
  assert.equal(computeIsNewBestScore(500, 0), true);

  assert.equal(computeIsNewBestTime(42000, 50000), true);
  assert.equal(computeIsNewBestTime(55000, 50000), false);
  assert.equal(computeIsNewBestTime(42000, 0), true);
  assert.equal(computeIsNewBestTime(0, 50000), false);
});

test('computeTotalStars sums capped per-level stars safely', () => {
  assert.equal(MAX_TOTAL_STARS, 66);
  const saveEmpty = { levelRecords: {} } as unknown as GameProgressSave;
  assert.equal(computeTotalStars(saveEmpty), 0);
  const save = {
    levelRecords: {
      world_1: { stars: 3 },
      world_2: { stars: 2 },
      world_3: { stars: 5 },
      world_4: { stars: -1 },
    },
  } as unknown as GameProgressSave;
  assert.equal(computeTotalStars(save), 8);
});
