import { GameLocale, localizedBossTitle } from "../../i18n/locale";
import { LevelDefinition, PlayerState, PlayerActionState, Platform, Hazard, Signpost, Collectible, Projectile, SpecialAbilityType, EnemyEntity } from "../../types/game";
import { FlatEarthSatire } from "./FlatEarthSatire";
import { overlapsRect } from "./FloorCollisionDetector";
import { getLocalizedLevelIntro, getLocalizedLevelTitle, getLocalizedSignMessage, getLocalizedSignTitle } from "./levels/levelLocalizationsEn";
import { resolvePhysicsStrategy } from "./WorldPhysics";
import { WeatherType } from "../../types/game";
import { emitShieldBlock } from "./ParticleEmitter";
import { detectDominikEnemyCollision, detectHazardCollision, isPortalReached } from "./PhysicsManager2D";
import { BossEncounterState, ScoreBossEncounterManager } from "./ScoreBossEncounterManager";
import { BannerState } from "./GameCombatSystems";

export interface EngineHelperHost {
  level: LevelDefinition; player: PlayerState; hazards: LevelDefinition["hazards"];
  signposts: LevelDefinition["signposts"]; enemies: EnemyEntity[]; particles: any[]; bubbles: any[];
  activeAbilities: Map<SpecialAbilityType, number>; scoreBossEncounter: ScoreBossEncounterManager;
  shownSignpostIds: Set<string>; elapsedSeconds: number; score: number; comboCount: number; comboResetTimer: number;
  shakeTimer: number; shakeIntensity: number; bannerMessage: BannerState | null;
  isPaused: boolean; isVictory: boolean; isGameOver: boolean; lastFellIntoPit: boolean;
  lastDeathTitle: string; lastDeathMessage: string;
  observer: any;
  hasAbility: (t: SpecialAbilityType) => boolean;
  isPortalUnlocked: () => boolean;
  triggerMicroShake: (i: number, d: number) => void;
  triggerHitstop: (d: number) => void;
  spawnBurst: (cx: number, cy: number, col: number, count: number) => void;
}

export function runScoreBossEncounter(host: EngineHelperHost, dt: number): void {
    const event = host.scoreBossEncounter.update(
      host.score,
      dt,
      host.player,
      host.level,
      host.enemies,
      host.particles
    );
    if (!event) return;

    if (event.type === 'arena_ready') {
      host.observer?.onPortalUnlocked?.();
      host.bannerMessage = {
        title: GameLocale.tr('BOSS ARÉNA PŘIPRAVENA!', 'BOSS ARENA READY!'),
        body: GameLocale.tr(
          'Všichni běžní globeři jsou obráceni! Dojdi až na konec úrovně k bráně Boss arény před portálem.',
          'All regular globers are enlightened! Head to the Boss Arena gate at the end of the stage before the portal.'
        ),
        accentHex: 0xffffb703,
        remainingSeconds: 6.5,
      };
    } else if (event.type === 'warning') {
      host.triggerMicroShake(3.8, 0.28);
      host.observer?.onBossWarning?.();
      host.bannerMessage = {
        title: GameLocale.tr('BOSS ARÉNA — FINÁLE ÚROVNĚ!', 'BOSS ARENA — STAGE FINALE!'),
        body: GameLocale.tr(
          'Připrav plácačku! Přilétá závěrečný Arciglober — po jeho porážce se otevře portál!',
          'Ready your swatter! The final Arch-Glober arrives — defeat it to unlock the portal!'
        ),
        accentHex: 0xffff6d00,
        remainingSeconds: 5.5,
      };
    } else if (event.type === 'spawned') {
      host.triggerMicroShake(6.5, 0.22);
      host.observer?.onBossEncounterStarted?.();
      host.bannerMessage = {
        title: `${localizedBossTitle(event.boss.kind).toUpperCase()} (${event.boss.hp} HP)`,
        body: GameLocale.tr(
          `Finální souboj! Rychlé nálety i skoky — zasáhni ho ${event.boss.hp}× plácačkou!`,
          `Final duel! Fast swoops and jumps — hit it ${event.boss.hp}× with your swatter!`
        ),
        accentHex: 0xffff3d57,
        remainingSeconds: 5.5,
      };
      host.bubbles.push({
        id: `sboss_spawn_${host.elapsedSeconds}`,
        x: event.boss.x + event.boss.width * 0.5,
        y: event.boss.y - 16,
        text: GameLocale.tr('TUDY K PORTÁLU NEPROJDEŠ!', 'YOU SHALL NOT PASS TO THE PORTAL!'),
        remainingSeconds: 4.5,
        accentColorArgb: 0xffff6d00,
      });
    } else if (event.type === 'defeated') {
      host.bannerMessage = {
        title: GameLocale.tr('VÍTĚZSTVÍ V ARÉNĚ!', 'ARENA CLEARED!'),
        body: GameLocale.tr(
          'Boss je přesvědčen! Portál je otevřený — skoč dovnitř a dokonči úroveň!',
          'The boss is enlightened! The portal is now open — jump in to finish the stage!'
        ),
        accentHex: 0xff39e75f,
        remainingSeconds: 5.5,
      };
    }
}

