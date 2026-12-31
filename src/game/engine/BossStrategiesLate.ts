import {
  EnemyEntity,
  EnemyKind,
  LevelDefinition,
  PlayerState,
  Projectile,
  ProjectileKind,
} from '../../types/game';

function clamp(v: number, min: number, max: number): number { return Math.max(min, Math.min(max, v)); }

export function updateCartographerBoss(
  enemy: EnemyEntity,
  player: PlayerState,
  dt: number,
  spawnedProjectiles: Projectile[]
): void {
  if (enemy.convertedToFlatEarther) return;
  if (enemy.stunnedTimer > 0) {
    enemy.isTelegraphingCharge = false;
    enemy.isCharging = false;
    enemy.shieldActive = false;
    return;
  }

  enemy.stateTimer += dt;
  enemy.attackCooldown -= dt;
  enemy.bossPhase = enemy.hp <= 5 ? 2 : 1;

  if (enemy.isCharging) {
    enemy.shieldActive = false;
    const chargeSpeed = enemy.bossPhase === 2 ? 390 : 330;
    const dir = enemy.facingRight ? 1 : -1;
    enemy.x += dir * chargeSpeed * dt;
    enemy.y += (318 - enemy.y) * Math.min(1, dt * 10);
    if (
      enemy.x <= enemy.patrolMinX ||
      enemy.x + enemy.width >= enemy.patrolMaxX ||
      enemy.attackCooldown <= 0
    ) {
      enemy.x = clamp(enemy.x, enemy.patrolMinX, enemy.patrolMaxX - enemy.width);
      enemy.isCharging = false;
      enemy.attackCooldown = enemy.bossPhase === 2 ? 1.25 : 1.65;
      enemy.vx = (enemy.x < (enemy.patrolMinX + enemy.patrolMaxX) * 0.5 ? 1 : -1) * 155;
    }
    return;
  }

  if (enemy.isTelegraphingCharge) {
    enemy.shieldActive = false;
    enemy.facingRight = player.x >= enemy.x;
    enemy.y += (316 - enemy.y) * Math.min(1, dt * 6);
    if (enemy.attackCooldown <= 0) {
      enemy.isTelegraphingCharge = false;
      enemy.isCharging = true;
      enemy.attackCooldown = 1.15;
    }
    return;
  }

  if (enemy.vulnerableTimer <= 0) {
    enemy.shieldActive = true;
    enemy.shieldCharges = 1;
  } else {
    enemy.shieldActive = false;
    enemy.shieldCharges = 0;
  }

  const rage = enemy.bossPhase === 2 ? 1.35 : 1.0;
  enemy.x += enemy.vx * rage * dt;
  enemy.y = enemy.originY + Math.sin(enemy.stateTimer * 2.8) * 44;
  if (enemy.x <= enemy.patrolMinX) {
    enemy.x = enemy.patrolMinX;
    enemy.vx = Math.abs(enemy.vx);
  } else if (enemy.x + enemy.width >= enemy.patrolMaxX) {
    enemy.x = enemy.patrolMaxX - enemy.width;
    enemy.vx = -Math.abs(enemy.vx);
  }
  enemy.facingRight = player.x >= enemy.x;

  if (enemy.attackCooldown <= 0) {
    enemy.patternCounter += 1;
    if (enemy.patternCounter % 3 === 0) {
      enemy.isTelegraphingCharge = true;
      enemy.attackCooldown = 0.85;
    } else {
      const dx = player.x - enemy.x;
      const dy = player.y - enemy.y;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const speed = enemy.bossPhase === 2 ? 255 : 220;
      spawnedProjectiles.push({
        id: `merc_aim_${enemy.stateTimer}_${spawnedProjectiles.length}`,
        x: enemy.x + enemy.width * 0.5,
        y: enemy.y + enemy.height * 0.5,
        vx: (dx / dist) * speed,
        vy: (dy / dist) * speed,
        radius: 12,
        kind: ProjectileKind.MERIDIAN_ORB,
        reflectedByPlayer: false,
        lifeSeconds: 5.0,
      });
      spawnedProjectiles.push({
        id: `merc_grid_${enemy.stateTimer}_${spawnedProjectiles.length}`,
        x: enemy.x + enemy.width * 0.5,
        y: enemy.y + enemy.height * 0.5,
        vx: player.x < enemy.x ? -185 : 185,
        vy: enemy.hp % 2 === 0 ? -55 : 35,
        radius: 11,
        kind: ProjectileKind.FAKE_MARBLE,
        reflectedByPlayer: false,
        lifeSeconds: 5.0,
      });
      enemy.attackCooldown = enemy.bossPhase === 2 ? 1.35 : 1.75;
    }
  }
}

