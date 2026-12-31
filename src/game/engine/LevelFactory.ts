import { LevelDefinition } from '../../types/game';
import { buildBonusBossLevels } from './levels/bonusLevels';
import { buildCampaignLevels } from './levels/campaignLevels';
import { extendCampaignLevel } from './levels/levelExtender';

const ALL_TEMPLATES: LevelDefinition[] = [
  ...buildCampaignLevels().map(extendCampaignLevel),
  ...buildBonusBossLevels(),
];

export function cloneLevel(src: LevelDefinition): LevelDefinition {
  return {
    ...src,
    platforms: src.platforms.map((p) => ({ ...p })),
    hazards: src.hazards.map((h) => ({ ...h })),
    signposts: src.signposts.map((s) => ({ ...s })),
    collectibles: src.collectibles.map((c) => ({ ...c })),
    enemies: src.enemies.map((e) => ({ ...e })),
  };
}

export function getAllLevels(): LevelDefinition[] {
  return ALL_TEMPLATES.map(cloneLevel);
}

export function buildLevel(levelId: string): LevelDefinition {
  const found = ALL_TEMPLATES.find((l) => l.id === levelId) ?? ALL_TEMPLATES[0];
  return cloneLevel(found);
}

export function getMainCampaignLevels(): LevelDefinition[] {
  return ALL_TEMPLATES.filter((l) => !l.isBonusBoss).map(cloneLevel);
}

export function getBonusBossLevels(): LevelDefinition[] {
  return ALL_TEMPLATES.filter((l) => l.isBonusBoss).map(cloneLevel);
}

export function findNextLevelId(currentLevelId: string): string | null {
  const idx = ALL_TEMPLATES.findIndex((l) => l.id === currentLevelId);
  if (idx < 0 || idx >= ALL_TEMPLATES.length - 1) return null;
  const current = ALL_TEMPLATES[idx];
  const next = ALL_TEMPLATES[idx + 1];
  if (!current.isBonusBoss && next.isBonusBoss) return null;
  return next.id;
}
