import { EnemyEntity, PlayerState, Projectile } from '../../types/game';
import { overlapsRect } from './FloorCollisionDetector';

export const SWING_DURATION_SECONDS = 0.24;
export const SWING_COOLDOWN_SECONDS = 0.22;
export const TURBO_SWING_COOLDOWN_SECONDS = 0.12;
export const BASE_REACH = 64;
export const CURVED_EXTRA_REACH = 26;
export const TURBO_EXTRA_REACH = 20;
const VERTICAL_PADDING = 12;
const HORIZONTAL_BODY_OVERLAP = 8;

export interface SwatterHitbox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function computeSwatterHitbox(
  player: PlayerState,
  curvedAttackActive = false,
  turboSwatterActive = false
): SwatterHitbox {
  const reach =
    BASE_REACH +
    (curvedAttackActive ? CURVED_EXTRA_REACH : 0) +
    (turboSwatterActive ? TURBO_EXTRA_REACH : 0);
  const hitX = player.facingRight
    ? player.x + player.width - HORIZONTAL_BODY_OVERLAP
    : player.x - reach + HORIZONTAL_BODY_OVERLAP;

  return {
    x: hitX,
    y: player.y - VERTICAL_PADDING,
    width: reach,
    height: player.height + VERTICAL_PADDING * 2,
  };
}

export function detectEnemiesInHitbox(
  hitbox: SwatterHitbox,
  enemies: EnemyEntity[]
): EnemyEntity[] {
  return enemies.filter(
    (enemy) =>
      !enemy.convertedToFlatEarther &&
      enemy.hurtFlashTimer <= 0.18 &&
      overlapsRect(
        hitbox.x,
        hitbox.y,
        hitbox.width,
        hitbox.height,
        enemy.x,
        enemy.y,
        enemy.width,
        enemy.height
      )
  );
}

export function detectProjectilesInHitbox(
  hitbox: SwatterHitbox,
  projectiles: Projectile[]
): Projectile[] {
  return projectiles.filter(
    (proj) =>
      !proj.reflectedByPlayer &&
      overlapsRect(
        hitbox.x,
        hitbox.y,
        hitbox.width,
        hitbox.height,
        proj.x - proj.radius,
        proj.y - proj.radius,
        proj.radius * 2,
        proj.radius * 2
      )
  );
}
