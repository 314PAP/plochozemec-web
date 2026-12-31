import {
  EnemyEntity,
  EnemyKind,
  LevelDefinition,
  PlayerState,
  Projectile,
  ProjectileKind,
} from '../../types/game';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function updatePatrolGlober(
  enemy: EnemyEntity,
  dt: number,
  speedMultiplier: number
): void {
  if (enemy.convertedToFlatEarther) return;
  enemy.stateTimer += dt;
  enemy.x += enemy.vx * speedMultiplier * dt;
  if (enemy.vx !== 0) {
    const hopHeight = enemy.kind === EnemyKind.SKATER_GLOBER ? 4 : 6;
    enemy.y = enemy.originY - Math.abs(Math.sin(enemy.stateTimer * 6.5)) * hopHeight;
  }
  if (enemy.x <= enemy.patrolMinX) {
    enemy.x = enemy.patrolMinX;
    enemy.vx = Math.abs(enemy.vx);
    enemy.facingRight = true;
  } else if (enemy.x + enemy.width >= enemy.patrolMaxX) {
    enemy.x = enemy.patrolMaxX - enemy.width;
    enemy.vx = -Math.abs(enemy.vx);
    enemy.facingRight = false;
  }
}

function updateDroneGlober(enemy: EnemyEntity, player: PlayerState, dt: number): void {
  if (enemy.convertedToFlatEarther) return;
  enemy.stateTimer += dt;
  const chaseBoost = enemy.vx !== 0 && Math.abs(player.x - enemy.x) < 180 ? 1.25 : 1.0;
  enemy.x += enemy.vx * chaseBoost * dt;
  enemy.y = enemy.originY + Math.sin(enemy.stateTimer * 3.4) * 28;
  if (enemy.x <= enemy.patrolMinX) {
    enemy.x = enemy.patrolMinX;
    enemy.vx = Math.abs(enemy.vx);
    enemy.facingRight = true;
  } else if (enemy.x + enemy.width >= enemy.patrolMaxX) {
    enemy.x = enemy.patrolMaxX - enemy.width;
    enemy.vx = -Math.abs(enemy.vx);
    enemy.facingRight = false;
  }
}

function updateSpecialGlober(
  enemy: EnemyEntity,
  player: PlayerState,
  dt: number,
  chaseSpeed: number
): void {
  if (enemy.convertedToFlatEarther) return;
  enemy.stateTimer += dt;
  const dx = player.x - enemy.x;
  const targetVx =
    enemy.vx !== 0 && Math.abs(dx) < 230
      ? (Math.sign(dx) || 1) * chaseSpeed
      : enemy.vx;
  enemy.x += targetVx * dt;
  if (enemy.vx !== 0) {
    enemy.y = enemy.originY - Math.abs(Math.sin(enemy.stateTimer * 7.2)) * 7;
  }
  if (enemy.x <= enemy.patrolMinX) {
    enemy.x = enemy.patrolMinX;
    enemy.vx = Math.abs(enemy.vx);
    enemy.facingRight = true;
  } else if (enemy.x + enemy.width >= enemy.patrolMaxX) {
    enemy.x = enemy.patrolMaxX - enemy.width;
    enemy.vx = -Math.abs(enemy.vx);
    enemy.facingRight = false;
  } else if (targetVx !== 0) {
    enemy.facingRight = targetVx >= 0;
  }
}

function updateJumperGlober(enemy: EnemyEntity, player: PlayerState, dt: number): void {
  if (enemy.convertedToFlatEarther) return;
  enemy.stateTimer += dt;
  if (enemy.vx !== 0) {
    const dir =
      Math.abs(player.x - enemy.x) < 200
        ? player.x >= enemy.x
          ? 1
          : -1
        : Math.sign(enemy.vx);
    const speed = Math.max(85, Math.abs(enemy.vx));
    enemy.x += dir * speed * dt;
    enemy.vy += 860 * dt;
    enemy.y += enemy.vy * dt;
    if (enemy.y >= enemy.originY) {
      enemy.y = enemy.originY;
      enemy.vy = -335;
    }
    enemy.facingRight = dir >= 0;
  }
  if (enemy.x <= enemy.patrolMinX) {
    enemy.x = enemy.patrolMinX;
    enemy.vx = Math.abs(enemy.vx);
    enemy.facingRight = true;
  } else if (enemy.x + enemy.width >= enemy.patrolMaxX) {
    enemy.x = enemy.patrolMaxX - enemy.width;
    enemy.vx = -Math.abs(enemy.vx);
    enemy.facingRight = false;
  }
}

