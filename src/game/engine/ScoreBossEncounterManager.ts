import {
  EnemyEntity,
  EnemyKind,
  isEnemyBoss,
  LevelDefinition,
  Particle,
  PlayerState,
} from '../../types/game';
import { emitSwatterImpact } from './ParticleEmitter';

export enum BossEncounterState {
  DISABLED = 'DISABLED',
  WAITING_FOR_ARENA = 'WAITING_FOR_ARENA',
  ARENA_READY = 'ARENA_READY',
  SPAWN_WARNING = 'SPAWN_WARNING',
  ACTIVE_BOSS = 'ACTIVE_BOSS',
  DEFEATED = 'DEFEATED',
}

export type ScoreBossEvent =
  | { type: 'arena_ready'; arenaX: number }
  | { type: 'warning'; triggerScore: number }
  | { type: 'spawned'; boss: EnemyEntity }
  | { type: 'defeated' };

// Kept for backward-compatible constructor signatures; boss now triggers strictly in the final arena
export const DEFAULT_SCORE_BOSS_THRESHOLD = 850;
const WARNING_DURATION_SECONDS = 1.6;
const BASE_BOSS_HP = 5;

export class ScoreBossEncounterManager {
  state: BossEncounterState = BossEncounterState.WAITING_FOR_ARENA;
  warningTimer = 0;
  spawnedBossId: string | null = null;
  arenaTriggerX = 0;
  readonly triggerScoreThreshold: number;

  constructor(triggerScoreThreshold = DEFAULT_SCORE_BOSS_THRESHOLD) {
    this.triggerScoreThreshold = triggerScoreThreshold;
  }

  reset(level: LevelDefinition): void {
    this.warningTimer = 0;
    this.spawnedBossId = null;
    // Place the final boss arena strictly in the last stretch right before the portal
    this.arenaTriggerX = Math.max(
      level.spawnX + 420,
      Math.min(level.portalX - 380, level.worldWidth - 620)
    );
    if (level.isBonusBoss || level.enemies.length === 0) {
      this.state = BossEncounterState.DISABLED;
    } else {
      this.state = BossEncounterState.WAITING_FOR_ARENA;
    }
  }

  blocksPortal(): boolean {
    return (
      this.state === BossEncounterState.WAITING_FOR_ARENA ||
      this.state === BossEncounterState.ARENA_READY ||
      this.state === BossEncounterState.SPAWN_WARNING ||
      this.state === BossEncounterState.ACTIVE_BOSS
    );
  }

  update(
    _score: number,
    dt: number,
    player: PlayerState,
    level: LevelDefinition,
    enemies: EnemyEntity[],
    particles: Particle[]
  ): ScoreBossEvent | null {
    switch (this.state) {
      case BossEncounterState.DISABLED:
      case BossEncounterState.DEFEATED:
        return null;

      case BossEncounterState.WAITING_FOR_ARENA: {
        const regularEnemies = enemies.filter((e) => !isEnemyBoss(e.kind));
        const allCleared =
          regularEnemies.length > 0 && regularEnemies.every((e) => e.convertedToFlatEarther);
        if (allCleared) {
          this.state = BossEncounterState.ARENA_READY;
          return { type: 'arena_ready', arenaX: this.arenaTriggerX };
        }
        return null;
      }

      case BossEncounterState.ARENA_READY: {
        const playerFrontX = player.x + player.width;
        if (playerFrontX >= this.arenaTriggerX) {
          this.state = BossEncounterState.SPAWN_WARNING;
          this.warningTimer = WARNING_DURATION_SECONDS;
          return { type: 'warning', triggerScore: this.triggerScoreThreshold };
        }
        return null;
      }

      case BossEncounterState.SPAWN_WARNING:
        this.warningTimer = Math.max(0, this.warningTimer - dt);
        if (this.warningTimer <= 0) {
          const boss = this.createFinalArenaBoss(player, level);
          this.spawnedBossId = boss.id;
          enemies.push(boss);
          emitSwatterImpact(
            boss.x + boss.width * 0.5,
            boss.y + boss.height * 0.5,
            0xffff6d00,
            24,
            true,
            particles
          );
          this.state = BossEncounterState.ACTIVE_BOSS;
          return { type: 'spawned', boss };
        }
        return null;

      case BossEncounterState.ACTIVE_BOSS: {
        const boss = enemies.find((e) => e.id === this.spawnedBossId);
        if (boss && boss.convertedToFlatEarther) {
          this.state = BossEncounterState.DEFEATED;
          return { type: 'defeated' };
        }
        return null;
      }
    }
  }

  private createFinalArenaBoss(player: PlayerState, level: LevelDefinition): EnemyEntity {
    const bossWidth = 72;
    const bossHeight = 76;
    const minArenaX = Math.max(60, this.arenaTriggerX - 40);
    const maxArenaX = Math.max(minArenaX + 120, level.portalX - bossWidth - 36);
    const spawnX = Math.max(
      minArenaX,
      Math.min(maxArenaX, level.portalX - bossWidth - 96)
    );
    const patrolMin = Math.max(minArenaX, level.portalX - 460);
    const patrolMax = Math.min(level.worldWidth - 30, level.portalX + 24);
    const baseY = Math.max(
      125,
      Math.min(level.worldHeight - bossHeight - 92, Math.min(player.y - 34, level.portalY - 12))
    );
    const bossHp = level.difficultyTier >= 10 ? BASE_BOSS_HP + 1 : BASE_BOSS_HP;

    return {
      id: `score_boss_${level.id}`,
      kind: EnemyKind.BOSS_SCORE_GLOBER,
      x: spawnX,
      y: baseY,
      width: bossWidth,
      height: bossHeight,
      vx: -130,
      vy: 0,
      patrolMinX: patrolMin,
      patrolMaxX: patrolMax,
      originY: baseY,
      hp: bossHp,
      maxHp: bossHp,
      facingRight: false,
      convertedToFlatEarther: false,
      stateTimer: 0,
      attackCooldown: 0,
      hurtFlashTimer: 0,
      shieldActive: false,
      shieldCharges: 0,
      vulnerableTimer: 0,
      isTelegraphingCharge: false,
      isCharging: false,
      stunnedTimer: 0,
      bossPhase: 1,
      patternCounter: 0,
      tauntTimer: 0,
    };
  }
}
