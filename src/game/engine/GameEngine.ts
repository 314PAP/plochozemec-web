import { applyLoadLevel, createInitialPlayer, runEnemyBodyCollisions, runHazardCollisions, runHurtPlayer, runPortalExit, runScoreBossEncounter, runSignposts, runTimers } from "./GameEngineHelpers";
import { buildGameSnapshot } from "./GameEngineSnapshot";
import { checkAndActivateCheckpoint, CheckpointState, computeLevelCheckpoint, respawnPlayerSafely } from "./checkpointHelper";
import { computeLevelStarsDetailed } from "./gameplayPolishHelpers";
import { DominikQuips } from "./dominikQuips";
import {
  ActiveAbilityState,
  Collectible,
  EnemyEntity,
  FloatingBubble,
  GameSnapshot,
  Hazard,
  isEnemyBoss,
  LevelDefinition,
  Particle,
  ParticleShape,
  Platform,
  PlayerActionState,
  PlayerState,
  Projectile,
  Signpost,
  SpecialAbilityType,
  WeatherType,
} from '../../types/game';
import {
  abilityDuration,
  GameLocale,
  localizedBossStrategyHint,
  localizedBossTitle,
  localizedPhysicsName,
} from '../../i18n/locale';
import {
  applyJumpCutoff,
  JUMP_BUFFER_SECONDS,
  stepDominikMovement,
} from './DominikMovementPhysics';
import { FlatEarthSatire } from './FlatEarthSatire';
import { overlapsRect } from './FloorCollisionDetector';
import {
  BannerState,
  checkAndPullCollectibles,
  evaluateSlapHits,
  GameEventObserver,
  GameSimulationContext,
  updateParticlesAndBubbles,
} from './GameCombatSystems';
import {
  applyBounceStretch,
  applyDoubleJumpStretch,
  applyJumpStretch,
  applyLandingSquash,
  applySlapLunge,
  stepDirectionalCamera,
  updateSquashAndStretch,
} from './GameFeelSystems';
import {
  emitMovementEffects,
  updateEnemies,
  updatePlatforms,
  updateProjectiles,
} from './GameWorldSystems';
import {
  getLocalizedLevelIntro,
  getLocalizedLevelTitle,
  getLocalizedSignMessage,
  getLocalizedSignTitle,
} from './levels/levelLocalizationsEn';
import { emitShieldBlock, emitSwatterSwing } from './ParticleEmitter';
import {
  detectDominikEnemyCollision,
  detectHazardCollision,
  isPortalReached,
} from './PhysicsManager2D';
import {
  BossEncounterState,
  DEFAULT_SCORE_BOSS_THRESHOLD,
  ScoreBossEncounterManager,
} from './ScoreBossEncounterManager';
import {
  SWING_COOLDOWN_SECONDS,
  SWING_DURATION_SECONDS,
  TURBO_SWING_COOLDOWN_SECONDS,
} from './SwatterCombatDetector';
import { WeatherManager } from './WeatherManager';
import { resolvePhysicsStrategy, WorldPhysicsStrategy } from './WorldPhysics';

export interface BossRushHudContext {
  active: boolean;
  totalElapsedMillis: number;
  currentStage: number;
  totalStages: number;
}

export class GameEngine implements GameSimulationContext {
  level: LevelDefinition;
  physics: WorldPhysicsStrategy;
  scoreBossEncounter: ScoreBossEncounterManager;
  weatherManager = new WeatherManager();

  player: PlayerState;
  platforms: Platform[];
  hazards: Hazard[];
  signposts: Signpost[];
  collectibles: Collectible[];
  enemies: EnemyEntity[];
  projectiles: Projectile[] = [];
  particles: Particle[] = [];
  bubbles: FloatingBubble[] = [];
  activeAbilities = new Map<SpecialAbilityType, number>();
  observer: GameEventObserver | null;

  private moveDirection = 0;
  private jumpHeld = false;
  isPaused = false;
  isVictory = false;
  isGameOver = false;

  score = 0;
  comboCount = 0;
  comboResetTimer = 0;
  elapsedSeconds = 0;

  cameraX = 0;
  private cameraLeadX = 0;
  private hitstopTimer = 0;
  shakeTimer = 0;
  shakeIntensity = 0;

  bannerMessage: BannerState | null;
  shownSignpostIds = new Set<string>();
  private nextGloberTauntTime = 2.4;
  lastFellIntoPit = false;
  lastDeathTitle = '';
  lastDeathMessage = '';
  private portalPreviouslyUnlocked = false;
  reflectedInRun = 0;
  parriedInRun = 0;
  checkpoint: CheckpointState;
  bossRushMeta: BossRushHudContext = { active: false, totalElapsedMillis: 0, currentStage: 1, totalStages: 1 };

