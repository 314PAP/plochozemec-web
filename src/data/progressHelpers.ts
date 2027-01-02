import {
  BOSS_RUSH_ORDERED_IDS,
  BOSS_RUSH_REWARD_TIERS,
  DOMINIK_SKINS,
  GameLocale,
  getSkinSpec,
  isSkinUnlocked,
} from '../i18n/locale';
import {
  AuthUser,
  BossRushRecord,
  BossRushRewardTier,
  DominikSkin,
  GameplayMessagesMode,
  GameProgressSave,
  LeaderboardEntry,
  LevelRecord,
} from '../types/game';
import {
  computeAchievementBonusScore,
  computeBossesDefeated,
  computeBossRushBonusScore,
  computeLevelsCleared,
} from './AchievementEvaluator';
import { sanitizeAudioVolume } from '../game/audio/audioUnlockHelpers';
import { sanitizeReadingSpeed } from '../game/engine/subtitleTiming';
import { DEFAULT_UI_THEME, sanitizeUiTheme } from '../game/engine/uiThemes';
import {
  sanitizeTouchControlsMode,
  sanitizeTouchOpacity,
  sanitizeTouchScale,
  TOUCH_CONTROLS_DEFAULT_MODE,
  TOUCH_CONTROLS_DEFAULT_OPACITY,
  TOUCH_CONTROLS_DEFAULT_SCALE,
} from './touchControlsHelpers';

export const PROGRESS_STORAGE_KEY = 'plochozemec_progress_v1';
export const LEADERBOARD_STORAGE_KEY = 'plochozemec_leaderboard_v1';
export const BOSSRUSH_STORAGE_KEY = 'plochozemec_bossrush_v1';
export const AUTH_STORAGE_KEY = 'plochozemec_auth_v1';

const BOSSRUSH_BONUS_MAP: Record<string, number> = Object.fromEntries(
  BOSS_RUSH_REWARD_TIERS.map((t) => [t.id, t.bonusScore])
);

export function createDefaultProgressSave(): GameProgressSave {
  return {
    schemaVersion: 1,
    playerName: '',
    nameConfirmed: false,
    profileAvatar: '🏓',
    unlockedLevelIds: ['world_1'],
    levelRecords: {},
    totalSavedGlobers: 0,
    collectedItemIds: [],
    collectedKinds: [],
    unlockedAchievementIds: [],
    reflectedProjectilesCount: 0,
    parriedChargesCount: 0,
    selectedSkinId: DominikSkin.CLASSIC,
    musicEnabled: true,
    sfxEnabled: true,
    musicVolume: 0.55,
    sfxVolume: 0.85,
    hapticsEnabled: true,
    bossRushBestTimeMillis: 0,
    bossRushBestBossCount: 0,
    bossRushUnlockedRewards: [],
    languageCode: 'cs',
    readingSpeed: 'normal',
    gameplayMessagesMode: 'menu',
    uiTheme: DEFAULT_UI_THEME,
    storySeenIds: [],
    storyCollectibleIds: [],
    touchControlsMode: TOUCH_CONTROLS_DEFAULT_MODE,
    touchControlsScale: TOUCH_CONTROLS_DEFAULT_SCALE,
    touchControlsOpacity: TOUCH_CONTROLS_DEFAULT_OPACITY,
  };
}

export function sanitizeGameplayMessagesMode(v: unknown): GameplayMessagesMode {
  return v === 'off' || v === 'minimal' || v === 'menu' ? v : 'menu';
}

export function computeTotalScore(save: GameProgressSave): number {
  const levelsSum = Object.values(save.levelRecords).reduce(
    (acc, r) => acc + Math.max(0, r.bestScore),
    0
  );
  return (
    levelsSum +
    computeAchievementBonusScore(save) +
    computeBossRushBonusScore(save, BOSSRUSH_BONUS_MAP)
  );
}

