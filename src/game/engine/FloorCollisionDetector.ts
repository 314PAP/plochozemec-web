import { Platform, PlatformType, PlayerState } from '../../types/game';

export interface FloorCollisionResult {
  onGround: boolean;
  landedOnPlatform: Platform | null;
  hitCeiling: boolean;
  hitWall: boolean;
  fellBelowWorld: boolean;
}

const FLOOR_LANDING_TOLERANCE = 14;
const MOVING_PLATFORM_STICK_TOLERANCE = 6;

export function overlapsRect(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function isPlatformSolidForPlayer(
  platform: Platform,
  passThroughObstacles: boolean
): boolean {
  if (platform.isFadedOut) return false;
  if (platform.type === PlatformType.WALL_OBSTACLE && passThroughObstacles) return false;
  return true;
}

export function resolveHorizontalCollision(
  player: PlayerState,
  platforms: Platform[],
  worldWidth: number,
  dt: number,
  passThroughObstacles = false
): boolean {
  let hitWall = false;
  const maxX = Math.max(0, worldWidth - player.width);
  player.x = Math.max(0, Math.min(maxX, player.x + player.vx * dt));

  for (const platform of platforms) {
    if (!isPlatformSolidForPlayer(platform, passThroughObstacles)) continue;
    if (
      overlapsRect(
        player.x,
        player.y,
        player.width,
        player.height,
        platform.x,
        platform.y,
        platform.width,
        platform.height
      )
    ) {
      if (player.vx > 0) {
        player.x = platform.x - player.width;
        player.vx = 0;
        hitWall = true;
      } else if (player.vx < 0) {
        player.x = platform.x + platform.width;
        player.vx = 0;
        hitWall = true;
      }
    }
  }
  return hitWall;
}

export function resolveVerticalFloorAndCeiling(
  player: PlayerState,
  platforms: Platform[],
  worldHeight: number,
  dt: number,
  passThroughObstacles = false,
  landingTolerance = FLOOR_LANDING_TOLERANCE
): FloorCollisionResult {
  const prevBottom = player.y + player.height;
  player.y += player.vy * dt;
  player.onGround = false;

  let landedPlatform: Platform | null = null;
  let hitCeiling = false;

  for (const platform of platforms) {
    if (!isPlatformSolidForPlayer(platform, passThroughObstacles)) continue;
    if (
      overlapsRect(
        player.x,
        player.y,
        player.width,
        player.height,
        platform.x,
        platform.y,
        platform.width,
        platform.height
      )
    ) {
      if (player.vy >= 0 && prevBottom <= platform.y + landingTolerance) {
        player.y = platform.y - player.height;
        player.vy = 0;
        player.onGround = true;
        landedPlatform = platform;
      } else if (player.vy < 0) {
        player.y = platform.y + platform.height;
        player.vy = 0;
        hitCeiling = true;
      }
    }
  }

  return {
    onGround: player.onGround,
    landedOnPlatform: landedPlatform,
    hitCeiling,
    hitWall: false,
    fellBelowWorld: player.y > worldHeight + 40,
  };
}

export function isStandingOnMovingPlatform(
  player: PlayerState,
  platformX: number,
  platformY: number,
  platformWidth: number
): boolean {
  return (
    player.onGround &&
    player.x + player.width > platformX &&
    player.x < platformX + platformWidth &&
    Math.abs(player.y + player.height - platformY) < MOVING_PLATFORM_STICK_TOLERANCE
  );
}
