import {
  CollectibleKind,
  EnemyKind,
  HazardKind,
  LevelDefinition,
  PhysicsKind,
  Platform,
  PlatformType,
  WorldTheme,
} from '../../../types/game';
import { col, enemy, hazard, plat, sign } from './campaignHelpers';

const ICE_BIOMES = new Set<WorldTheme>([
  WorldTheme.ICE_WALL,
  WorldTheme.PENGUIN_FORTRESS,
  WorldTheme.SILICON_TUNDRA,
]);

const LASER_BIOMES = new Set<WorldTheme>([
  WorldTheme.FOUCAULT_LAB,
  WorldTheme.MOON_STUDIO,
  WorldTheme.SATELLITE_FACTORY,
  WorldTheme.PERSPECTIVE_TOWER,
  WorldTheme.STAR_PROJECTOR,
  WorldTheme.SOLAR_CLOCKWORK,
  WorldTheme.CARTOGRAPHY_VAULT,
  WorldTheme.HYPERBOREA_CORE,
]);

const GROUND_Y = 470;

function pickHazardKind(theme: WorldTheme): HazardKind {
  if (ICE_BIOMES.has(theme)) return HazardKind.ICE_SPIKE;
  if (LASER_BIOMES.has(theme)) return HazardKind.PERSPECTIVE_LASER;
  return HazardKind.DENSITY_APPLE;
}

function pickGroundEnemy(theme: WorldTheme, tier: number, slot: number): EnemyKind {
  if (ICE_BIOMES.has(theme) && slot % 2 === 0) return EnemyKind.SKATER_GLOBER;
  if (tier >= 12 && slot % 3 === 1) return EnemyKind.SHOCK_GLOBER;
  if (tier >= 8 && slot % 2 === 1) return EnemyKind.JUMPER_GLOBER;
  if (tier >= 5 && slot % 3 === 2) return EnemyKind.CURVED_GLOBER;
  return EnemyKind.PATROL_GLOBER;
}

/**
 * Extends every main campaign level with a fair, themed, escalating platforming gauntlet
 * inserted strictly before the final Boss Arena platform. Bonus boss levels are untouched.
 */
