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
import { DominikQuips } from './dominikQuips';
import {
  COMBO_WINDOW_SECONDS,
  computeComboBonusPoints,
  formatComboMultiplierLabel,
} from './gameplayPolishHelpers';
import { computeBubbleDurationSeconds } from './subtitleTiming';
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

export interface GameEventObserver {
  onPlayerJump?: () => void;
  onPlayerDoubleJump?: () => void;
  onPlayerLand?: () => void;
  onBouncePad?: () => void;
  onPlayerSlap?: () => void;
  onGloberSaved?: (quote: string, grantedAbility: SpecialAbilityType | null) => void;
  onComboUp?: (comboCount: number) => void;
  onCollectiblePicked?: (id: string, kind: CollectibleKind, message: string, streakCount?: number) => void;
  onPlayerHurt?: () => void;
  onShieldBlock?: () => void;
  onShieldBreak?: () => void;
  onProjectileReflected?: () => void;
  onBossChargeParried?: () => void;
  onSprayFreeze?: () => void;
  onTeaBoost?: () => void;
  onBossWarning?: () => void;
  onBossEncounterStarted?: () => void;
  onBossHit?: (remainingHp: number) => void;
  onCheckpointReached?: () => void;
  onPortalUnlocked?: () => void;
  onLevelVictory?: (score: number, savedGlobers: number, isBonusBoss: boolean) => void;
  onGameOver?: () => void;
}

export interface BannerState {
  title: string;
  body: string;
  accentHex: number;
  remainingSeconds: number;
}

export interface GameSimulationContext {
  player: PlayerState;
  platforms: Platform[];
  collectibles: Collectible[];
  enemies: EnemyEntity[];
  projectiles: Projectile[];
  particles: Particle[];
  bubbles: FloatingBubble[];
  activeAbilities: Map<SpecialAbilityType, number>;
  observer: GameEventObserver | null;
  elapsedSeconds: number;
  score: number;
  comboCount: number;
  comboResetTimer: number;
  bannerMessage: BannerState | null;
  hasAbility: (type: SpecialAbilityType) => boolean;
  triggerMicroShake: (intensity: number, durationSeconds: number) => void;
  triggerHitstop: (durationSeconds: number) => void;
  spawnBurst: (cx: number, cy: number, colorArgb: number, count: number) => void;
}

