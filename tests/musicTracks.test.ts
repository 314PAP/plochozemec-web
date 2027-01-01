import assert from 'node:assert/strict';
import test from 'node:test';
import { getBonusBossLevels, getMainCampaignLevels } from '../src/game/engine/LevelFactory';
import { BONUS_TRACKS, getTrackDisplayTitle, MUSIC_TRACKS, resolveTrackIdForLevel } from '../src/game/audio/musicTracksBonus';
import { LATE_TRACKS } from '../src/game/audio/musicTracksLate';
import { MAIN_TRACKS } from '../src/game/audio/musicTracksMain';
import { computeHarmonisedJingleNotes } from '../src/game/audio/musicTrackTypes';
import { SituationalMusicResolver } from '../src/game/audio/WebSoundEngine';
import { WorldTheme } from '../src/types/game';

test('Every main level (1..16) and bonus arena (1..6) resolves to a distinct procedural music track', () => {
  const mainLevels = getMainCampaignLevels();
  const bonusLevels = getBonusBossLevels();
  assert.equal(mainLevels.length, 16);
  assert.equal(bonusLevels.length, 6);

  const seenTrackIds = new Set<string>();
  const seenTitlesCz = new Set<string>();
  const seenTitlesEn = new Set<string>();

  for (const level of [...mainLevels, ...bonusLevels]) {
    const trackId = resolveTrackIdForLevel(level.id, level.worldTheme, false);
    assert.ok(!seenTrackIds.has(trackId), `Duplicate trackId ${trackId} for level ${level.id}`);
    seenTrackIds.add(trackId);

    const cfg = MUSIC_TRACKS[trackId];
    assert.ok(cfg, `Missing TrackConfig for ${trackId}`);
    assert.ok(cfg.bpm >= 75 && cfg.bpm <= 160, `BPM out of range for ${trackId}: ${cfg.bpm}`);
    assert.ok(cfg.cutoffHz >= 900 && cfg.cutoffHz <= 1800, `Cutoff out of range for ${trackId}`);
    assert.equal(cfg.chords.length, 4, `Track ${trackId} must have 4-bar chord progression`);
    assert.ok(!seenTitlesCz.has(cfg.titleCz), `Duplicate CZ title ${cfg.titleCz}`);
    assert.ok(!seenTitlesEn.has(cfg.titleEn), `Duplicate EN title ${cfg.titleEn}`);
    seenTitlesCz.add(cfg.titleCz);
    seenTitlesEn.add(cfg.titleEn);
  }

  assert.equal(seenTrackIds.size, 22);
  assert.ok(MAIN_TRACKS.menu && MAIN_TRACKS.world_map && MAIN_TRACKS.boss_rush);
  assert.equal(Object.keys(MAIN_TRACKS).length + Object.keys(LATE_TRACKS).length + Object.keys(BONUS_TRACKS).length, 25);
});

test('SituationalMusicResolver keeps unique level track while toggling boss, danger, and portal layers', () => {
  const normal = SituationalMusicResolver.resolveForLevel({
    levelId: 'world_3',
    theme: WorldTheme.GLASS_OCEAN,
    isBonusBoss: false,
    isBossActive: false,
    isCriticalDanger: false,
    isPortalUnlocked: false,
  });
  assert.equal(normal.trackId, 'world_3');
  assert.deepEqual(normal.layers, { bossIntensity: false, dangerHeartbeat: false, portalLift: false });

  const bossAndDanger = SituationalMusicResolver.resolveForLevel({
    levelId: 'world_3',
    theme: WorldTheme.GLASS_OCEAN,
    isBonusBoss: false,
    isBossActive: true,
    isCriticalDanger: true,
    isPortalUnlocked: false,
  });
  assert.equal(bossAndDanger.trackId, 'world_3');
  assert.deepEqual(bossAndDanger.layers, { bossIntensity: true, dangerHeartbeat: true, portalLift: false });

  const rush = SituationalMusicResolver.resolveForLevel({
    levelId: 'bonus_2',
    theme: WorldTheme.BOSS_STUDIO,
    isBonusBoss: true,
    isBossRush: true,
  });
  assert.equal(rush.trackId, 'boss_rush');
  assert.equal(rush.layers.bossIntensity, true);
});

test('Track titles localize cleanly and jingles harmonize with active track rootMidi', () => {
  assert.equal(getTrackDisplayTitle('world_1', false), 'Horizontální louky');
  assert.equal(getTrackDisplayTitle('world_1', true), 'Horizon Meadows');

  const cVictory = computeHarmonisedJingleNotes(48, 'victory');
  const fVictory = computeHarmonisedJingleNotes(41, 'victory');
  assert.equal(cVictory.length, 5);
  assert.ok(cVictory[0] > fVictory[0]);
  assert.ok(cVictory[4] > cVictory[0]);
});
