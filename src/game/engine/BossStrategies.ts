import {
  EnemyEntity,
  EnemyKind,
  LevelDefinition,
  PlayerState,
  Projectile,
  ProjectileKind,
} from '../../types/game';


function clamp(v: number, min: number, max: number): number { return Math.max(min, Math.min(max, v)); }

export function updateScoreGloberBoss(
  enemy: EnemyEntity,
  player: PlayerState,
  level: LevelDefinition,
  dt: number
): void {
  if (enemy.convertedToFlatEarther || enemy.stunnedTimer > 0) return;
  enemy.stateTimer += dt;
  const rageBoost = enemy.hp <= 2 ? 1.28 : 1.0;
  enemy.bossPhase = enemy.hp <= 2 ? 2 : 1;

  const minY = 90;
  const maxY = Math.max(minY + 40, level.worldHeight - enemy.height - 84);
  const groundBounceY = Math.min(maxY, enemy.originY + 46);

  const stage = enemy.patternCounter % 3;
  if (stage === 0) {
    const dir = player.x >= enemy.x ? 1 : -1;
    enemy.vx = dir * 135 * rageBoost;
    enemy.x += enemy.vx * dt;
    const swoopTargetY = enemy.originY + Math.sin(enemy.stateTimer * 3.4) * 44;
    enemy.y = clamp(swoopTargetY, minY, maxY);
    if (enemy.stateTimer >= 2.1) {
      enemy.patternCounter = 1;
      enemy.stateTimer = 0;
      enemy.vy = -340;
      enemy.vx = dir * 195 * rageBoost;
    }
  } else if (stage === 1) {
    enemy.vy += 880 * dt;
    enemy.x += enemy.vx * dt;
    enemy.y += enemy.vy * dt;
    if (enemy.y >= groundBounceY) {
      enemy.y = groundBounceY;
      enemy.vy = -350;
      const dir = player.x >= enemy.x ? 1 : -1;
      enemy.vx = dir * 195 * rageBoost;
    }
    if (enemy.stateTimer >= 1.85) {
      enemy.patternCounter = 2;
      enemy.stateTimer = 0;
      enemy.vy = -120;
    }
  } else {
    const hoverY = clamp(enemy.originY - 34, minY, maxY);
    enemy.x += enemy.vx * 0.7 * dt;
    enemy.y += (hoverY - enemy.y) * Math.min(1, dt * 4.5);
    if (enemy.stateTimer >= 1.15) {
      enemy.patternCounter = 0;
      enemy.stateTimer = 0;
    }
  }

  if (enemy.x <= enemy.patrolMinX) {
    enemy.x = enemy.patrolMinX;
    enemy.vx = Math.abs(enemy.vx);
  } else if (enemy.x + enemy.width >= enemy.patrolMaxX) {
    enemy.x = enemy.patrolMaxX - enemy.width;
    enemy.vx = -Math.abs(enemy.vx);
  }
  enemy.facingRight = player.x >= enemy.x;
}

export function updateCaptainNasaBoss(
  enemy: EnemyEntity,
  player: PlayerState,
  dt: number,
  spawnedProjectiles: Projectile[]
): void {
  if (enemy.convertedToFlatEarther) return;
  enemy.stateTimer += dt;
  enemy.attackCooldown -= dt;

  enemy.x += enemy.vx * dt;
  enemy.y = enemy.originY + Math.sin(enemy.stateTimer * 2.1) * 42;
  if (enemy.x <= enemy.patrolMinX) {
    enemy.x = enemy.patrolMinX;
    enemy.vx = Math.abs(enemy.vx);
  } else if (enemy.x + enemy.width >= enemy.patrolMaxX) {
    enemy.x = enemy.patrolMaxX - enemy.width;
    enemy.vx = -Math.abs(enemy.vx);
  }
  enemy.facingRight = player.x >= enemy.x;

  if (enemy.attackCooldown <= 0) {
    const dir = player.x < enemy.x ? -1 : 1;
    const baseSpeed = enemy.hp <= 2 ? 250 : 200;
    const kind = enemy.hp % 2 === 0 ? ProjectileKind.MINI_SATELLITE : ProjectileKind.FAKE_MARBLE;
    spawnedProjectiles.push({
      id: `nasa_${enemy.stateTimer}_${spawnedProjectiles.length}`,
      x: enemy.x + enemy.width * 0.5,
      y: enemy.y + enemy.height * 0.5,
      vx: dir * baseSpeed,
      vy: kind === ProjectileKind.MINI_SATELLITE ? -40 : 25,
      radius: 12,
      kind,
      reflectedByPlayer: false,
      lifeSeconds: 5.0,
    });
    enemy.attackCooldown = enemy.hp <= 2 ? 1.35 : 1.85;
  }
}