  constructor(
    initialLevel: LevelDefinition,
    observer: GameEventObserver | null = null,
    scoreBossThreshold = DEFAULT_SCORE_BOSS_THRESHOLD
  ) {
    this.level = initialLevel;
    this.observer = observer;
    this.scoreBossEncounter = new ScoreBossEncounterManager(scoreBossThreshold);
    this.physics = resolvePhysicsStrategy(initialLevel.physicsKind);
    this.player = createInitialPlayer(initialLevel);
    this.platforms = initialLevel.platforms.map((p) => ({ ...p }));
    this.hazards = initialLevel.hazards.map((h) => ({ ...h }));
    this.signposts = initialLevel.signposts.map((s) => ({ ...s }));
    this.collectibles = initialLevel.collectibles.map((c) => ({ ...c }));
    this.enemies = initialLevel.enemies.map((e) => ({ ...e }));
    this.bannerMessage = {
      title: getLocalizedLevelTitle(initialLevel),
      body: getLocalizedLevelIntro(initialLevel),
      accentHex: 0xff00e5ff,
      remainingSeconds: 4.2,
    };
    this.scoreBossEncounter.reset(initialLevel);
    this.checkpoint = computeLevelCheckpoint(initialLevel);
    this.portalPreviouslyUnlocked = this.isPortalUnlocked();
  }

  setBossRushContext(meta: BossRushHudContext): void {
    this.bossRushMeta = meta;
  }

  setPaused(paused: boolean): void {
    if (this.isVictory || this.isGameOver) return;
    this.isPaused = paused;
  }

  togglePause(): void {
    if (this.isVictory || this.isGameOver) return;
    this.isPaused = !this.isPaused;
  }

  loadLevel(newLevel: LevelDefinition): void {
    applyLoadLevel(this, newLevel);
    this.checkpoint = computeLevelCheckpoint(newLevel);
  }
  dispatchMove(direction: number): void {
    this.moveDirection = Math.max(-1, Math.min(1, Math.round(direction)));
  }

  dispatchJump(pressed: boolean): void {
    if (pressed && !this.jumpHeld) {
      this.player.jumpBufferTimer = JUMP_BUFFER_SECONDS;
      if (!this.player.onGround && this.player.coyoteTimer <= 0) {
        this.player.doubleJumpRequested = true;
      }
    } else if (!pressed && this.jumpHeld) {
      applyJumpCutoff(this.player);
    }
    this.jumpHeld = pressed;
  }

  dispatchSlap(): void {
    if (this.isPaused || this.isVictory || this.isGameOver || this.player.slapCooldown > 0) {
      return;
    }
    const turbo = this.hasAbility(SpecialAbilityType.TURBO_SWATTER);
    this.player.slapTimer = SWING_DURATION_SECONDS;
    this.player.slapCooldown = turbo ? TURBO_SWING_COOLDOWN_SECONDS : SWING_COOLDOWN_SECONDS;
    this.player.actionState = PlayerActionState.SLAPPING;
    applySlapLunge(this.player);
    emitSwatterSwing(
      this.player.facingRight ? this.player.x + this.player.width : this.player.x,
      this.player.y + this.player.height * 0.45,
      this.player.facingRight,
      this.hasAbility(SpecialAbilityType.CURVED_ATTACK) || turbo,
      this.particles
    );
    this.observer?.onPlayerSlap?.();

    this.runTrackedSlapHits();
  }

  private runTrackedSlapHits(): void {
    const prev = this.observer;
    this.observer = {
      ...prev,
      onProjectileReflected: () => { this.reflectedInRun += 1; prev?.onProjectileReflected?.(); },
      onBossChargeParried: () => { this.parriedInRun += 1; prev?.onBossChargeParried?.(); },
    };
    evaluateSlapHits(this);
    this.observer = prev;
  }

