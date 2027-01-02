import {
  Collectible,
  CollectibleKind,
  EnemyEntity,
  EnemyKind,
  FloatingBubble,
  isEnemyBoss,
  Particle,
  ParticleShape,
  Platform,
  PlayerState,
  Projectile,
  SpecialAbilityType,
} from '../../types/game';
import {
  abilityDuration,
  abilityTitle,
  collectibleHealsOnPickup,
  collectiblePoints,
  collectibleTitle,
  GameLocale,
  localizedBossTitle,
} from '../../i18n/locale';
import { FlatEarthSatire } from './FlatEarthSatire';
import { overlapsRect } from './FloorCollisionDetector';
import {
  emitCollectibleBurst,
  emitGlobeShatter,
  emitGravityShockActivation,
  emitShieldBlock,
  emitShieldCrack,
  emitSwatterImpact,
} from './ParticleEmitter';
import {
  computeSwatterHitbox,
  detectEnemiesInHitbox,
} from './SwatterCombatDetector';

import {
  COIN_STREAK_WINDOW_SECONDS,
  computeCoinMagnetPull,
} from './gameplayPolishHelpers';
import type { GameSimulationContext } from "./GameCombatSystems";

const coinStreakMap = new WeakMap<object, { count: number; lastElapsed: number }>();

export function checkAndPullCollectibles(ctx: GameSimulationContext, dt: number): void {
  const magnetActive = ctx.hasAbility(SpecialAbilityType.COIN_MAGNET);
  const playerCx = ctx.player.x + ctx.player.width * 0.5;
  const playerCy = ctx.player.y + ctx.player.height * 0.5;

  for (let i = 0; i < ctx.collectibles.length; i++) {
    const item = ctx.collectibles[i];
    if (item.collected) continue;

    const dx = playerCx - (item.x + 14);
    const dy = playerCy - (item.y + 14);
    const dist = Math.hypot(dx, dy);
    const pullSpeed = computeCoinMagnetPull(dist, magnetActive);
    if (pullSpeed > 0 && dist > 0) {
      const step = Math.min(dist, pullSpeed * dt);
      item.x += (dx / dist) * step;
      item.y += (dy / dist) * step;
    }

    if (
      overlapsRect(
        ctx.player.x,
        ctx.player.y,
        ctx.player.width,
        ctx.player.height,
        item.x,
        item.y,
        28,
        28
      )
    ) {
      item.collected = true;
      const pts = collectiblePoints(item.kind);
      ctx.score += pts;

      const healed = collectibleHealsOnPickup(item.kind) && ctx.player.hp < ctx.player.maxHp;
      if (healed) {
        ctx.player.hp += 1;
        ctx.spawnBurst(playerCx, playerCy, 0xff39e75f, 12);
      }

      let shieldGranted = false;
      if (item.kind === CollectibleKind.SHIELD_UMBRELLA) {
        ctx.player.domeShieldCharges = Math.min(2, ctx.player.domeShieldCharges + 1);
        shieldGranted = true;
        emitShieldBlock(playerCx, playerCy, ctx.particles);
        ctx.observer?.onShieldBlock?.();
      }

      let grantedAbility: SpecialAbilityType | null = null;
      if (item.kind === CollectibleKind.FLAT_TEA) grantedAbility = SpecialAbilityType.FLAT_TEA_BOOST;
      else if (item.kind === CollectibleKind.ANTIGLOBE_SPRAY)
        grantedAbility = SpecialAbilityType.ANTIGLOBE_SPRAY;
      else if (item.kind === CollectibleKind.TURBO_SWATTER)
        grantedAbility = SpecialAbilityType.TURBO_SWATTER;
      else if (item.kind === CollectibleKind.MAGNET_DISK)
        grantedAbility = SpecialAbilityType.COIN_MAGNET;

      if (grantedAbility) {
        ctx.activeAbilities.set(grantedAbility, abilityDuration(grantedAbility));
        if (grantedAbility === SpecialAbilityType.ANTIGLOBE_SPRAY) {
          emitGravityShockActivation(playerCx, playerCy, ctx.particles);
          ctx.observer?.onSprayFreeze?.();
        } else {
          ctx.observer?.onTeaBoost?.();
        }
      }

      let hash = 0;
      for (let c = 0; c < item.id.length; c++) {
        hash = (Math.imul(31, hash) + item.id.charCodeAt(c)) | 0;
      }
      const msg = FlatEarthSatire.pickCollectibleMessage(item.kind, hash + ctx.score);
      const label = collectibleTitle(item.kind);

      let title = label;
      if (healed) {
        title = `${label} (${GameLocale.tr('+1 ŽIVOT!', '+1 HP!')})`;
      } else if (shieldGranted) {
        title = `${label} (${GameLocale.tr('ŠTÍT KOPULE!', 'DOME SHIELD!')})`;
      } else if (grantedAbility) {
        title = `${GameLocale.tr('VYLEPŠENÍ', 'POWER-UP')}: ${abilityTitle(grantedAbility).toUpperCase()}`;
      }

      let accentHex = 0xffffd600;
      if (healed || grantedAbility === SpecialAbilityType.FLAT_TEA_BOOST) accentHex = 0xff39e75f;
      else if (shieldGranted || grantedAbility === SpecialAbilityType.ANTIGLOBE_SPRAY)
        accentHex = 0xff00e5ff;
      else if (grantedAbility === SpecialAbilityType.TURBO_SWATTER) accentHex = 0xffff2a85;
      else if (grantedAbility === SpecialAbilityType.COIN_MAGNET) accentHex = 0xff9d4edd;

      ctx.bannerMessage = {
        title,
        body: grantedAbility ? FlatEarthSatire.abilityBannerBody(grantedAbility) : msg,
        accentHex,
        remainingSeconds: 3.8,
      };

      let bubbleText = `+${pts}`;
      if (healed) bubbleText = `+${pts} & +1 HP`;
      else if (shieldGranted) bubbleText = `+${pts} & ${GameLocale.tr('ŠTÍT', 'SHIELD')}`;

      ctx.bubbles.push({
        id: `col_${item.id}`,
        x: item.x + 14,
        y: item.y - 6,
        text: bubbleText,
        remainingSeconds: 1.15,
        accentColorArgb: healed ? 0xff39e75f : shieldGranted ? 0xff00e5ff : 0xffffd600,
      });

      const prevStreak = coinStreakMap.get(ctx);
      const streakCount =
        prevStreak && ctx.elapsedSeconds - prevStreak.lastElapsed <= COIN_STREAK_WINDOW_SECONDS
          ? prevStreak.count + 1
          : 1;
      coinStreakMap.set(ctx, { count: streakCount, lastElapsed: ctx.elapsedSeconds });

      emitCollectibleBurst(
        item.x + 14,
        item.y + 14,
        healed || shieldGranted,
        ctx.particles
      );
      ctx.observer?.onCollectiblePicked?.(item.id, item.kind, msg, streakCount);
    }
  }
}