export function updateFirmamentEmperorBoss(
  enemy: EnemyEntity,
  player: PlayerState,
  dt: number,
  spawnedProjectiles: Projectile[]
): void {
  if (enemy.convertedToFlatEarther || enemy.stunnedTimer > 0) return;
  enemy.stateTimer += dt;
  enemy.attackCooldown -= dt;

  const newPhase = enemy.hp <= 3 ? 3 : enemy.hp <= 6 ? 2 : 1;
  enemy.bossPhase = newPhase;

  if (enemy.vulnerableTimer <= 0) {
    enemy.shieldActive = true;
    const requiredCharges = newPhase === 3 ? 2 : 1;
    if (enemy.shieldCharges <= 0) {
      enemy.shieldCharges = requiredCharges;
    } else if (newPhase === 3 && enemy.shieldCharges < 2 && enemy.patternCounter === 0) {
      enemy.shieldCharges = 2;
    }
  } else {
    enemy.shieldActive = false;
    enemy.shieldCharges = 0;
  }

  const speedBoost = newPhase === 3 ? 1.42 : newPhase === 2 ? 1.24 : 1.08;
  enemy.x += enemy.vx * speedBoost * dt;
  enemy.y = enemy.originY + Math.cos(enemy.stateTimer * (newPhase === 3 ? 2.5 : 2.1)) * 52;
  if (enemy.x <= enemy.patrolMinX) {
    enemy.x = enemy.patrolMinX;
    enemy.vx = Math.abs(enemy.vx);
  } else if (enemy.x + enemy.width >= enemy.patrolMaxX) {
    enemy.x = enemy.patrolMaxX - enemy.width;
    enemy.vx = -Math.abs(enemy.vx);
  }
  enemy.facingRight = player.x >= enemy.x;

  if (enemy.attackCooldown <= 0) {
    enemy.patternCounter += 1;
    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const baseSpeed = newPhase === 3 ? 275 : newPhase === 2 ? 250 : 225;

    spawnedProjectiles.push({
      id: `emp_c_${enemy.stateTimer}_${spawnedProjectiles.length}`,
      x: enemy.x + enemy.width * 0.5,
      y: enemy.y + enemy.height * 0.5,
      vx: (dx / dist) * baseSpeed,
      vy: (dy / dist) * baseSpeed,
      radius: 13,
      kind: ProjectileKind.MERIDIAN_ORB,
      reflectedByPlayer: false,
      lifeSeconds: 5.0,
    });
    spawnedProjectiles.push({
      id: `emp_u_${enemy.stateTimer}_${spawnedProjectiles.length}`,
      x: enemy.x + enemy.width * 0.5,
      y: enemy.y + enemy.height * 0.4,
      vx: (dx / dist) * (baseSpeed * 0.9),
      vy: (dy / dist) * (baseSpeed * 0.9) - 90,
      radius: 11,
      kind: ProjectileKind.MINI_SATELLITE,
      reflectedByPlayer: false,
      lifeSeconds: 5.0,
    });
    if (newPhase >= 2) {
      const dir = player.x < enemy.x ? -1 : 1;
      spawnedProjectiles.push({
        id: `emp_w_${enemy.stateTimer}_${spawnedProjectiles.length}`,
        x: enemy.x + enemy.width * 0.5,
        y: 374,
        vx: dir * (newPhase === 3 ? 260 : 230),
        vy: 0,
        radius: 12,
        kind: ProjectileKind.ICE_WAVE,
        reflectedByPlayer: false,
        lifeSeconds: 5.0,
      });
    }
    enemy.attackCooldown = newPhase === 3 ? 1.3 : newPhase === 2 ? 1.55 : 1.85;
  }
}