export function evaluateSlapHits(ctx: GameSimulationContext): void {
  const hitbox = computeSwatterHitbox(
    ctx.player,
    ctx.hasAbility(SpecialAbilityType.CURVED_ATTACK),
    ctx.hasAbility(SpecialAbilityType.TURBO_SWATTER)
  );
  const hitEnemies = detectEnemiesInHitbox(hitbox, ctx.enemies);

  for (const enemy of hitEnemies) {
    if (enemy.isCharging) {
      enemy.isCharging = false;
      enemy.isTelegraphingCharge = false;
      enemy.shieldActive = false;
      enemy.shieldCharges = 0;
      enemy.stunnedTimer = 3.0;
      enemy.vulnerableTimer = 3.0;
      ctx.score += 150;
      ctx.bubbles.push({
        id: `parry_${ctx.elapsedSeconds}_${ctx.bubbles.length}`,
        x: enemy.x + enemy.width * 0.5,
        y: enemy.y - 16,
        text: GameLocale.tr('VYKRYTÍ NÁLETU! +150', 'CHARGE PARRIED! +150'),
        remainingSeconds: 1.4,
        accentColorArgb: 0xff00e5ff,
      });
      emitSwatterImpact(enemy.x + enemy.width * 0.5, enemy.y + enemy.height * 0.45, 0xff00e5ff, 16, true, ctx.particles);
      ctx.triggerMicroShake(5.5, 0.14);
      ctx.triggerHitstop(0.065);
      ctx.observer?.onBossChargeParried?.();
      damageOrConvertEnemy(ctx, enemy, false);
      continue;
    }

    if (isEnemyBoss(enemy.kind) && enemy.shieldActive) {
      emitSwatterImpact(hitbox.x + hitbox.width * 0.5, enemy.y + enemy.height * 0.45, 0xff4cc9f0, 10, true, ctx.particles);
      ctx.triggerMicroShake(2.5, 0.08);
      enemy.hurtFlashTimer = 0.28;
      let blockMsg: string;
      if (enemy.kind === EnemyKind.BOSS_CARTOGRAPHER) {
        blockMsg = GameLocale.tr('KRYT! VYKRYJ NÁLET!', 'GUARD! PARRY CHARGE!');
      } else if (enemy.kind === EnemyKind.BOSS_FIRMAMENT_EMPEROR) {
        blockMsg = GameLocale.tr('KOPULE! ODRAZ SALVU!', 'DOME! REFLECT SALVO!');
      } else {
        blockMsg = GameLocale.tr('ŠTÍT! ODRAZ KOULI!', 'SHIELD! REFLECT ORB!');
      }
      ctx.bubbles.push({
        id: `blk_${ctx.elapsedSeconds}_${ctx.bubbles.length}`,
        x: enemy.x + enemy.width * 0.5,
        y: enemy.y - 10,
        text: blockMsg,
        remainingSeconds: 1.1,
        accentColorArgb: 0xff4cc9f0,
      });
      continue;
    }

    damageOrConvertEnemy(ctx, enemy, false);
  }

  // Reflect incoming projectiles with the swatter
  for (let i = 0; i < ctx.projectiles.length; i++) {
    const proj = ctx.projectiles[i];
    if (proj.reflectedByPlayer) continue;
    const px = proj.x - proj.radius;
    const py = proj.y - proj.radius;
    const size = proj.radius * 2;
    if (overlapsRect(hitbox.x, hitbox.y, hitbox.width, hitbox.height, px, py, size, size)) {
      ctx.projectiles[i] = {
        ...proj,
        vx: -proj.vx * 1.45,
        vy: -proj.vy * 1.2,
        reflectedByPlayer: true,
        lifeSeconds: 4.0,
      };
      ctx.score += 75;
      ctx.bubbles.push({
        id: `refl_${ctx.elapsedSeconds}_${ctx.bubbles.length}`,
        x: proj.x,
        y: proj.y - 10,
        text: GameLocale.tr('ODRAZ! +75', 'REFLECT! +75'),
        remainingSeconds: 1.2,
        accentColorArgb: 0xffffd600,
      });
      emitSwatterImpact(proj.x, proj.y, 0xffffd600, 12, true, ctx.particles);
      ctx.triggerMicroShake(3.0, 0.09);
      ctx.triggerHitstop(0.032);
      ctx.observer?.onProjectileReflected?.();
    }
  }
}

