import {
  isEnemyBoss,
  LevelDefinition,
  PlatformType,
  Projectile,
  SpecialAbilityType,
} from '../../types/game';
import { GameLocale } from '../../i18n/locale';
import { DominikPhysicsStepResult } from './DominikMovementPhysics';
import { updateEnemyBehavior } from './EnemyStrategies';
import { FlatEarthSatire } from './FlatEarthSatire';
import { isStandingOnMovingPlatform, overlapsRect } from './FloorCollisionDetector';
import { damageOrConvertEnemy, GameSimulationContext } from './GameCombatSystems';
import { emitDustBurst } from './ParticleEmitter';
import { resolveEnemyPlatformBoundaries } from './PhysicsManager2D';

export function emitMovementEffects(
  ctx: GameSimulationContext,
  stepResult: DominikPhysicsStepResult
): void {
  const player = ctx.player;
  if (stepResult.jumped) {
    ctx.observer?.onPlayerJump?.();
    emitDustBurst(
      player.x + player.width * 0.5,
      player.y + player.height,
      0xffd9e6ff,
      6,
      ctx.particles
    );
  }
  if (stepResult.doubleJumped) {
    ctx.observer?.onPlayerDoubleJump?.();
    emitDustBurst(
      player.x + player.width * 0.5,
      player.y + player.height,
      0xff00e5ff,
      9,
      ctx.particles
    );
  }
  if (stepResult.bounced) {
    ctx.observer?.onBouncePad?.();
    emitDustBurst(
      player.x + player.width * 0.5,
      player.y + player.height,
      0xff39e75f,
      10,
      ctx.particles
    );
  } else if (stepResult.landed) {
    ctx.observer?.onPlayerLand?.();
    emitDustBurst(
      player.x + player.width * 0.5,
      player.y + player.height,
      0xffd9e6ff,
      5,
      ctx.particles
    );
  }
}

export function updatePlatforms(ctx: GameSimulationContext, dt: number): void {
  for (let i = 0; i < ctx.platforms.length; i++) {
    const platform = ctx.platforms[i];
    if (platform.type === PlatformType.MOVING) {
      const prevX = platform.x;
      const prevY = platform.y;
      const nextPhase = platform.fadeTimer + dt * platform.moveSpeed;
      const newX = platform.originX + Math.sin(nextPhase) * platform.moveRangeX;
      const newY = platform.originY + Math.sin(nextPhase) * platform.moveRangeY;
      const deltaX = newX - prevX;
      const deltaY = newY - prevY;
      platform.x = newX;
      platform.y = newY;
      platform.fadeTimer = nextPhase;
      platform.deltaX = deltaX;
      platform.deltaY = deltaY;

      if (
        isStandingOnMovingPlatform(
          ctx.player,
          prevX,
          prevY,
          platform.width
        )
      ) {
        ctx.player.x += deltaX;
        ctx.player.y += deltaY;
      }
    } else if (platform.type === PlatformType.CLOUD_FADING) {
      platform.fadeTimer += dt;
      const cycle = platform.fadeTimer % 4.0;
      platform.isFadedOut = cycle > 2.6;
    }
  }
}

