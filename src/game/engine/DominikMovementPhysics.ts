import { Platform, PlatformType, PlayerActionState, PlayerState } from '../../types/game';
import {
  FloorCollisionResult,
  resolveHorizontalCollision,
  resolveVerticalFloorAndCeiling,
} from './FloorCollisionDetector';
import { WorldPhysicsStrategy } from './WorldPhysics';

export interface DominikPhysicsStepResult {
  jumped: boolean;
  collision: FloorCollisionResult;
  doubleJumped: boolean;
  landed: boolean;
  bounced: boolean;
}

export const MAX_FALL_SPEED = 820;
export const COYOTE_TIME_SECONDS = 0.11;
export const JUMP_BUFFER_SECONDS = 0.12;
export const JUMP_CUTOFF_THRESHOLD = -180;
export const JUMP_CUTOFF_FACTOR = 0.55;

export function applyJumpCutoff(player: PlayerState): void {
  if (player.vy < JUMP_CUTOFF_THRESHOLD) {
    player.vy *= JUMP_CUTOFF_FACTOR;
  }
}

export function stepDominikMovement(
  player: PlayerState,
  moveDirection: number,
  physics: WorldPhysicsStrategy,
  platforms: Platform[],
  worldWidth: number,
  worldHeight: number,
  dt: number,
  passThroughObstacles = false,
  hasTeaBoost = false
): DominikPhysicsStepResult {
  const wasOnGround = player.onGround;
  player.animTimer += dt;
  const clampedDir = Math.max(-1, Math.min(1, moveDirection));
  const teaMultiplier = hasTeaBoost ? 1.45 : 1.0;

  // 1. Horizontal movement with snappy turn-around boost
  if (clampedDir !== 0) {
    player.facingRight = clampedDir > 0;
    const turningAround = player.vx !== 0 && Math.sign(player.vx) !== clampedDir;
    const turnBoost = turningAround ? 1.75 : 1.0;
    player.vx += clampedDir * physics.runAcceleration * teaMultiplier * turnBoost * dt;
    const maxSpd = physics.maxRunSpeed * teaMultiplier;
    player.vx = Math.max(-maxSpd, Math.min(maxSpd, player.vx));
  } else {
    const friction = player.onGround ? physics.groundFriction : physics.groundFriction * 0.48;
    if (Math.abs(player.vx) <= friction * dt) {
      player.vx = 0;
    } else {
      player.vx -= Math.sign(player.vx) * friction * dt;
    }
  }

  // 2. Coyote time, jump buffer, double jump
  if (player.onGround) {
    player.coyoteTimer = COYOTE_TIME_SECONDS;
    player.airJumpsRemaining = player.maxAirJumps;
  } else {
    player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
  }

  let jumped = false;
  let doubleJumped = false;
  if (player.jumpBufferTimer > 0 && player.coyoteTimer > 0) {
    player.vy = physics.jumpVelocity;
    player.onGround = false;
    player.coyoteTimer = 0;
    player.jumpBufferTimer = 0;
    player.doubleJumpRequested = false;
    jumped = true;
  } else if (
    player.doubleJumpRequested &&
    !player.onGround &&
    player.coyoteTimer <= 0 &&
    player.airJumpsRemaining > 0
  ) {
    player.vy = physics.jumpVelocity * 0.92;
    player.airJumpsRemaining -= 1;
    player.jumpBufferTimer = 0;
    player.doubleJumpRequested = false;
    doubleJumped = true;
  } else {
    player.doubleJumpRequested = false;
  }

  // 3. Vertical gravity with subtle apex hang-time
  const apexFactor = !player.onGround && Math.abs(player.vy) < 95 ? 0.72 : 1.0;
  player.vy = Math.min(MAX_FALL_SPEED, player.vy + physics.densityAcceleration * apexFactor * dt);

  // 4. Platform/world collisions
  const hitWall = resolveHorizontalCollision(
    player,
    platforms,
    worldWidth,
    dt,
    passThroughObstacles
  );
  const collision = resolveVerticalFloorAndCeiling(
    player,
    platforms,
    worldHeight,
    dt,
    passThroughObstacles
  );
  collision.hitWall = hitWall;

  let bounced = false;
  let landed = false;
  if (collision.onGround && collision.landedOnPlatform?.type === PlatformType.BOUNCE_PAD) {
    player.vy = physics.jumpVelocity * 1.48;
    player.onGround = false;
    player.coyoteTimer = 0;
    player.airJumpsRemaining = player.maxAirJumps;
    bounced = true;
  } else if (collision.onGround) {
    player.airJumpsRemaining = player.maxAirJumps;
    if (!wasOnGround) {
      landed = true;
    }
  }

  // 5. Animation state
  if (player.invulnerableTimer > 0.7) {
    player.actionState = PlayerActionState.HURT;
  } else if (player.slapTimer > 0) {
    player.actionState = PlayerActionState.SLAPPING;
  } else if (!player.onGround) {
    player.actionState = PlayerActionState.JUMPING;
  } else if (Math.abs(player.vx) > 20) {
    player.actionState = PlayerActionState.RUNNING;
  } else {
    player.actionState = PlayerActionState.IDLE;
  }

  return {
    jumped,
    collision,
    doubleJumped,
    landed,
    bounced,
  };
}