export function damageOrConvertEnemy(
  ctx: GameSimulationContext,
  enemy: EnemyEntity,
  fromReflectedProjectile: boolean
): void {
  if (enemy.convertedToFlatEarther) return;

  if (isEnemyBoss(enemy.kind)) {
    const prevPhase = enemy.bossPhase;
    const brokeShield = fromReflectedProjectile && enemy.shieldActive;
    if (brokeShield) {
      enemy.shieldCharges = Math.max(0, enemy.shieldCharges - 1);
      if (enemy.shieldCharges > 0) {
        enemy.hurtFlashTimer = 0.35;
        ctx.score += 250;
        emitShieldCrack(
          enemy.x + enemy.width * 0.5,
          enemy.y + enemy.height * 0.45,
          false,
          ctx.particles
        );
        ctx.triggerMicroShake(4.5, 0.12);
        ctx.bubbles.push({
          id: `crack_${ctx.elapsedSeconds}_${ctx.bubbles.length}`,
          x: enemy.x + enemy.width * 0.5,
          y: enemy.y - 12,
          text: GameLocale.tr('KOPULE PRASKÁ! (1/2)', 'DOME CRACKING! (1/2)'),
          remainingSeconds: 1.2,
          accentColorArgb: 0xff00e5ff,
        });
        ctx.observer?.onShieldBreak?.();
        ctx.observer?.onBossHit?.(enemy.hp);
        return;
      }
      enemy.shieldActive = false;
      enemy.vulnerableTimer = 3.4;
      emitShieldCrack(
        enemy.x + enemy.width * 0.5,
        enemy.y + enemy.height * 0.45,
        true,
        ctx.particles
      );
      ctx.observer?.onShieldBreak?.();
      if (
        enemy.kind === EnemyKind.BOSS_CARTOGRAPHER ||
        enemy.kind === EnemyKind.BOSS_FIRMAMENT_EMPEROR
      ) {
        enemy.stunnedTimer = 2.6;
      }
    }

    enemy.hp -= 1;
    enemy.hurtFlashTimer = 0.42;
    enemy.vx += ctx.player.facingRight ? 85 : -85;
    ctx.score += fromReflectedProjectile ? 450 : 250;
    emitSwatterImpact(enemy.x + enemy.width * 0.5, enemy.y + enemy.height * 0.45, 0xffff3d57, 18, !brokeShield, ctx.particles);
    ctx.triggerMicroShake(brokeShield ? 6.5 : 4.8, 0.14);
    ctx.triggerHitstop(brokeShield ? 0.075 : 0.052);

    let newPhase = 1;
    if (enemy.kind === EnemyKind.BOSS_GREAT_GLOBE) {
      newPhase = enemy.hp <= 4 ? 2 : 1;
    } else if (enemy.kind === EnemyKind.BOSS_CARTOGRAPHER) {
      newPhase = enemy.hp <= 5 ? 2 : 1;
    } else if (enemy.kind === EnemyKind.BOSS_FIRMAMENT_EMPEROR) {
      newPhase = enemy.hp <= 3 ? 3 : enemy.hp <= 6 ? 2 : 1;
    }
    enemy.bossPhase = newPhase;

    if (newPhase > prevPhase && enemy.hp > 0) {
      if (enemy.kind === EnemyKind.BOSS_FIRMAMENT_EMPEROR && newPhase === 3) {
        enemy.vulnerableTimer = 0;
        enemy.stunnedTimer = 0;
        enemy.shieldActive = true;
        enemy.shieldCharges = 2;
      }

      let phaseDesc = '';
      if (enemy.kind === EnemyKind.BOSS_GREAT_GLOBE) {
        phaseDesc = GameLocale.tr(
          'Rovníková rotace! Dvojité salvy — odrážej orby!',
          'Equatorial spin! Double volleys — reflect the orbs!'
        );
      } else if (enemy.kind === EnemyKind.BOSS_CARTOGRAPHER) {
        phaseDesc = GameLocale.tr(
          'Rychlé mapové nálety! Čekej na záblesk a vykryj plácačkou!',
          'Fast map charges! Watch for the flash and parry with your swatter!'
        );
      } else if (enemy.kind === EnemyKind.BOSS_FIRMAMENT_EMPEROR) {
        phaseDesc =
          newPhase === 3
            ? GameLocale.tr(
                'FÁZE III: Dvojitá kopule! Odraz 2 projektily k rozbití!',
                'PHASE III: Double Dome! Reflect 2 projectiles to shatter it!'
              )
            : GameLocale.tr(
                'FÁZE II: Ledové vlny z kopule! Přeskakuj a odrážej!',
                'PHASE II: Dome ice waves! Jump and reflect!'
              );
      }

      if (phaseDesc) {
        const phaseLabel = GameLocale.tr('FÁZE', 'PHASE');
        ctx.bannerMessage = {
          title: `${localizedBossTitle(enemy.kind).toUpperCase()} — ${phaseLabel} ${newPhase}`,
          body: phaseDesc,
          accentHex: 0xffff2a85,
          remainingSeconds: 3.4,
        };
      }
    }

    if (enemy.hp > 0) {
      let hitLabel: string;
      if (brokeShield) {
        hitLabel = GameLocale.tr('ŠTÍT PRORAŽEN!', 'SHIELD BROKEN!');
      } else if (enemy.kind === EnemyKind.BOSS_SCORE_GLOBER) {
        hitLabel = `${GameLocale.tr('PLÁC!', 'SLAP!')} (${enemy.hp}/${enemy.maxHp})`;
      } else {
        hitLabel = GameLocale.tr('ZÁSAH!', 'HIT!');
      }
      ctx.bubbles.push({
        id: `bhit_${ctx.elapsedSeconds}_${ctx.bubbles.length}`,
        x: enemy.x + enemy.width * 0.5,
        y: enemy.y - 8,
        text: hitLabel,
        remainingSeconds: 1.1,
        accentColorArgb: brokeShield ? 0xff00e5ff : 0xffff3d57,
      });
    }

    ctx.observer?.onBossHit?.(enemy.hp);
    if (enemy.hp <= 0) {
      convertEnemyToFlatEarther(ctx, enemy);
    }
  } else {
    enemy.hp = 0;
    convertEnemyToFlatEarther(ctx, enemy);
  }
}

