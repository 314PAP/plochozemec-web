import { ACHIEVEMENTS_CATALOG } from '../i18n/locale';
import {
  AchievementDefinition,
  AchievementState,
  GameProgressSave,
} from '../types/game';

export interface AchievementEvaluationResult {
  items: AchievementState[];
  newlyUnlocked: AchievementDefinition[];
}

export function computeLevelsCleared(save: GameProgressSave): number {
  return Object.values(save.levelRecords).filter((r) => r.completed).length;
}

export function computeBossesDefeated(save: GameProgressSave): number {
  return Object.values(save.levelRecords).filter(
    (r) => r.completed && r.levelId.startsWith('bonus_')
  ).length;
}

export function computeAchievementBonusScore(save: GameProgressSave): number {
  const unlockedSet = new Set(save.unlockedAchievementIds);
  return ACHIEVEMENTS_CATALOG
    .filter((d) => unlockedSet.has(d.id))
    .reduce((acc, d) => acc + d.rewardPoints, 0);
}

export function computeBossRushBonusScore(save: GameProgressSave, bonusByTierId: Record<string, number>): number {
  return save.bossRushUnlockedRewards.reduce(
    (acc, id) => acc + (bonusByTierId[id] ?? 0),
    0
  );
}

export function evaluateAchievements(
  save: GameProgressSave,
  inRunSavedGlobers = 0
): AchievementEvaluationResult {
  const totalGlobersEffective = Math.max(0, save.totalSavedGlobers + Math.max(0, inRunSavedGlobers));
  const mainWorldsCleared = Object.values(save.levelRecords).filter(
    (r) => r.completed && r.levelId.startsWith('world_')
  ).length;
  const bossesCleared = computeBossesDefeated(save);
  const totalLevelsCleared = computeLevelsCleared(save);
  const mercatorDone =
    save.levelRecords['bonus_5']?.completed === true || save.parriedChargesCount > 0;
  const collectibleKindsCount = save.collectedKinds.length;
  const uniqueItemsCount = save.collectedItemIds.length;
  const alreadyUnlocked = new Set(save.unlockedAchievementIds);

  const items: AchievementState[] = [];
  const newlyUnlocked: AchievementDefinition[] = [];

  for (const def of ACHIEVEMENTS_CATALOG) {
    let localProgress = 0;
    switch (def.id) {
      case 'first_slap_victory':
        localProgress = Math.min(totalLevelsCleared, def.target);
        break;
      case 'save_50_globers':
        localProgress = Math.min(totalGlobersEffective, def.target);
        break;
      case 'save_120_globers':
        localProgress = Math.min(totalGlobersEffective, def.target);
        break;
      case 'all_collectible_types':
        localProgress = Math.min(collectibleKindsCount, def.target);
        break;
      case 'hoarder_25_items':
        localProgress = Math.min(uniqueItemsCount, def.target);
        break;
      case 'reflect_master_10':
        localProgress = Math.min(save.reflectedProjectilesCount, def.target);
        break;
      case 'parry_mercator':
        localProgress = mercatorDone ? 1 : 0;
        break;
      case 'boss_slayer_all':
        localProgress = Math.min(bossesCleared, def.target);
        break;
      case 'campaign_complete':
        localProgress = Math.min(mainWorldsCleared, def.target);
        break;
      default:
        localProgress = 0;
    }

    const wasUnlocked = alreadyUnlocked.has(def.id);
    const isUnlockedNow = wasUnlocked || localProgress >= def.target;

    if (isUnlockedNow && !wasUnlocked) {
      newlyUnlocked.push(def);
    }

    items.push({
      definition: def,
      progressCurrent: isUnlockedNow ? def.target : localProgress,
      unlocked: isUnlockedNow,
    });
  }

  return { items, newlyUnlocked };
}
