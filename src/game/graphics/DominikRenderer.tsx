import React, { useEffect, useRef } from 'react';
import {
  ActiveAbilityState,
  DominikSkin,
  Platform,
  PlayerActionState,
  PlayerState,
  SpecialAbilityType,
} from '../../types/game';
import { getDominikFrame, getSwatterFrame } from './PixelArtSprites';
import { drawSkinVisualFlair } from "./DominikSkinFlair";
import { drawDominikFaceExpression, drawSwatterMotionTrail } from "./characterExpressiveness";

function resolveDominikFrameIndex(player: PlayerState): number {
  if (player.actionState === PlayerActionState.HURT) {
    return Math.floor(player.animTimer * 10) % 2 === 0 ? 4 : 0;
  }
  if (player.slapTimer > 0) return 5;
  if (!player.onGround) return 4;
  if (player.actionState === PlayerActionState.RUNNING) {
    return Math.floor(player.animTimer * 10) % 2 === 0 ? 2 : 3;
  }
  return Math.floor(player.animTimer * 2.6) % 2 === 0 ? 0 : 1;
}

function resolveSwatterFrameIndex(player: PlayerState): number {
  if (player.slapTimer <= 0) return 0;
  const elapsed = Math.max(0, 0.22 - player.slapTimer);
  const idx = Math.floor(elapsed * 18);
  return 1 + Math.min(2, idx);
}