export function extendCampaignLevel(src: LevelDefinition): LevelDefinition {
  if (src.isBonusBoss || src.id.startsWith('bonus_')) return src;

  const tier = Math.max(1, Math.min(16, src.difficultyTier || 1));
  const isIce = ICE_BIOMES.has(src.worldTheme) || src.physicsKind === PhysicsKind.ANTARCTIC_ICE;
  const hazKind = pickHazardKind(src.worldTheme);

  // Locate the final arena floor holding the portal so we preserve the Boss Arena intact
  const portalPlat =
    src.platforms
      .filter(
        (p) =>
          p.type !== PlatformType.WALL_OBSTACLE &&
          p.x <= src.portalX + 40 &&
          p.x + p.width >= src.portalX - 20
      )
      .sort((a, b) => b.width - a.width)[0] ??
    src.platforms
      .slice()
      .sort((a, b) => b.x + b.width - (a.x + a.width))[0];

  if (!portalPlat) return src;

  // Split cleanly at the left edge of the portal/arena platform (ensure enough space before portal)
  const splitX = Math.max(src.spawnX + 520, Math.min(portalPlat.x, src.portalX - 360));
  // Ensure the final arena platform has at least 480px width for a comfortable boss fight
  const arenaSafeStartY = Math.max(360, Math.min(GROUND_Y, portalPlat.y));

  // Build gauntlet segments starting immediately at splitX
  const baseFloorType = isIce ? PlatformType.ICE : PlatformType.SOLID;
  const stepWidth = tier >= 10 ? 112 : tier >= 5 ? 126 : 142;
  const gapEasy = tier >= 10 ? 96 : tier >= 5 ? 88 : 78;
  const gapMid = tier >= 10 ? 116 : tier >= 5 ? 104 : 92;

  const newPlatforms: Platform[] = [];
  const newEnemies = [...src.enemies];
  const newCollectibles = [...src.collectibles];
  const newHazards = [...src.hazards];
  const newSignposts = [...src.signposts];

  let cursorX = splitX;
  let lastY = Math.max(370, Math.min(GROUND_Y, arenaSafeStartY));

  // 1) Safe entry landing + checkpoint signpost right before the harder jumping section
  const entryW = 190;
  newPlatforms.push(plat(`${src.id}_ext_entry`, cursorX, lastY, entryW, 42, PlatformType.SOLID));
  newSignposts.push(
    sign(
      `${src.id}_ext_chk`,
      cursorX + 68,
      lastY - 56,
      'CHECKPOINT',
      tier >= 9
        ? 'Pozor! Teď tě čeká nejtěžší skákací pasáž před Boss Arénou.'
        : 'Záchytný bod! Připrav se na delší skákací úsek před koncem světa.'
    )
  );
  newCollectibles.push(col(`${src.id}_ext_c0`, cursorX + 135, lastY - 40, CollectibleKind.FLAT_COIN));
  cursorX += entryW + gapEasy;

  // 2) First ascending step + cloud fading hop
  const step1Y = Math.max(330, lastY - 56);
  newPlatforms.push(plat(`${src.id}_ext_s1`, cursorX, step1Y, stepWidth, 26, baseFloorType));
  newCollectibles.push(col(`${src.id}_ext_c1`, cursorX + stepWidth * 0.5, step1Y - 40, CollectibleKind.FLAT_COIN));
  cursorX += stepWidth + gapMid;

  // 3) Moving platform crossing (fair speed, always reachable)
  const movW = tier >= 11 ? 108 : 124;
  const movY = Math.max(310, step1Y - 42);
  newPlatforms.push(
    plat(`${src.id}_ext_mov1`, cursorX, movY, movW, 24, PlatformType.MOVING, 46, tier >= 7 ? 24 : 0, 1.35 + tier * 0.04)
  );
  newCollectibles.push(col(`${src.id}_ext_c2`, cursorX + movW * 0.5, movY - 46, CollectibleKind.FLAT_COIN));
  // Airborne glober drone over the moving gap
  newEnemies.push(
    enemy(`${src.id}_ext_e_drone`, EnemyKind.DRONE_GLOBER, cursorX + 36, movY - 96, 38, 38, 72 + tier * 4, {
      patrolMinX: cursorX - 30,
      patrolMaxX: cursorX + movW + 80,
      originY: movY - 96,
      hp: tier >= 10 ? 2 : 1,
      maxHp: tier >= 10 ? 2 : 1,
    })
  );
  cursorX += movW + gapMid;

  // 4) Mid rest island with hazard + enemy + optional bounce pad to high coin ridge
  const midW = 240;
  const midY = Math.min(GROUND_Y, movY + 56);
  newPlatforms.push(plat(`${src.id}_ext_mid`, cursorX, midY, midW, 38, baseFloorType));
  if (tier >= 3) {
    newHazards.push(hazard(`${src.id}_ext_h1`, cursorX + 94, midY - 26, 34, 26, hazKind));
  }
  const eKind1 = pickGroundEnemy(src.worldTheme, tier, 1);
  newEnemies.push(
    enemy(`${src.id}_ext_e1`, eKind1, cursorX + 168, midY - 42, 38, 42, 68 + tier * 4, {
      patrolMinX: cursorX + 132,
      patrolMaxX: cursorX + midW - 42,
      hp: tier >= 8 ? 2 : 1,
      maxHp: tier >= 8 ? 2 : 1,
    })
  );
  // Bounce pad launching onto a bonus elevated ridge
  const bounceX = cursorX + 22;
  newPlatforms.push(plat(`${src.id}_ext_bp1`, bounceX, midY - 14, 58, 14, PlatformType.BOUNCE_PAD));
  const bonusY = Math.max(195, midY - 150);
  newPlatforms.push(plat(`${src.id}_ext_high`, cursorX + 100, bonusY, 150, 22, PlatformType.CLOUD_FADING));
  newCollectibles.push(
    col(`${src.id}_ext_c3`, cursorX + 135, bonusY - 42, CollectibleKind.FLAT_COIN),
    col(
      `${src.id}_ext_pwr`,
      cursorX + 195,
      bonusY - 44,
      tier % 3 === 0 ? CollectibleKind.SHIELD_UMBRELLA : tier % 2 === 0 ? CollectibleKind.FLAT_TEA : CollectibleKind.TURBO_SWATTER
    )
  );
  cursorX += midW + gapEasy;

  // 5) Fading cloud bridge step
  const cloudW = tier >= 12 ? 98 : 114;
  const cloudY = Math.max(300, midY - 48);
  newPlatforms.push(plat(`${src.id}_ext_cl1`, cursorX, cloudY, cloudW, 22, PlatformType.CLOUD_FADING));
  newCollectibles.push(col(`${src.id}_ext_c4`, cursorX + cloudW * 0.5, cloudY - 40, CollectibleKind.FLAT_COIN));
  cursorX += cloudW + gapMid;

  // 6) Escalating extra hop section for mid/late campaign worlds
  if (tier >= 5) {
    const mov2W = tier >= 12 ? 104 : 118;
    const mov2Y = Math.max(295, cloudY - 28);
    newPlatforms.push(
      plat(`${src.id}_ext_mov2`, cursorX, mov2Y, mov2W, 24, PlatformType.MOVING, 42, tier >= 10 ? 30 : 14, 1.5 + tier * 0.04)
    );
    newCollectibles.push(col(`${src.id}_ext_c5`, cursorX + mov2W * 0.5, mov2Y - 42, CollectibleKind.FLAT_COIN));
    cursorX += mov2W + gapMid;
  }

  // 7) Pre-arena bastion with final regular guard(s) + hazard
  const bastW = tier >= 9 ? 250 : 210;
  const bastY = Math.max(365, Math.min(GROUND_Y, arenaSafeStartY + 12));
  newPlatforms.push(plat(`${src.id}_ext_bast`, cursorX, bastY, bastW, 42, baseFloorType));
  if (tier >= 6) {
    newHazards.push(hazard(`${src.id}_ext_h2`, cursorX + 58, bastY - 26, 36, 26, hazKind));
  }
  const eKind2 = pickGroundEnemy(src.worldTheme, tier, 2);
  newEnemies.push(
    enemy(`${src.id}_ext_e2`, eKind2, cursorX + 135, bastY - 42, 38, 42, -(70 + tier * 4), {
      patrolMinX: cursorX + (tier >= 6 ? 102 : 24),
      patrolMaxX: cursorX + bastW - 44,
      hp: tier >= 9 ? 2 : 1,
      maxHp: tier >= 9 ? 2 : 1,
    })
  );
  if (tier >= 11) {
    newEnemies.push(
      enemy(`${src.id}_ext_e3`, EnemyKind.TURRET_GLOBER, cursorX + bastW - 60, bastY - 46, 40, 46, 0, {
        patrolMinX: cursorX + bastW - 60,
        patrolMaxX: cursorX + bastW - 60,
        hp: 2,
        maxHp: 2,
      })
    );
  }
  newCollectibles.push(col(`${src.id}_ext_c6`, cursorX + bastW * 0.5, bastY - 76, CollectibleKind.FLAT_COIN));
  cursorX += bastW + gapEasy;

  // Compute exact shift so the existing portal/boss arena begins smoothly right after cursorX
  const addedWidth = Math.max(0, Math.round(cursorX - splitX));
  if (addedWidth <= 0) return src;

  const shiftedPlatforms = src.platforms.map((p) => {
    const isShifted = p.x >= splitX - 10;
    return isShifted
      ? { ...p, x: p.x + addedWidth, originX: p.originX + addedWidth }
      : { ...p };
  });

  // Safety bridge if any gap between the last pre-split platform and ext_entry is wide
  const prePlatforms = shiftedPlatforms.filter((p) => p.x < splitX - 10 && p.type !== PlatformType.WALL_OBSTACLE);
  const rightmostPre = prePlatforms.sort((a, b) => b.x + b.width - (a.x + a.width))[0];
  if (rightmostPre && splitX - (rightmostPre.x + rightmostPre.width) > 132) {
    const bridgeX = rightmostPre.x + rightmostPre.width + 64;
    const bridgeW = Math.max(96, splitX - bridgeX - 62);
    const bridgeY = Math.round((rightmostPre.y + lastY) * 0.5);
    newPlatforms.unshift(plat(`${src.id}_ext_bridge`, bridgeX, bridgeY, bridgeW, 26, PlatformType.SOLID));
  }

  const shiftXIfOriginal = (id: string, x: number) =>
    !id.includes('_ext_') && x >= splitX - 10 ? x + addedWidth : x;

  return {
    ...src,
    worldWidth: src.worldWidth + addedWidth,
    portalX: src.portalX + addedWidth,
    platforms: [...shiftedPlatforms, ...newPlatforms],
    hazards: newHazards.map((h) => ({ ...h, x: shiftXIfOriginal(h.id, h.x) })),
    signposts: newSignposts.map((s) => ({ ...s, x: shiftXIfOriginal(s.id, s.x) })),
    collectibles: newCollectibles.map((c) => ({ ...c, x: shiftXIfOriginal(c.id, c.x) })),
    enemies: newEnemies.map((e) => {
      const isShifted = !e.id.includes('_ext_') && e.x >= splitX - 10;
      if (!isShifted) return { ...e };
      return {
        ...e,
        x: e.x + addedWidth,
        patrolMinX: e.patrolMinX + addedWidth,
        patrolMaxX: e.patrolMaxX + addedWidth,
      };
    }),
  };
}
