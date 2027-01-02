import { ActiveAbilityState, EnemyKind, GameSnapshot, isEnemyBoss, LevelDefinition, PlayerState, SpecialAbilityType } from "../../types/game";
import { abilityDuration, localizedBossStrategyHint, localizedBossTitle, localizedPhysicsName } from "../../i18n/locale";
import { getLocalizedLevelTitle } from "./levels/levelLocalizationsEn";
import { COMBO_WINDOW_SECONDS } from "./gameplayPolishHelpers";
import { BossEncounterState, ScoreBossEncounterManager } from "./ScoreBossEncounterManager";
import { SWING_COOLDOWN_SECONDS } from "./SwatterCombatDetector";
import { WeatherManager } from "./WeatherManager";
import { WorldPhysicsStrategy } from "./WorldPhysics";
import type { GameEngine } from "./GameEngine";

export interface SnapshotHost {
  level: LevelDefinition; physics: WorldPhysicsStrategy; scoreBossEncounter: ScoreBossEncounterManager; weatherManager: WeatherManager;
  player: PlayerState; platforms: GameSnapshot["platforms"]; hazards: GameSnapshot["hazards"]; signposts: GameSnapshot["signposts"];
  collectibles: GameSnapshot["collectibles"]; enemies: GameSnapshot["enemies"]; projectiles: GameSnapshot["projectiles"];
  particles: GameSnapshot["particles"]; bubbles: GameSnapshot["bubbles"]; activeAbilities: Map<SpecialAbilityType, number>;
  elapsedSeconds: number; score: number; comboCount: number; comboResetTimer: number; cameraX: number;
  shakeTimer: number; shakeIntensity: number; bannerMessage: { title: string; body: string; accentHex: number; remainingSeconds: number } | null;
  isPaused: boolean; isVictory: boolean; isGameOver: boolean; lastDeathTitle: string; lastDeathMessage: string; lastFellIntoPit: boolean;
  reflectedInRun: number; parriedInRun: number; bossRushMeta: { active: boolean; totalElapsedMillis: number; currentStage: number; totalStages: number };
  checkpoint: { hasCheckpoint: boolean; x: number; y: number; reached: boolean };
  hasAbility: (t: SpecialAbilityType) => boolean; isPortalUnlocked: () => boolean; computeStars: () => number;
}