export function convertEnemyToFlatEarther(ctx: GameSimulationContext, enemy: EnemyEntity): void {
  enemy.convertedToFlatEarther = true;
  enemy.vx = 0;
  enemy.vy = 0;
  enemy.shieldActive = false;
  const quote = FlatEarthSatire.pickEnlightenedQuote(enemy, ctx.score);
  enemy.thankYouMessage = quote;

  ctx.comboCount += 1;
  ctx.comboResetTimer = COMBO_WINDOW_SECONDS;
  const isBoss = isEnemyBoss(enemy.kind);
  const basePoints = isBoss ? 1500 : 200;
  const gainedPoints = computeComboBonusPoints(basePoints, ctx.comboCount);
  ctx.score += gainedPoints;

  if (ctx.comboCount >= 2) {
    ctx.observer?.onComboUp?.(ctx.comboCount);
    const multLabel = formatComboMultiplierLabel(ctx.comboCount);
    ctx.bubbles.push({
      id: `combo_${enemy.id}_${ctx.elapsedSeconds}`,
      x: enemy.x + enemy.width * 0.5,
      y: enemy.y - 38,
      text: `+${gainedPoints} (×${multLabel}!)`,
      remainingSeconds: 1.45,
      accentColorArgb: ctx.comboCount >= 4 ? 0xffff2a85 : 0xffffd600,
    });
    if (ctx.comboCount % 3 === 0) {
      const q = DominikQuips.combo(ctx.score + ctx.comboCount);
      ctx.bubbles.push({
        id: `dquip_${enemy.id}_${ctx.elapsedSeconds}`,
        x: ctx.player.x + ctx.player.width * 0.5,
        y: ctx.player.y - 16,
        text: q,
        remainingSeconds: computeBubbleDurationSeconds(q, 'normal'),
        accentColorArgb: 0xff00e5ff,
      });
    }
  }

  let grantedAbility: SpecialAbilityType | null = null;
  if (enemy.kind === EnemyKind.SHOCK_GLOBER) grantedAbility = SpecialAbilityType.GRAVITY_SHOCK;
  else if (enemy.kind === EnemyKind.CURVED_GLOBER) grantedAbility = SpecialAbilityType.CURVED_ATTACK;

  if (grantedAbility) {
    ctx.activeAbilities.set(grantedAbility, abilityDuration(grantedAbility));
    if (grantedAbility === SpecialAbilityType.GRAVITY_SHOCK) {
      emitGravityShockActivation(
        ctx.player.x + ctx.player.width * 0.5,
        ctx.player.y + ctx.player.height * 0.5,
        ctx.particles
      );
    }
    ctx.bannerMessage = {
      title: `${GameLocale.tr('SCHOPNOST', 'ABILITY')}: ${abilityTitle(grantedAbility).toUpperCase()}`,
      body: FlatEarthSatire.abilityBannerBody(grantedAbility),
      accentHex: grantedAbility === SpecialAbilityType.GRAVITY_SHOCK ? 0xff9d4edd : 0xffffd600,
      remainingSeconds: 3.4,
    };
  }

  ctx.bubbles.push({
    id: `bub_${enemy.id}_${ctx.elapsedSeconds}`,
    x: enemy.x + enemy.width * 0.5,
    y: enemy.y - 12,
    text: quote,
    accentColorArgb: 0xff39e75f,
    remainingSeconds: computeBubbleDurationSeconds(quote, 'normal'),
  });

  emitGlobeShatter(enemy.x + enemy.width * 0.5, enemy.y + 12, enemy.kind, isBoss, ctx.particles);
  ctx.triggerMicroShake(isBoss ? 7.5 : 4.0, isBoss ? 0.22 : 0.11);
  ctx.triggerHitstop(isBoss ? 0.075 : 0.035);
  ctx.observer?.onGloberSaved?.(quote, grantedAbility);
}

export { checkAndPullCollectibles, updateParticlesAndBubbles } from "./GameCombatCollectibles";