function updateTurretGlober(
  enemy: EnemyEntity,
  player: PlayerState,
  dt: number,
  spawnedProjectiles: Projectile[]
): void {
  if (enemy.convertedToFlatEarther) return;
  enemy.stateTimer += dt;
  enemy.attackCooldown -= dt;
  enemy.x += enemy.vx * 0.75 * dt;
  if (enemy.x <= enemy.patrolMinX) {
    enemy.x = enemy.patrolMinX;
    enemy.vx = Math.abs(enemy.vx);
  } else if (enemy.x + enemy.width >= enemy.patrolMaxX) {
    enemy.x = enemy.patrolMaxX - enemy.width;
    enemy.vx = -Math.abs(enemy.vx);
  }
  enemy.facingRight = player.x >= enemy.x;

  const distX = Math.abs(player.x - enemy.x);
  if (enemy.attackCooldown <= 0 && distX <= 420) {
    const dir = player.x < enemy.x ? -1 : 1;
    spawnedProjectiles.push({
      id: `turret_${enemy.id}_${enemy.stateTimer}_${spawnedProjectiles.length}`,
      x: enemy.x + enemy.width * 0.5,
      y: enemy.y + enemy.height * 0.42,
      vx: dir * 195,
      vy: -12,
      radius: 9,
      kind: ProjectileKind.FAKE_MARBLE,
      reflectedByPlayer: false,
      lifeSeconds: 3.2,
    });
    enemy.attackCooldown = 2.35;
  }
}

import { updateScoreGloberBoss, updateCaptainNasaBoss, updateStudioDirectorBoss, updateIceGuardianBoss, updateGreatGlobeBoss } from "./BossStrategies";
import { updateCartographerBoss, updateFirmamentEmperorBoss } from "./BossStrategiesLate";

export function updateEnemyBehavior(
  enemy: EnemyEntity,
  player: PlayerState,
  level: LevelDefinition,
  dt: number,
  spawnedProjectiles: Projectile[]
): void {
  switch (enemy.kind) {
    case EnemyKind.PATROL_GLOBER:
      updatePatrolGlober(enemy, dt, 1.0);
      break;
    case EnemyKind.SKATER_GLOBER:
      updatePatrolGlober(enemy, dt, 1.45);
      break;
    case EnemyKind.DRONE_GLOBER:
      updateDroneGlober(enemy, player, dt);
      break;
    case EnemyKind.SHOCK_GLOBER:
      updateSpecialGlober(enemy, player, dt, 110);
      break;
    case EnemyKind.CURVED_GLOBER:
      updateSpecialGlober(enemy, player, dt, 120);
      break;
    case EnemyKind.JUMPER_GLOBER:
      updateJumperGlober(enemy, player, dt);
      break;
    case EnemyKind.TURRET_GLOBER:
      updateTurretGlober(enemy, player, dt, spawnedProjectiles);
      break;
    case EnemyKind.BOSS_SCORE_GLOBER:
      updateScoreGloberBoss(enemy, player, level, dt);
      break;
    case EnemyKind.BOSS_CAPTAIN_NASA:
      updateCaptainNasaBoss(enemy, player, dt, spawnedProjectiles);
      break;
    case EnemyKind.BOSS_STUDIO_DIRECTOR:
      updateStudioDirectorBoss(enemy, player, dt, spawnedProjectiles);
      break;
    case EnemyKind.BOSS_ICE_GUARDIAN:
      updateIceGuardianBoss(enemy, player, dt, spawnedProjectiles);
      break;
    case EnemyKind.BOSS_GREAT_GLOBE:
      updateGreatGlobeBoss(enemy, player, dt, spawnedProjectiles);
      break;
    case EnemyKind.BOSS_CARTOGRAPHER:
      updateCartographerBoss(enemy, player, dt, spawnedProjectiles);
      break;
    case EnemyKind.BOSS_FIRMAMENT_EMPEROR:
      updateFirmamentEmperorBoss(enemy, player, dt, spawnedProjectiles);
      break;
  }
}