export function drawDominik(
  ctx: CanvasRenderingContext2D,
  player: PlayerState,
  camX: number,
  scale: number,
  elapsedSeconds: number,
  selectedSkin: DominikSkin = DominikSkin.CLASSIC,
  activeAbilities: ActiveAbilityState[] = [],
  platforms: Platform[] = []
): void {
  const sx = Math.round((player.x - camX) * scale);
  const sy = Math.round(player.y * scale);
  const sw = Math.max(1, Math.round(player.width * scale));
  const sh = Math.max(1, Math.round(player.height * scale));
  const cx = sx + sw * 0.5;
  const cy = sy + sh * 0.5;

  // Dynamic contact shadow
  const feetX = player.x + player.width * 0.5;
  const feetY = player.y + player.height;
  let groundY: number | null = platforms.length === 0 ? feetY : null;
  if (platforms.length > 0) {
    for (const p of platforms) {
      if (
        !p.isFadedOut &&
        feetX >= p.x - 4 &&
        feetX <= p.x + p.width + 4 &&
        p.y >= feetY - 6 &&
        (groundY === null || p.y < groundY)
      ) {
        groundY = p.y;
      }
    }
  }
  if (groundY !== null) {
    const dropDist = Math.max(0, groundY - feetY);
    const heightFactor = Math.max(0.22, Math.min(1, 1 - dropDist / 160));
    const shadowW = sw * 0.78 * heightFactor;
    const shadowH = Math.max(2, 6.5 * scale * heightFactor);
    const shadowTop = groundY * scale - shadowH * 0.55;
    ctx.save();
    ctx.fillStyle = `rgba(3, 7, 18, ${(0.48 * heightFactor).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(cx, shadowTop + shadowH * 0.5, shadowW * 0.5, shadowH * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawSkinVisualFlair(ctx, selectedSkin, sx, sy, sw, sh, scale, elapsedSeconds);

  const hasShock = activeAbilities.some((a) => a.type === SpecialAbilityType.GRAVITY_SHOCK);
  const hasCurved = activeAbilities.some((a) => a.type === SpecialAbilityType.CURVED_ATTACK);
  const hasTea = activeAbilities.some((a) => a.type === SpecialAbilityType.FLAT_TEA_BOOST);
  const hasTurbo = activeAbilities.some((a) => a.type === SpecialAbilityType.TURBO_SWATTER);
  const hasMagnet = activeAbilities.some((a) => a.type === SpecialAbilityType.COIN_MAGNET);

  if (hasShock) {
    const pulse = Math.sin(elapsedSeconds * 9) * 5;
    ctx.save();
    ctx.strokeStyle = 'rgba(157, 78, 221, 0.55)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx, cy, sw * 0.85 + pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (hasCurved) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 214, 0, 0.55)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx, cy, sw * 0.75, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (hasTea) {
    ctx.save();
    ctx.strokeStyle = 'rgba(57, 231, 95, 0.48)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, sy + sh * 0.52, sw * 0.72 + Math.sin(elapsedSeconds * 13) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (hasMagnet) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 42, 133, 0.35)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, sw * 0.98 + Math.sin(elapsedSeconds * 7) * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (player.domeShieldCharges > 0) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 229, 255, 0.2)';
    ctx.beginPath();
    ctx.arc(cx, cy, sw * 0.82, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.82)';
    ctx.lineWidth = player.domeShieldCharges >= 2 ? 4 : 2.8;
    ctx.stroke();
    ctx.restore();
  }

  const blinkAlpha =
    player.invulnerableTimer > 0
      ? 0.58 + Math.sin(elapsedSeconds * 10) * 0.22
      : hasCurved
        ? 0.84
        : 1.0;

  let tiltDeg = 0;
  if (!player.onGround) {
    tiltDeg = Math.max(-1, Math.min(1, player.vx / 260)) * 6;
  } else if (player.actionState === PlayerActionState.RUNNING) {
    tiltDeg = Math.max(-1, Math.min(1, player.vx / 260)) * 4;
  }

  const spriteCanvas = getDominikFrame(selectedSkin, resolveDominikFrameIndex(player));

  // Soft readability rim-light behind Dominik so character stands out on bright/dark biomes
  ctx.save();
  const rimGrad = ctx.createRadialGradient(cx, cy, sw * 0.12, cx, cy, sw * 0.92);
  rimGrad.addColorStop(0, 'rgba(224, 247, 255, 0.24)');
  rimGrad.addColorStop(0.6, 'rgba(0, 229, 255, 0.08)');
  rimGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = rimGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, sw * 0.92, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = blinkAlpha;

  const feetPivotY = sy + sh;
  if (tiltDeg !== 0) {
    ctx.translate(cx, cy);
    ctx.rotate((tiltDeg * Math.PI) / 180);
    ctx.translate(-cx, -cy);
  }
  if (player.squashX !== 1 || player.squashY !== 1) {
    ctx.translate(cx, feetPivotY);
    ctx.scale(player.squashX, player.squashY);
    ctx.translate(-cx, -feetPivotY);
  }
  if (!player.facingRight) {
    ctx.translate(cx, 0);
    ctx.scale(-1, 1);
    ctx.translate(-cx, 0);
  }
  ctx.drawImage(spriteCanvas, sx, sy, sw, sh);
  ctx.restore();

  drawDominikFaceExpression(ctx, player, sx, sy, sw, sh, scale, elapsedSeconds);

  // Motion trails
  if (Math.abs(player.vx) > 210 || hasTea) {
    const trailDir = player.facingRight ? -1 : 1;
    ctx.save();
    ctx.strokeStyle = hasTea ? 'rgba(57, 231, 95, 0.55)' : 'rgba(168, 230, 255, 0.3)';
    ctx.lineWidth = 2.5 * scale;
    ctx.lineCap = 'round';
    for (let lineIdx = 0; lineIdx < 3; lineIdx++) {
      const ly = sy + sh * (0.24 + lineIdx * 0.24);
      const lx = cx + trailDir * (sw * 0.45);
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + trailDir * (16 + lineIdx * 4) * scale, ly);
      ctx.stroke();
    }
    ctx.restore();
  }

  const swatterSize = (hasCurved || hasTurbo ? 38 : 28) * scale;
  const swatterX = player.facingRight
    ? sx + sw * (player.slapTimer > 0 ? 0.85 : 0.45)
    : sx - swatterSize * (player.slapTimer > 0 ? 0.95 : 0.35);
  const swatterY = sy + (player.slapTimer > 0 ? 4 : 10) * scale;

  // Swatter slash arc
  if (player.slapTimer > 0) {
    const reach = (48 + (hasCurved ? 24 : 0) + (hasTurbo ? 18 : 0)) * scale;
    const swingRgb = hasTurbo ? '255, 42, 133' : hasCurved ? '255, 214, 0' : '0, 229, 255';
    const arcCenterX = player.facingRight ? sx + sw * 0.7 : sx + sw * 0.3;
    const arcCenterY = sy + sh * 0.46;
    const arcRadius = reach * 0.92;
    const startRad = ((player.facingRight ? -68 : 112) * Math.PI) / 180;
    const endRad = startRad + (136 * Math.PI) / 180;

    ctx.save();
    const glow = ctx.createRadialGradient(arcCenterX, arcCenterY, 0, arcCenterX, arcCenterY, arcRadius);
    glow.addColorStop(0, `rgba(${swingRgb}, 0.28)`);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(arcCenterX, arcCenterY, arcRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(${swingRgb}, 0.85)`;
    ctx.lineWidth = 6 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(arcCenterX, arcCenterY, arcRadius, arcRadius * 0.72, 0, startRad, endRad);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.lineWidth = 2.5 * scale;
    ctx.beginPath();
    ctx.ellipse(
      arcCenterX,
      arcCenterY,
      arcRadius * 0.96,
      arcRadius * 0.68,
      0,
      startRad + (14 * Math.PI) / 180,
      endRad - (14 * Math.PI) / 180
    );
    ctx.stroke();
    ctx.restore();
  }

  // Animated swatter sprite
  drawSwatterMotionTrail(ctx, player, sx, sy, sw, sh, scale, hasTurbo, hasCurved);
  const swatterSprite = getSwatterFrame(hasCurved || hasTurbo, resolveSwatterFrameIndex(player));
  const swingAngleDeg = player.slapTimer <= 0 ? 0 : player.facingRight ? 22 : -22;
  const swCx = swatterX + swatterSize * 0.5;
  const swCy = swatterY + swatterSize * 0.5;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(swCx, swCy);
  if (swingAngleDeg !== 0) {
    ctx.rotate((swingAngleDeg * Math.PI) / 180);
  }
  if (!player.facingRight) {
    ctx.scale(-1, 1);
  }
  ctx.drawImage(
    swatterSprite,
    -swatterSize * 0.5,
    -swatterSize * 0.5,
    Math.max(1, Math.round(swatterSize)),
    Math.max(1, Math.round(swatterSize))
  );
  ctx.restore();
}