export function computeBestRecordScore(save: GameProgressSave): number {
  return Object.values(save.levelRecords).reduce(
    (best, r) => Math.max(best, Math.max(0, r.bestScore)),
    0
  );
}

export function extractUnlockedBossIds(unlockedLevelIds: string[]): string[] {
  const unlocked = new Set(unlockedLevelIds);
  return BOSS_RUSH_ORDERED_IDS.filter((id) => unlocked.has(id));
}

export function sanitizeVolume(v: unknown, fallback = 0.75): number {
  return sanitizeAudioVolume(v, fallback);
}

export function sanitizeSave(raw: Partial<GameProgressSave> | null | undefined): GameProgressSave {
  const def = createDefaultProgressSave();
  if (!raw || typeof raw !== 'object') return def;

  const unlocked = Array.isArray(raw.unlockedLevelIds)
    ? Array.from(new Set(raw.unlockedLevelIds.filter((id): id is string => typeof id === 'string' && id.trim().length > 0)))
    : def.unlockedLevelIds;
  if (unlocked.length === 0) unlocked.push('world_1');

  const collectedIds = Array.isArray(raw.collectedItemIds)
    ? Array.from(new Set(raw.collectedItemIds.filter((id): id is string => typeof id === 'string' && id.trim().length > 0)))
    : [];

  const candidateSkin = getSkinSpec(typeof raw.selectedSkinId === 'string' ? raw.selectedSkinId : DominikSkin.CLASSIC);
  const safeSkinId = isSkinUnlocked(candidateSkin, collectedIds.length)
    ? candidateSkin.id
    : DominikSkin.CLASSIC;

  const sanitizedRecords: Record<string, LevelRecord> = {};
  if (raw.levelRecords && typeof raw.levelRecords === 'object') {
    for (const [k, rec] of Object.entries(raw.levelRecords)) {
      if (!rec || typeof rec !== 'object') continue;
      sanitizedRecords[k] = {
        levelId: typeof rec.levelId === 'string' ? rec.levelId : k,
        completed: Boolean(rec.completed),
        bestScore: typeof rec.bestScore === 'number' && Number.isFinite(rec.bestScore) ? Math.max(0, Math.floor(rec.bestScore)) : 0,
        bestTimeMillis: typeof rec.bestTimeMillis === 'number' && Number.isFinite(rec.bestTimeMillis) ? Math.max(0, Math.floor(rec.bestTimeMillis)) : 0,
        stars: typeof rec.stars === 'number' && Number.isFinite(rec.stars) ? Math.max(0, Math.min(3, Math.floor(rec.stars))) : (rec.completed ? 1 : 0),
        globersSavedInBest: typeof rec.globersSavedInBest === 'number' && Number.isFinite(rec.globersSavedInBest) ? Math.max(0, Math.floor(rec.globersSavedInBest)) : 0,
      };
    }
  }

  return {
    schemaVersion: 1,
    playerName:
      typeof raw.playerName === 'string'
        ? raw.playerName.trim().slice(0, 24)
        : '',
    nameConfirmed: raw.nameConfirmed === true && typeof raw.playerName === 'string' && raw.playerName.trim().length > 0,
    profileAvatar:
      typeof raw.profileAvatar === 'string' && raw.profileAvatar.trim().length > 0
        ? raw.profileAvatar.trim().slice(0, 16)
        : '🏓',
    unlockedLevelIds: unlocked.slice(0, 25),
    levelRecords: sanitizedRecords,
    totalSavedGlobers: typeof raw.totalSavedGlobers === 'number' && Number.isFinite(raw.totalSavedGlobers) ? Math.max(0, Math.floor(raw.totalSavedGlobers)) : 0,
    collectedItemIds: collectedIds,
    collectedKinds: Array.isArray(raw.collectedKinds)
      ? Array.from(new Set(raw.collectedKinds.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)))
      : [],
    unlockedAchievementIds: Array.isArray(raw.unlockedAchievementIds)
      ? Array.from(new Set(raw.unlockedAchievementIds.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)))
      : [],
    reflectedProjectilesCount: typeof raw.reflectedProjectilesCount === 'number' ? Math.max(0, Math.min(999_999, Math.floor(raw.reflectedProjectilesCount))) : 0,
    parriedChargesCount: typeof raw.parriedChargesCount === 'number' ? Math.max(0, Math.min(999_999, Math.floor(raw.parriedChargesCount))) : 0,
    selectedSkinId: safeSkinId,
    musicEnabled: typeof raw.musicEnabled === 'boolean' ? raw.musicEnabled : true,
    sfxEnabled: typeof raw.sfxEnabled === 'boolean' ? raw.sfxEnabled : true,
    musicVolume: sanitizeVolume(raw.musicVolume, def.musicVolume),
    sfxVolume: sanitizeVolume(raw.sfxVolume, def.sfxVolume),
    hapticsEnabled: typeof raw.hapticsEnabled === 'boolean' ? raw.hapticsEnabled : true,
    bossRushBestTimeMillis: typeof raw.bossRushBestTimeMillis === 'number' ? Math.max(0, Math.floor(raw.bossRushBestTimeMillis)) : 0,
    bossRushBestBossCount: typeof raw.bossRushBestBossCount === 'number' ? Math.max(0, Math.min(6, Math.floor(raw.bossRushBestBossCount))) : 0,
    bossRushUnlockedRewards: Array.isArray(raw.bossRushUnlockedRewards)
      ? Array.from(new Set(raw.bossRushUnlockedRewards.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)))
      : [],
    languageCode: raw.languageCode === 'en' ? 'en' : 'cs',
    readingSpeed: sanitizeReadingSpeed(raw.readingSpeed),
    gameplayMessagesMode: sanitizeGameplayMessagesMode(raw.gameplayMessagesMode),
    uiTheme: sanitizeUiTheme(raw.uiTheme),
    storySeenIds: Array.isArray(raw.storySeenIds)
      ? Array.from(new Set(raw.storySeenIds.filter((x): x is string => typeof x === 'string' && x.trim().length > 0))).slice(0, 80)
      : [],
    storyCollectibleIds: Array.isArray(raw.storyCollectibleIds)
      ? Array.from(new Set(raw.storyCollectibleIds.filter((x): x is string => typeof x === 'string' && x.trim().length > 0))).slice(0, 40)
      : [],
    touchControlsMode: sanitizeTouchControlsMode(raw.touchControlsMode),
    touchControlsScale: sanitizeTouchScale(raw.touchControlsScale),
    touchControlsOpacity: sanitizeTouchOpacity(raw.touchControlsOpacity),
  };
}