export function updateStudioDirectorBoss(
  enemy: EnemyEntity,
  player: PlayerState,
  dt: number,
  spawnedProjectiles: Projectile[]
): void {
  if (enemy.convertedToFlatEarther) return;
  enemy.stateTimer += dt;
  enemy.attackCooldown -= dt;

  enemy.x += enemy.vx * (enemy.hp <= 2 ? 1.3 : 1.0) * dt;
  enemy.y = enemy.originY + Math.sin(enemy.stateTimer * 2.5) * 34;
  if (enemy.x <= enemy.patrolMinX) {
    enemy.x = enemy.patrolMinX;
    enemy.vx = Math.abs(enemy.vx);
  } else if (enemy.x + enemy.width >= enemy.patrolMaxX) {
    enemy.x = enemy.patrolMaxX - enemy.width;
    enemy.vx = -Math.abs(enemy.vx);
  }
  enemy.facingRight = player.x >= enemy.x;

  if (enemy.attackCooldown <= 0) {
    const dir = player.x < enemy.x ? -1 : 1;
    spawnedProjectiles.push({
      id: `studio_${enemy.stateTimer}_${spawnedProjectiles.length}`,
      x: enemy.x + enemy.width * 0.5,
      y: enemy.y + enemy.height * 0.4,
      vx: dir * 235,
      vy: -55,
      radius: 12,
      kind: ProjectileKind.MINI_SATELLITE,
      reflectedByPlayer: false,
      lifeSeconds: 5.0,
    });
    spawnedProjectiles.push({
      id: `studio_low_${enemy.stateTimer}_${spawnedProjectiles.length}`,
      x: enemy.x + enemy.width * 0.5,
      y: enemy.y + enemy.height * 0.75,
      vx: dir * 205,
      vy: 10,
      radius: 11,
      kind: ProjectileKind.FAKE_MARBLE,
      reflectedByPlayer: false,
      lifeSeconds: 5.0,
    });
    enemy.attackCooldown = enemy.hp <= 2 ? 1.45 : 1.95;
  }
}

export function updateIceGuardianBoss(
  enemy: EnemyEntity,
  player: PlayerState,
  dt: number,
  spawnedProjectiles: Projectile[]
): void {
  if (enemy.convertedToFlatEarther) return;
  enemy.stateTimer += dt;
  enemy.attackCooldown -= dt;

  const dashBoost = enemy.hp <= 3 ? 1.35 : 1.0;
  enemy.x += enemy.vx * dashBoost * dt;
  if (enemy.x <= enemy.patrolMinX) {
    enemy.x = enemy.patrolMinX;
    enemy.vx = Math.abs(enemy.vx);
    enemy.facingRight = true;
  } else if (enemy.x + enemy.width >= enemy.patrolMaxX) {
    enemy.x = enemy.patrolMaxX - enemy.width;
    enemy.vx = -Math.abs(enemy.vx);
    enemy.facingRight = false;
  }

  if (enemy.attackCooldown <= 0) {
    const dir = player.x < enemy.x ? -1 : 1;
    spawnedProjectiles.push({
      id: `ice_${enemy.stateTimer}_${spawnedProjectiles.length}`,
      x: enemy.x + enemy.width * 0.5,
      y: enemy.y + enemy.height - 16,
      vx: dir * 245,
      vy: 0,
      radius: 13,
      kind: ProjectileKind.ICE_WAVE,
      reflectedByPlayer: false,
      lifeSeconds: 5.0,
    });
    enemy.attackCooldown = enemy.hp <= 3 ? 1.4 : 1.9;
  }
}

export function updateGreatGlobeBoss(
  enemy: EnemyEntity,
  player: PlayerState,
  dt: number,
  spawnedProjectiles: Projectile[]
): void {
  if (enemy.convertedToFlatEarther || enemy.stunnedTimer > 0) return;
  enemy.stateTimer += dt;
  enemy.attackCooldown -= dt;
  enemy.bossPhase = enemy.hp <= 4 ? 2 : 1;

  if (enemy.vulnerableTimer <= 0) {
    enemy.shieldActive = true;
    if (enemy.shieldCharges < 1) enemy.shieldCharges = 1;
  } else {
    enemy.shieldActive = false;
    enemy.shieldCharges = 0;
  }

  const speedMult = enemy.bossPhase === 2 ? 1.38 : 1.0;
  enemy.x += enemy.vx * speedMult * dt;
  enemy.y = enemy.originY + Math.cos(enemy.stateTimer * (enemy.bossPhase === 2 ? 2.3 : 1.75)) * 46;
  if (enemy.x <= enemy.patrolMinX) {
    enemy.x = enemy.patrolMinX;
    enemy.vx = Math.abs(enemy.vx);
  } else if (enemy.x + enemy.width >= enemy.patrolMaxX) {
    enemy.x = enemy.patrolMaxX - enemy.width;
    enemy.vx = -Math.abs(enemy.vx);
  }
  enemy.facingRight = player.x >= enemy.x;

  if (enemy.attackCooldown <= 0) {
    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const speed = enemy.bossPhase === 2 ? 265 : 218;
    spawnedProjectiles.push({
      id: `globe_${enemy.stateTimer}_${spawnedProjectiles.length}`,
      x: enemy.x + enemy.width * 0.5,
      y: enemy.y + enemy.height * 0.5,
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed,
      radius: 12,
      kind: ProjectileKind.MERIDIAN_ORB,
      reflectedByPlayer: false,
      lifeSeconds: 5.0,
    });
    if (enemy.bossPhase === 2) {
      spawnedProjectiles.push({
        id: `globe_spread_${enemy.stateTimer}_${spawnedProjectiles.length}`,
        x: enemy.x + enemy.width * 0.5,
        y: enemy.y + enemy.height * 0.5,
        vx: (dx / dist) * speed * 0.85,
        vy: (dy / dist) * speed - 85,
        radius: 10,
        kind: ProjectileKind.FAKE_MARBLE,
        reflectedByPlayer: false,
        lifeSeconds: 5.0,
      });
    }
    enemy.attackCooldown = enemy.bossPhase === 2 ? 1.45 : 1.95;
  }
}