export function buildGameSnapshot(host: SnapshotHost): GameSnapshot {
    const savedCount = host.enemies.filter((e) => e.convertedToFlatEarther).length;
    const collectedCount = host.collectibles.filter((c) => c.collected).length;
    const abilityList: ActiveAbilityState[] = Array.from(host.activeAbilities.entries()).map(
      ([type, rem]) => ({
        type,
        remainingSeconds: rem,
        totalSeconds: abilityDuration(type),
      })
    );

    const shakePhase = Math.floor(host.elapsedSeconds * 55);
    const shakeRatio = Math.max(0.2, Math.min(1, host.shakeTimer / 0.22));
    const shakeX =
      host.shakeTimer > 0 ? (shakePhase % 2 === 0 ? 1 : -1) * host.shakeIntensity * shakeRatio : 0;
    const shakeY =
      host.shakeTimer > 0
        ? (Math.floor(shakePhase / 2) % 2 === 0 ? 1 : -1) *
          (host.shakeIntensity * 0.65) *
          shakeRatio
        : 0;

    const maxCooldown = host.hasAbility(SpecialAbilityType.TURBO_SWATTER)
      ? SWING_COOLDOWN_SECONDS * 0.5
      : SWING_COOLDOWN_SECONDS;
    const slapCooldownFraction = Math.max(
      0,
      Math.min(1, host.player.slapCooldown / Math.max(0.05, maxCooldown))
    );
    const comboRemainingFraction =
      host.comboCount > 1 ? Math.max(0, Math.min(1, host.comboResetTimer / COMBO_WINDOW_SECONDS)) : 0;

    const activeBoss = host.enemies.find(
      (e) => isEnemyBoss(e.kind) && !e.convertedToFlatEarther
    );

    return {
      levelId: host.level.id,
      levelTitle: getLocalizedLevelTitle(host.level),
      worldTheme: host.level.worldTheme,
      isBonusBoss: host.level.isBonusBoss,
      physicsDisplayName: localizedPhysicsName(host.physics.displayName),
      worldWidth: host.level.worldWidth,
      worldHeight: host.level.worldHeight,
      cameraX: host.cameraX,
      elapsedSeconds: host.elapsedSeconds,
      score: host.score,
      starsEarned: host.computeStars(),
      convertedCount: savedCount,
      totalEnemiesCount: host.enemies.length,
      collectedItemsCount: collectedCount,
      totalCollectiblesCount: host.collectibles.length,
      portalUnlocked: host.isPortalUnlocked(),
      portalX: host.level.portalX,
      portalY: host.level.portalY,
      player: { ...host.player },
      platforms: host.platforms.map((p) => ({ ...p })),
      hazards: host.hazards.map((h) => ({ ...h })),
      signposts: host.signposts.map((s) => ({ ...s })),
      collectibles: host.collectibles.map((c) => ({ ...c })),
      enemies: host.enemies.map((e) => ({ ...e })),
      projectiles: host.projectiles.map((pr) => ({ ...pr })),
      particles: host.particles.slice(),
      bubbles: host.bubbles.slice(),
      activeAbilities: abilityList,
      weather: host.weatherManager.snapshot(),
      comboCount: host.comboCount,
      comboTimer: host.comboResetTimer,
      comboRemainingFraction,
      slapCooldownFraction,
      activeBannerTitle: host.bannerMessage?.title ?? null,
      activeBannerBody: host.bannerMessage?.body ?? null,
      activeBannerAccentHex: host.bannerMessage?.accentHex ?? 0xff00e5ff,
      bannerRemainingSeconds: host.bannerMessage?.remainingSeconds ?? 0,
      shakeOffsetX: shakeX,
      shakeOffsetY: shakeY,
      isPaused: host.isPaused,
      isVictory: host.isVictory,
      isGameOver: host.isGameOver,
      gameOverReason: host.isGameOver ? `${host.lastDeathTitle}\n${host.lastDeathMessage}` : null,
      gameOverByPitFall: host.lastFellIntoPit,
      scoreBossEncounterActive:
        host.scoreBossEncounter.state === BossEncounterState.ACTIVE_BOSS,
      scoreBossWarningActive:
        host.scoreBossEncounter.state === BossEncounterState.SPAWN_WARNING,
      scoreBossEncounterDefeated:
        host.scoreBossEncounter.state === BossEncounterState.DEFEATED,
      bossRushMode: host.bossRushMeta.active,
      bossRushTotalElapsedMillis:
        host.bossRushMeta.totalElapsedMillis + Math.round(host.elapsedSeconds * 1000),
      bossRushCurrentStage: host.bossRushMeta.currentStage,
      bossRushTotalStages: host.bossRushMeta.totalStages,
      activeBossHp: activeBoss ? activeBoss.hp : null,
      activeBossMaxHp: activeBoss ? activeBoss.maxHp : null,
      activeBossName: activeBoss ? localizedBossTitle(activeBoss.kind) : null,
      activeBossKind: activeBoss ? activeBoss.kind : null,
      activeBossPhase: activeBoss ? activeBoss.bossPhase : 1,
      activeBossShieldActive: activeBoss ? activeBoss.shieldActive : false,
      activeBossShieldCharges: activeBoss ? activeBoss.shieldCharges : 0,
      activeBossStrategyHint: activeBoss
        ? localizedBossStrategyHint(activeBoss.kind, activeBoss.shieldCharges)
        : '',
      reflectedProjectilesInRun: host.reflectedInRun,
      parriedChargesInRun: host.parriedInRun,
      hasCheckpoint: host.checkpoint.hasCheckpoint,
      checkpointX: host.checkpoint.x,
      checkpointY: host.checkpoint.y,
      checkpointReached: host.checkpoint.reached,
      bossArenaTriggerX: host.scoreBossEncounter.arenaTriggerX,
      bossArenaReady:
        host.scoreBossEncounter.state === BossEncounterState.ARENA_READY ||
        host.scoreBossEncounter.state === BossEncounterState.SPAWN_WARNING,
    };
  }