export function unlockNextStages(completedId: string, unlocked: Set<string>): void {
  switch (completedId) {
    case 'world_1':
      unlocked.add('world_2');
      break;
    case 'world_2':
      unlocked.add('world_3');
      break;
    case 'world_3':
      unlocked.add('world_4');
      unlocked.add('bonus_1');
      break;
    case 'world_4':
      unlocked.add('world_5');
      break;
    case 'world_5':
      unlocked.add('world_6');
      unlocked.add('bonus_2');
      break;
    case 'world_6':
      unlocked.add('world_7');
      break;
    case 'world_7':
      unlocked.add('world_8');
      break;
    case 'world_8':
      unlocked.add('world_9');
      unlocked.add('bonus_3');
      break;
    case 'world_9':
      unlocked.add('world_10');
      break;
    case 'world_10':
      unlocked.add('world_11');
      break;
    case 'world_11':
      unlocked.add('world_12');
      break;
    case 'world_12':
      unlocked.add('world_13');
      unlocked.add('bonus_4');
      break;
    case 'world_13':
      unlocked.add('world_14');
      break;
    case 'world_14':
      unlocked.add('world_15');
      unlocked.add('bonus_5');
      break;
    case 'world_15':
      unlocked.add('world_16');
      break;
    case 'world_16':
      unlocked.add('bonus_6');
      break;
  }
}
