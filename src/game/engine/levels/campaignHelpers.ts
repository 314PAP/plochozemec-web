import {
  Collectible,
  CollectibleKind,
  EnemyEntity,
  EnemyKind,
  Hazard,
  HazardKind,
  LevelDefinition,
  PhysicsKind,
  Platform,
  PlatformType,
  Signpost,
  WorldTheme,
} from '../../../types/game';

export function plat(
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
  type: PlatformType = PlatformType.SOLID,
  moveRangeX = 0,
  moveRangeY = 0,
  moveSpeed = 1.6
): Platform {
  return {
    id,
    x,
    y,
    width,
    height,
    type,
    moveRangeX,
    moveRangeY,
    moveSpeed,
    originX: x,
    originY: y,
    fadeTimer: 0,
    isFadedOut: false,
    deltaX: 0,
    deltaY: 0,
  };
}

export function hazard(
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
  kind: HazardKind
): Hazard {
  return { id, x, y, width, height, kind };
}

export function sign(
  id: string,
  x: number,
  y: number,
  title: string,
  message: string
): Signpost {
  return { id, x, y, title, message, triggered: false };
}

export function col(id: string, x: number, y: number, kind: CollectibleKind): Collectible {
  return { id, x, y, kind, collected: false };
}

export function enemy(
  id: string,
  kind: EnemyKind,
  x: number,
  y: number,
  width: number,
  height: number,
  vx: number,
  opts: {
    patrolMinX?: number;
    patrolMaxX?: number;
    originY?: number;
    hp?: number;
    maxHp?: number;
    shieldActive?: boolean;
    shieldCharges?: number;
  } = {}
): EnemyEntity {
  const hp = opts.hp ?? 1;
  return {
    id,
    kind,
    x,
    y,
    width,
    height,
    vx,
    vy: 0,
    patrolMinX: opts.patrolMinX ?? Math.max(0, x - 120),
    patrolMaxX: opts.patrolMaxX ?? x + 120,
    originY: opts.originY ?? y,
    hp,
    maxHp: opts.maxHp ?? hp,
    facingRight: vx >= 0,
    convertedToFlatEarther: false,
    stateTimer: 0,
    attackCooldown: 0,
    hurtFlashTimer: 0,
    shieldActive: opts.shieldActive ?? false,
    shieldCharges: opts.shieldCharges ?? 0,
    vulnerableTimer: 0,
    isTelegraphingCharge: false,
    isCharging: false,
    stunnedTimer: 0,
    bossPhase: 1,
    patternCounter: 0,
    tauntTimer: 0,
  };
}