export function updateEnemies(
  ctx: GameSimulationContext,
  level: LevelDefinition,
  dt: number,
  nextGloberTauntTime: number
): number {
  const sprayFrozen = ctx.hasAbility(SpecialAbilityType.ANTIGLOBE_SPRAY);
  const shockSlow = ctx.hasAbility(SpecialAbilityType.GRAVITY_SHOCK) ? 0.38 : 1.0;
  const enemyDt = sprayFrozen ? 0 : dt * shockSlow;
  const spawned: Projectile[] = [];

  for (const enemy of ctx.enemies) {
    if (enemy.hurtFlashTimer > 0) enemy.hurtFlashTimer = Math.max(0, enemy.hurtFlashTimer - dt);
    if (enemy.vulnerableTimer > 0) enemy.vulnerableTimer = Math.max(0, enemy.vulnerableTimer - dt);
    if (enemy.stunnedTimer > 0) enemy.stunnedTimer = Math.max(0, enemy.stunnedTimer - dt);
    if (enemy.convertedToFlatEarther) continue;

    const wasTelegraphing = enemy.isTelegraphingCharge;
    updateEnemyBehavior(enemy, ctx.player, level, enemyDt, spawned);
    if (!enemy.isCharging) {
      resolveEnemyPlatformBoundaries(enemy, ctx.platforms, level.worldWidth);
    }
    if (!wasTelegraphing && enemy.isTelegraphingCharge) {
      ctx.bubbles.push({
        id: `tel_${ctx.elapsedSeconds}_${ctx.bubbles.length}`,
        x: enemy.x + enemy.width * 0.5,
        y: enemy.y - 12,
        text: GameLocale.tr('POZOR! NÁLET!', 'WATCH OUT! CHARGE!'),
        remainingSeconds: 0.9,
        accentColorArgb: 0xffff3d57,
      });
    }
  }

  let updatedTauntTime = nextGloberTauntTime;
  if (ctx.elapsedSeconds >= nextGloberTauntTime) {
    const speaker = ctx.enemies.find(
      (e) =>
        !e.convertedToFlatEarther &&
        !isEnemyBoss(e.kind) &&
        Math.abs(e.x - ctx.player.x) >= 65 &&
        Math.abs(e.x - ctx.player.x) <= 260
    );
    if (speaker && !ctx.bubbles.some((b) => b.id.startsWith('taunt_'))) {
      ctx.bubbles.push({
        id: `taunt_${speaker.id}_${Math.floor(ctx.elapsedSeconds)}`,
        x: speaker.x + speaker.width * 0.5,
        y: speaker.y - 10,
        text: FlatEarthSatire.pickDelusionTaunt(speaker, Math.floor(ctx.elapsedSeconds)),
        remainingSeconds: 2.0,
        accentColorArgb: 0xffffb703,
      });
      updatedTauntTime = ctx.elapsedSeconds + 4.0;
    } else {
      const activeBoss = ctx.enemies.find(
        (e) => isEnemyBoss(e.kind) && !e.convertedToFlatEarther
      );
      if (activeBoss && !ctx.bubbles.some((b) => b.id.startsWith('btaunt_'))) {
        ctx.bubbles.push({
          id: `btaunt_${activeBoss.id}_${Math.floor(ctx.elapsedSeconds)}`,
          x: activeBoss.x + activeBoss.width * 0.5,
          y: activeBoss.y - 16,
          text: FlatEarthSatire.pickBossMidTaunt(Math.floor(ctx.elapsedSeconds)),
          remainingSeconds: 1.9,
          accentColorArgb: 0xffff6d00,
        });
        updatedTauntTime = ctx.elapsedSeconds + 4.5;
      }
    }
  }

  if (spawned.length > 0) {
    ctx.projectiles.push(...spawned);
  }
  return updatedTauntTime;
}

export function updateProjectiles(
  ctx: GameSimulationContext,
  worldWidth: number,
  dt: number,
  onHitPlayer: (pushLeft: boolean) => void
): void {
  const shockSlow = ctx.hasAbility(SpecialAbilityType.GRAVITY_SHOCK) ? 0.42 : 1.0;
  const curvedPass = ctx.hasAbility(SpecialAbilityType.CURVED_ATTACK);
  const kept: Projectile[] = [];

  for (const orig of ctx.projectiles) {
    const effDt = orig.reflectedByPlayer ? dt : dt * shockSlow;
    const updated: Projectile = {
      ...orig,
      x: orig.x + orig.vx * effDt,
      y: orig.y + orig.vy * effDt,
      lifeSeconds: orig.lifeSeconds - dt,
    };

    if (updated.lifeSeconds <= 0 || updated.x < -50 || updated.x > worldWidth + 50) {
      continue;
    }

    const px = updated.x - updated.radius;
    const py = updated.y - updated.radius;
    const pSize = updated.radius * 2;

    if (updated.reflectedByPlayer) {
      const hitTarget = ctx.enemies.find(
        (e) =>
          !e.convertedToFlatEarther &&
          overlapsRect(px, py, pSize, pSize, e.x, e.y, e.width, e.height)
      );
      if (hitTarget) {
        damageOrConvertEnemy(ctx, hitTarget, true);
        continue;
      }
    } else if (
      !curvedPass &&
      overlapsRect(
        px,
        py,
        pSize,
        pSize,
        ctx.player.x,
        ctx.player.y,
        ctx.player.width,
        ctx.player.height
      )
    ) {
      onHitPlayer(updated.vx < 0);
      continue;
    }

    kept.push(updated);
  }

  ctx.projectiles = kept;
}