export function runTimers(host: EngineHelperHost, dt: number): void {
    if (host.player.slapTimer > 0) host.player.slapTimer = Math.max(0, host.player.slapTimer - dt);
    if (host.player.slapCooldown > 0)
      host.player.slapCooldown = Math.max(0, host.player.slapCooldown - dt);
    if (host.player.invulnerableTimer > 0)
      host.player.invulnerableTimer = Math.max(0, host.player.invulnerableTimer - dt);
    if (host.player.jumpBufferTimer > 0)
      host.player.jumpBufferTimer = Math.max(0, host.player.jumpBufferTimer - dt);
    if (host.shakeTimer > 0) {
      host.shakeTimer = Math.max(0, host.shakeTimer - dt);
      if (host.shakeTimer === 0) host.shakeIntensity = 0;
    }
    if (host.comboResetTimer > 0) {
      host.comboResetTimer = Math.max(0, host.comboResetTimer - dt);
      if (host.comboResetTimer === 0) host.comboCount = 0;
    }
    if (host.bannerMessage) {
      const nextRem = host.bannerMessage.remainingSeconds - dt;
      host.bannerMessage =
        nextRem > 0 ? { ...host.bannerMessage, remainingSeconds: nextRem } : null;
    }

    const expired: SpecialAbilityType[] = [];
    for (const [type, rem] of host.activeAbilities.entries()) {
      const updated = rem - dt;
      if (updated <= 0) expired.push(type);
      else host.activeAbilities.set(type, updated);
    }
    for (const type of expired) {
      host.activeAbilities.delete(type);
    }
}

export function runSignposts(host: EngineHelperHost): void {
    for (const sign of host.signposts) {
      if (host.shownSignpostIds.has(sign.id)) continue;
      if (
        overlapsRect(
          host.player.x,
          host.player.y,
          host.player.width,
          host.player.height,
          sign.x,
          sign.y,
          34,
          44
        )
      ) {
        host.shownSignpostIds.add(sign.id);
        sign.triggered = true;
        const sTitle = getLocalizedSignTitle(sign);
        const sBody = getLocalizedSignMessage(sign);
        host.bannerMessage = {
          title: sTitle,
          body: sBody,
          accentHex: 0xff4cc9f0,
          remainingSeconds: Math.max(4.5, 3.5 + (sTitle.length + sBody.length) * 0.07),
        };
      }
    }
}

export function runHazardCollisions(host: EngineHelperHost): void {
  const hit = detectHazardCollision(host.player, host.hazards, host.hasAbility(SpecialAbilityType.CURVED_ATTACK));
  if (hit) runHurtPlayer(host, hit.pushLeft);
}

export function runEnemyBodyCollisions(host: EngineHelperHost): void {
  const hit = detectDominikEnemyCollision(host.player, host.enemies);
  if (hit) runHurtPlayer(host, hit.pushLeft);
}