  step(rawDt: number, viewportWidth = 860): void {
    if (this.isPaused || this.isVictory || this.isGameOver) return;
    const dt = Math.max(0.001, Math.min(0.035, rawDt));
    this.elapsedSeconds += dt;

    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
        if (this.shakeTimer === 0) this.shakeIntensity = 0;
      }
      updateSquashAndStretch(this.player, dt);
      updateParticlesAndBubbles(this, dt);
      return;
    }

    this.weatherManager.update(dt, this.cameraX, this.level.worldWidth, this.particles);
    this.updateTimers(dt);
    updatePlatforms(this, dt);
    this.updatePlayer(dt);
    if (this.isGameOver || this.isVictory) return;

    this.nextGloberTauntTime = updateEnemies(this, this.level, dt, this.nextGloberTauntTime);
    updateProjectiles(this, this.level.worldWidth, dt, (pushLeft) => {
      this.hurtPlayer(pushLeft);
    });
    checkAndPullCollectibles(this, dt);
    this.checkSignposts();
    this.checkHazardCollisions();
    this.checkEnemyBodyCollisions();
    this.updateScoreBossEncounter(dt);

    if (checkAndActivateCheckpoint(this.player, this.checkpoint, this.elapsedSeconds, this.bubbles, (x, y, c, n) => this.spawnBurst(x, y, c, n))) {
      this.observer?.onCheckpointReached?.();
    }

    const nowUnlocked = this.isPortalUnlocked();
    if (!this.portalPreviouslyUnlocked && nowUnlocked) {
      this.portalPreviouslyUnlocked = true;
      this.bubbles.push({
        id: `portal_q_${Math.round(this.elapsedSeconds * 10)}`,
        x: this.player.x + this.player.width * 0.5,
        y: this.player.y - 16,
        text: DominikQuips.portal(this.score),
        accentColorArgb: 0xff39e75f,
        remainingSeconds: 2.5,
      });
      this.observer?.onPortalUnlocked?.();
    } else {
      this.portalPreviouslyUnlocked = nowUnlocked;
    }

    this.checkPortalExit();
    updateParticlesAndBubbles(this, dt);

    const camUpdate = stepDirectionalCamera(
      this.player,
      this.cameraX,
      this.cameraLeadX,
      viewportWidth,
      this.level.worldWidth,
      dt
    );
    this.cameraX = camUpdate.cameraX;
    this.cameraLeadX = camUpdate.leadOffsetX;
  }

  private updateScoreBossEncounter(dt: number): void { runScoreBossEncounter(this, dt); }
  private updateTimers(dt: number): void { runTimers(this, dt); }
  private updatePlayer(dt: number): void {
    const hasCurvedAttack = this.hasAbility(SpecialAbilityType.CURVED_ATTACK);
    const hasTea = this.hasAbility(SpecialAbilityType.FLAT_TEA_BOOST);
    const stepResult = stepDominikMovement(
      this.player,
      this.moveDirection,
      this.physics,
      this.platforms,
      this.level.worldWidth,
      this.level.worldHeight,
      dt,
      hasCurvedAttack,
      hasTea
    );

    updateSquashAndStretch(this.player, dt);
    if (stepResult.bounced) applyBounceStretch(this.player);
    else if (stepResult.doubleJumped) applyDoubleJumpStretch(this.player);
    else if (stepResult.jumped) applyJumpStretch(this.player);
    else if (stepResult.landed) applyLandingSquash(this.player);

    emitMovementEffects(this, stepResult);

    if (stepResult.collision.fellBelowWorld) {
      this.player.hp -= 1;
      this.comboCount = 0;
      this.comboResetTimer = 0;
      if (this.player.hp > 0) {
        respawnPlayerSafely(this.player, this.checkpoint, this.level.spawnX, this.level.spawnY, this.elapsedSeconds, this.bubbles, (x, y, c, n) => this.spawnBurst(x, y, c, n));
        this.observer?.onPlayerHurt?.();
        return;
      }
      this.player.hp = 0;
      this.isGameOver = true;
      this.lastFellIntoPit = true;
      const seed = Math.floor(this.elapsedSeconds + this.score + this.player.x);
      this.lastDeathTitle = FlatEarthSatire.pickPitFallTitle(seed);
      this.lastDeathMessage = FlatEarthSatire.pickPitFallQuote(seed);
      this.observer?.onGameOver?.();
      return;
    }

    if (this.player.slapTimer > 0) this.runTrackedSlapHits();
  }

  private checkSignposts(): void { runSignposts(this); }
  private checkHazardCollisions(): void { runHazardCollisions(this); }
  private checkEnemyBodyCollisions(): void { runEnemyBodyCollisions(this); }
  private hurtPlayer(pushLeft: boolean): void { runHurtPlayer(this, pushLeft); }
  private checkPortalExit(): void { runPortalExit(this); }
  triggerMicroShake(intensity: number, durationSeconds: number): void {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTimer = Math.max(this.shakeTimer, durationSeconds);
  }

  triggerHitstop(durationSeconds: number): void {
    this.hitstopTimer = Math.max(this.hitstopTimer, durationSeconds);
  }

  spawnBurst(cx: number, cy: number, colorArgb: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (i / Math.max(1, count)) * 6.283;
      const speed = 80 + Math.random() * 140;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 90,
        colorArgb,
        size: 5,
        life: 0.55,
        maxLife: 0.55,
        shape: ParticleShape.PIXEL_SQUARE,
        gravityFactor: 1.0,
        drag: 0,
        expandRate: 0,
      });
    }
  }

  hasAbility(type: SpecialAbilityType): boolean {
    return (this.activeAbilities.get(type) ?? 0) > 0;
  }

  isPortalUnlocked(): boolean {
    if (this.scoreBossEncounter.blocksPortal()) return false;
    if (this.level.isBonusBoss) {
      return this.enemies
        .filter((e) => isEnemyBoss(e.kind))
        .every((e) => e.convertedToFlatEarther);
    }
    return this.enemies.every((e) => e.convertedToFlatEarther);
  }

  computeStars(): number {
    return computeLevelStarsDetailed({
      isVictory: this.isVictory,
      hp: this.player.hp,
      collectedCoins: this.collectibles.filter((c) => c.collected).length,
      totalCoins: this.collectibles.length,
      enemiesSlapped: this.enemies.filter((e) => e.convertedToFlatEarther).length,
      totalEnemies: this.enemies.length,
      elapsedSeconds: this.elapsedSeconds,
      isBonusBoss: this.level.isBonusBoss,
    });
  }

  snapshot(): GameSnapshot { return buildGameSnapshot(this); }
}