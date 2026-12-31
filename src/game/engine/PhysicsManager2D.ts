import {
  EnemyEntity,
  Hazard,
  Platform,
  PlayerState,
  Projectile,
} from '../../types/game';
import { overlapsRect } from './FloorCollisionDetector';

const BODY_HURTBOX_INSET_X = 4;
const BODY_HURTBOX_INSET_TOP = 4;
const BODY_HURTBOX_INSET_BOTTOM = 2;
const ENEMY_HURTBOX_INSET = 4;
const PORTAL_WIDTH = 44;
const PORTAL_HEIGHT = 66;

export interface EnemyCollisionResult {
  enemy: EnemyEntity;
  pushLeft: boolean;
}

export interface HazardCollisionResult {
  hazard: Hazard;
  pushLeft: boolean;
}

export function resolveEnemyPlatformBoundaries(
  enemy: EnemyEntity,
  platforms: Platform[],
  worldWidth: number
): void {
  const minBound = Math.max(0, enemy.patrolMinX);
  const rawMaxBound = enemy.patrolMaxX > minBound ? enemy.patrolMaxX : worldWidth;
  const maxBound = Math.min(worldWidth, rawMaxBound);
  const maxLeftX = Math.max(minBound, maxBound - enemy.width);

  if (enemy.x <= minBound) {
    enemy.x = minBound;
    if (enemy.vx < 0) enemy.vx = Math.abs(enemy.vx);
  } else if (enemy.x >= maxLeftX) {
    enemy.x = maxLeftX;
    if (enemy.vx > 0) enemy.vx = -Math.abs(enemy.vx);
  }

  // Keep reference to support check parity if needed
  void platforms;
}

export function detectDominikEnemyCollision(
  player: PlayerState,
  enemies: EnemyEntity[]
): EnemyCollisionResult | null {
  if (player.invulnerableTimer > 0 || player.slapTimer > 0) return null;

  const px = player.x + BODY_HURTBOX_INSET_X;
  const py = player.y + BODY_HURTBOX_INSET_TOP;
  const pw = Math.max(1, player.width - BODY_HURTBOX_INSET_X * 2);
  const ph = Math.max(1, player.height - BODY_HURTBOX_INSET_TOP - BODY_HURTBOX_INSET_BOTTOM);

  for (const enemy of enemies) {
    if (enemy.convertedToFlatEarther || enemy.stunnedTimer > 0) continue;
    const ex = enemy.x + ENEMY_HURTBOX_INSET;
    const ey = enemy.y + ENEMY_HURTBOX_INSET;
    const ew = Math.max(1, enemy.width - ENEMY_HURTBOX_INSET * 2);
    const eh = Math.max(1, enemy.height - ENEMY_HURTBOX_INSET * 2);

    if (overlapsRect(px, py, pw, ph, ex, ey, ew, eh)) {
      return {
        enemy,
        pushLeft: player.x < enemy.x,
      };
    }
  }
  return null;
}

export function detectHazardCollision(
  player: PlayerState,
  hazards: Hazard[],
  curvedAttackActive = false
): HazardCollisionResult | null {
  if (curvedAttackActive) return null;
  const px = player.x + BODY_HURTBOX_INSET_X;
  const py = player.y + BODY_HURTBOX_INSET_TOP;
  const pw = Math.max(1, player.width - BODY_HURTBOX_INSET_X * 2);
  const ph = Math.max(1, player.height - BODY_HURTBOX_INSET_TOP - BODY_HURTBOX_INSET_BOTTOM);

  for (const hazard of hazards) {
    if (overlapsRect(px, py, pw, ph, hazard.x, hazard.y, hazard.width, hazard.height)) {
      return {
        hazard,
        pushLeft: player.x < hazard.x,
      };
    }
  }
  return null;
}

export function isPortalReached(
  player: PlayerState,
  portalX: number,
  portalY: number
): boolean {
  return overlapsRect(
    player.x,
    player.y,
    player.width,
    player.height,
    portalX,
    portalY,
    PORTAL_WIDTH,
    PORTAL_HEIGHT
  );
}

export type ProjectileUnused = Projectile;
