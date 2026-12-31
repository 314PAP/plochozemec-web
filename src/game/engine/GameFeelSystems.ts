import { PlayerState } from '../../types/game';

const SQUASH_RECOVERY_RATE = 11.5;
const CAMERA_BASE_FOLLOW_RATE = 8.5;
const CAMERA_LEAD_TRANSITION_RATE = 4.2;
const CAMERA_LEAD_FACTOR = 0.13;

export function applyJumpStretch(player: PlayerState): void {
  player.squashX = 0.78;
  player.squashY = 1.24;
}

export function applyDoubleJumpStretch(player: PlayerState): void {
  player.squashX = 0.75;
  player.squashY = 1.27;
}

export function applyBounceStretch(player: PlayerState): void {
  player.squashX = 0.68;
  player.squashY = 1.35;
}

export function applyLandingSquash(player: PlayerState): void {
  player.squashX = 1.26;
  player.squashY = 0.76;
}

export function applySlapLunge(player: PlayerState): void {
  player.squashX = 1.15;
  player.squashY = 0.9;
}

export function updateSquashAndStretch(player: PlayerState, dt: number): void {
  const alpha = Math.min(1, dt * SQUASH_RECOVERY_RATE);
  player.squashX += (1 - player.squashX) * alpha;
  player.squashY += (1 - player.squashY) * alpha;
  if (Math.abs(player.squashX - 1) < 0.005) player.squashX = 1;
  if (Math.abs(player.squashY - 1) < 0.005) player.squashY = 1;
}

export function stepDirectionalCamera(
  player: PlayerState,
  currentCameraX: number,
  currentLeadX: number,
  viewportWidth: number,
  worldWidth: number,
  dt: number
): { cameraX: number; leadOffsetX: number } {
  const maxLead = viewportWidth * CAMERA_LEAD_FACTOR;
  const desiredLead = player.facingRight ? maxLead : -maxLead;
  const nextLead =
    currentLeadX + (desiredLead - currentLeadX) * Math.min(1, dt * CAMERA_LEAD_TRANSITION_RATE);

  const centerAnchor = player.x + player.width * 0.5 - viewportWidth * 0.5 + nextLead;
  const maxCameraX = Math.max(0, worldWidth - viewportWidth);
  const targetCam = Math.max(0, Math.min(maxCameraX, centerAnchor));
  const nextCam = Math.max(
    0,
    Math.min(
      maxCameraX,
      currentCameraX + (targetCam - currentCameraX) * Math.min(1, dt * CAMERA_BASE_FOLLOW_RATE)
    )
  );

  return {
    cameraX: nextCam,
    leadOffsetX: nextLead,
  };
}
