import { LevelDefinition, PlatformType, PlayerState } from '../../types/game';
import { DominikQuips } from './dominikQuips';

export interface CheckpointState {
  hasCheckpoint: boolean;
  x: number;
  y: number;
  reached: boolean;
}

export function computeLevelCheckpoint(level: LevelDefinition): CheckpointState {
  if (level.isBonusBoss || level.worldWidth < 900) {
    return { hasCheckpoint: false, x: level.spawnX, y: level.spawnY, reached: false };
  }
  const targetX = level.worldWidth * 0.5;
  const candidates = level.platforms.filter(
    (p) => p.type === PlatformType.SOLID && p.width >= 90 && p.x > level.spawnX + 160 && p.x < level.portalX - 160
  );
  if (candidates.length === 0) {
    return { hasCheckpoint: false, x: level.spawnX, y: level.spawnY, reached: false };
  }
  let best = candidates[0];
  let bestDist = Math.abs(best.x + best.width * 0.5 - targetX);
  for (const p of candidates) {
    const dist = Math.abs(p.x + p.width * 0.5 - targetX);
    if (dist < bestDist) {
      bestDist = dist;
      best = p;
    }
  }
  return {
    hasCheckpoint: true,
    x: best.x + best.width * 0.5,
    y: best.y,
    reached: false,
  };
}

export function checkAndActivateCheckpoint(
  player: PlayerState,
  cp: CheckpointState,
  elapsedSeconds: number,
  bubbles: { id: string; x: number; y: number; text: string; accentColorArgb: number; remainingSeconds: number }[],
  spawnBurst: (cx: number, cy: number, colorArgb: number, count: number) => void
): boolean {
  if (!cp.hasCheckpoint || cp.reached) return false;
  const px = player.x + player.width * 0.5;
  const py = player.y + player.height;
  if (Math.abs(px - cp.x) <= 44 && Math.abs(py - cp.y) <= 72) {
    cp.reached = true;
    spawnBurst(cp.x, cp.y - 36, 0xff39e75f, 14);
    spawnBurst(cp.x, cp.y - 44, 0xffffd600, 10);
    bubbles.push({
      id: `cp_tag_${Math.round(elapsedSeconds * 10)}`,
      x: cp.x,
      y: cp.y - 72,
      text: 'CHECKPOINT',
      accentColorArgb: 0xff39e75f,
      remainingSeconds: 1.5,
    });
    bubbles.push({
      id: `cp_${Math.round(elapsedSeconds * 10)}`,
      x: cp.x,
      y: cp.y - 54,
      text: DominikQuips.checkpoint(elapsedSeconds * 7),
      accentColorArgb: 0xff39e75f,
      remainingSeconds: 2.6,
    });
    return true;
  }
  return false;
}

export function respawnPlayerSafely(
  player: PlayerState,
  cp: CheckpointState,
  spawnX: number,
  spawnY: number,
  elapsedSeconds: number,
  bubbles: { id: string; x: number; y: number; text: string; accentColorArgb: number; remainingSeconds: number }[],
  spawnBurst: (cx: number, cy: number, colorArgb: number, count: number) => void
): void {
  const rx = cp.reached ? cp.x - player.width * 0.5 : spawnX;
  const ry = cp.reached ? cp.y - player.height - 16 : spawnY - 8;
  player.x = rx;
  player.y = ry;
  player.vx = 0;
  player.vy = -120;
  player.onGround = false;
  player.invulnerableTimer = 1.9;
  player.airJumpsRemaining = player.maxAirJumps;
  spawnBurst(rx + player.width * 0.5, ry + player.height * 0.5, 0xff00e5ff, 12);
  bubbles.push({
    id: `respawn_${Math.round(elapsedSeconds * 10)}`,
    x: rx + player.width * 0.5,
    y: ry - 14,
    text: DominikQuips.respawn(elapsedSeconds * 11),
    accentColorArgb: 0xff00e5ff,
    remainingSeconds: 2.4,
  });
}
