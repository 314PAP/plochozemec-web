import {
  EnemyEntity,
  EnemyKind,
  LevelDefinition,
  Particle,
  PlayerState,
} from '../../types/game';
import { emitSwatterImpact } from './ParticleEmitter';

export enum BossEncounterState {
  DISABLED = 'DISABLED',
  WAITING_FOR_SCORE = 'WAITING_FOR_SCORE',
  SPAWN_WARNING = 'SPAWN_WARNING',
  ACTIVE_BOSS = 'ACTIVE_BOSS',
  DEFEATED = 'DEFEATED',
}

export type ScoreBossEvent =
  | { type: 'warning'; triggerScore: number }
  | { type: 'spawned'; boss: EnemyEntity }
  | { type: 'defeated' };

export const DEFAULT_SCORE_BOSS_THRESHOLD = 850;
const WARNING_DURATION_SECONDS = 1.15;
const BASE_BOSS_HP = 5;

export class ScoreBossEncounterManager {
  state: BossEncounterState = BossEncounterState.WAITING_FOR_SCORE;
  warningTimer = 0;
  spawnedBossId: string | null = null;
  readonly triggerScoreThreshold: number;

  constructor(triggerScoreThreshold = DEFAULT_SCORE_BOSS_THRESHOLD) {
    this.triggerScoreThreshold = triggerScoreThreshold;
  }

  reset(level: LevelDefinition): void {
    this.warningTimer = 0;
    this.spawnedBossId = null;
    if (level.isBonusBoss || level.enemies.length === 0) {
      this.state = BossEncounterState.DISABLED;
    } else {
      this.state = BossEncounterState.WAITING_FOR_SCORE;
    }
  }

  blocksPortal(): boolean {
    return (
      this.state === BossEncounterState.SPAWN_WARNING ||
      this.state === BossEncounterState.ACTIVE_BOSS
    );
  }

  update(
    score: number,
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

      case BossEncounterState.WAITING_FOR_SCORE:
        if (score >= this.triggerScoreThreshold) {
          this.state = BossEncounterState.SPAWN_WARNING;
          this.warningTimer = WARNING_DURATION_SECONDS;
          return { type: 'warning', triggerScore: this.triggerScoreThreshold };
        }
        return null;

      case BossEncounterState.SPAWN_WARNING:
        this.warningTimer = Math.max(0, this.warningTimer - dt);
        if (this.warningTimer <= 0) {
          const boss = this.createGloberBoss(player, level);
          this.spawnedBossId = boss.id;
          enemies.push(boss);
          emitSwatterImpact(
            boss.x + boss.width * 0.5,
            boss.y + boss.height * 0.5,
            0xffff6d00,
            20,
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

  private createGloberBoss(player: PlayerState, level: LevelDefinition): EnemyEntity {
    const bossWidth = 64;
    const bossHeight = 68;
    const minArenaX = 40;
    const maxArenaX = Math.max(minArenaX + 120, level.worldWidth - bossWidth - 40);
    const spawnRight = player.x + 185 <= maxArenaX;
    const spawnX = Math.max(
      minArenaX,
      Math.min(maxArenaX, spawnRight ? player.x + 150 : player.x - 170)
    );
    const patrolHalfSpan = 220;
    const patrolMin = Math.max(minArenaX, spawnX - patrolHalfSpan);
    const patrolMax = Math.min(level.worldWidth - 20, spawnX + bossWidth + patrolHalfSpan);
    const baseY = Math.max(
      130,
      Math.min(level.worldHeight - bossHeight - 95, player.y - 36)
    );
    const bossHp = level.difficultyTier >= 10 ? BASE_BOSS_HP + 1 : BASE_BOSS_HP;

    return {
      id: `score_boss_${level.id}`,
      kind: EnemyKind.BOSS_SCORE_GLOBER,
      x: spawnX,
      y: baseY,
      width: bossWidth,
      height: bossHeight,
      vx: spawnRight ? -135 : 135,
      vy: 0,
      patrolMinX: patrolMin,
      patrolMaxX: patrolMax,
      originY: baseY,
      hp: bossHp,
      maxHp: bossHp,
      facingRight: !spawnRight,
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