export function updateParticlesAndBubbles(ctx: GameSimulationContext, dt: number): void {
  const nextParticles: Particle[] = [];
  for (const p of ctx.particles) {
    const nextLife = p.life - dt;
    if (nextLife <= 0) continue;

    const dragFactor = Math.max(0, 1 - p.drag * dt);
    const nextVx = p.vx * dragFactor;
    let nextVy = (p.vy + 420 * p.gravityFactor * dt) * dragFactor;
    const nextX = p.x + nextVx * dt;
    let nextY = p.y + nextVy * dt;

    if (p.shape === ParticleShape.GLOBE_SHARD && nextVy > 65) {
      const hitPlatform = ctx.platforms.find(
        (plat) =>
          !plat.isFadedOut &&
          nextX >= plat.x &&
          nextX <= plat.x + plat.width &&
          p.y <= plat.y + 4 &&
          nextY + p.size >= plat.y
      );
      if (hitPlatform) {
        nextY = hitPlatform.y - p.size;
        nextVy = -nextVy * 0.42;
      }
    }

    nextParticles.push({
      ...p,
      x: nextX,
      y: nextY,
      vx: nextVx,
      vy: nextVy,
      size: p.size + p.expandRate * dt,
      life: nextLife,
    });
  }
  ctx.particles = nextParticles;

  const nextBubbles: FloatingBubble[] = [];
  for (const b of ctx.bubbles) {
    const nextRem = b.remainingSeconds - dt;
    if (nextRem <= 0) continue;
    nextBubbles.push({
      ...b,
      y: b.y - 18 * dt,
      remainingSeconds: nextRem,
    });
  }
  ctx.bubbles = nextBubbles;
}