export interface DominikSpriteCanvasProps {
  skin?: DominikSkin;
  elapsedSeconds?: number;
  activeAbilities?: ActiveAbilityState[];
  actionState?: PlayerActionState;
  facingRight?: boolean;
  size?: number;
  className?: string;
}

export const DominikSpriteCanvas: React.FC<DominikSpriteCanvasProps> = ({
  skin = DominikSkin.CLASSIC,
  elapsedSeconds = 0,
  activeAbilities = [],
  actionState = PlayerActionState.IDLE,
  facingRight = true,
  size = 64,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const dummyPlayer: PlayerState = {
      x: 0,
      y: 0,
      width: 34,
      height: 44,
      vx: actionState === PlayerActionState.RUNNING ? 180 : 0,
      vy: 0,
      facingRight,
      onGround: actionState !== PlayerActionState.JUMPING,
      hp: 3,
      maxHp: 3,
      domeShieldCharges: 0,
      invulnerableTimer: 0,
      slapTimer: actionState === PlayerActionState.SLAPPING ? 0.14 : 0,
      slapCooldown: 0,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      doubleJumpRequested: false,
      airJumpsRemaining: 1,
      maxAirJumps: 1,
      squashX: 1,
      squashY: 1,
      actionState,
      animTimer: elapsedSeconds,
    };

    const scale = Math.max(0.5, (size * 0.72) / dummyPlayer.height);
    const drawnWidth = dummyPlayer.width * scale;
    const drawnHeight = dummyPlayer.height * scale;
    dummyPlayer.x = (size - drawnWidth) * 0.42 / scale;
    dummyPlayer.y = (size - drawnHeight) * 0.5 / scale;

    drawDominik(ctx, dummyPlayer, 0, scale, elapsedSeconds, skin, activeAbilities, []);
  }, [skin, elapsedSeconds, activeAbilities, actionState, facingRight, size]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className={`pixelated shrink-0 ${className}`}
    />
  );
};