export function runHurtPlayer(host: EngineHelperHost, pushLeft: boolean): void {
    if (host.player.invulnerableTimer > 0 || host.isPaused || host.isVictory || host.isGameOver) {
      return;
    }

    if (host.player.domeShieldCharges > 0) {
      host.player.domeShieldCharges -= 1;
      host.player.invulnerableTimer = 1.0;
      host.player.vy = -210;
      host.player.vx = pushLeft ? -160 : 160;
      emitShieldBlock(
        host.player.x + host.player.width * 0.5,
        host.player.y + host.player.height * 0.5,
        host.particles
      );
      host.bubbles.push({
        id: `shld_${host.elapsedSeconds}`,
        x: host.player.x + host.player.width * 0.5,
        y: host.player.y - 12,
        text: GameLocale.tr('DEŠTNÍK KOPULE! ODRAZENO!', 'DOME SHIELD! BLOCKED!'),
        remainingSeconds: 1.3,
        accentColorArgb: 0xff00e5ff,
      });
      host.triggerMicroShake(3.5, 0.1);
      host.observer?.onShieldBlock?.();
      return;
    }

    host.player.hp -= 1;
    host.player.invulnerableTimer = 1.25;
    host.player.vy = -290;
    host.player.vx = pushLeft ? -210 : 210;
    host.comboCount = 0;
    host.comboResetTimer = 0;
    host.triggerMicroShake(5.0, 0.16);
    host.triggerHitstop(0.055);
    host.spawnBurst(
      host.player.x + host.player.width * 0.5,
      host.player.y + host.player.height * 0.5,
      0xffff3d57,
      12
    );
    host.observer?.onPlayerHurt?.();

    if (host.player.hp <= 0) {
      host.player.hp = 0;
      host.isGameOver = true;
      host.lastFellIntoPit = false;
      const seed = Math.floor(host.elapsedSeconds + host.score + host.player.x);
      host.lastDeathTitle = FlatEarthSatire.pickDefeatTitle(seed);
      host.lastDeathMessage = FlatEarthSatire.pickDefeatQuote(seed);
      host.observer?.onGameOver?.();
    }
}

export function runPortalExit(host: EngineHelperHost): void {
    if (!host.isPortalUnlocked()) return;
    if (isPortalReached(host.player, host.level.portalX, host.level.portalY)) {
      host.isVictory = true;
      const timeBonus = Math.max(0, (90 - Math.floor(host.elapsedSeconds)) * 15);
      const hpBonus = host.player.hp * 250;
      host.score += timeBonus + hpBonus;
      const savedCount = host.enemies.filter((e) => e.convertedToFlatEarther).length;
      host.observer?.onLevelVictory?.(host.score, savedCount, host.level.isBonusBoss);
    }
  }
export function createInitialPlayer(level: LevelDefinition): PlayerState {
  return {
    x: level.spawnX,
    y: level.spawnY,
    width: 34,
    height: 44,
    vx: 0,
    vy: 0,
    facingRight: true,
    onGround: false,
    hp: 3,
    maxHp: 3,
    domeShieldCharges: 0,
    invulnerableTimer: 0,
    slapTimer: 0,
    slapCooldown: 0,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    doubleJumpRequested: false,
    airJumpsRemaining: 1,
    maxAirJumps: 1,
    squashX: 1,
    squashY: 1,
    actionState: PlayerActionState.IDLE,
    animTimer: 0,
  };
}


export function applyLoadLevel(host: any, newLevel: LevelDefinition): void {
    host.level = newLevel;
    host.physics = resolvePhysicsStrategy(newLevel.physicsKind);
    host.player = createInitialPlayer(newLevel);
    host.platforms = newLevel.platforms.map((p) => ({ ...p }));
    host.hazards = newLevel.hazards.map((h) => ({ ...h }));
    host.signposts = newLevel.signposts.map((s) => ({ ...s }));
    host.collectibles = newLevel.collectibles.map((c) => ({ ...c }));
    host.enemies = newLevel.enemies.map((e) => ({ ...e }));
    host.projectiles = [];
    host.particles = [];
    host.bubbles = [];
    host.activeAbilities.clear();
    host.shownSignpostIds.clear();
    host.nextGloberTauntTime = 2.4;
    host.lastFellIntoPit = false;
    host.lastDeathTitle = '';
    host.lastDeathMessage = '';
    host.moveDirection = 0;
    host.jumpHeld = false;
    host.isPaused = false;
    host.isVictory = false;
    host.isGameOver = false;
    host.score = 0;
    host.comboCount = 0;
    host.comboResetTimer = 0;
    host.elapsedSeconds = 0;
    host.cameraX = 0;
    host.cameraLeadX = 0;
    host.hitstopTimer = 0;
    host.shakeTimer = 0;
    host.shakeIntensity = 0;
    host.reflectedInRun = 0;
    host.parriedInRun = 0;
    host.bannerMessage = {
      title: getLocalizedLevelTitle(newLevel),
      body: getLocalizedLevelIntro(newLevel),
      accentHex: 0xff00e5ff,
      remainingSeconds: 4.2,
    };
    host.scoreBossEncounter.reset(newLevel);
    host.portalPreviouslyUnlocked = host.isPortalUnlocked();
    host.weatherManager.forceWeather(WeatherType.CLEAR, 0);
  }
