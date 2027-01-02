import { GameSnapshot } from "../../types/game";
import { filterNonOverlappingSignposts } from "./signLayoutHelpers";
import { rgba } from "./themePalettes";
import { roundRectPath } from "./skyDrawers";
export { paletteFor } from "./themePalettes";
export { drawParallaxBackground } from "./skyDrawers";
export { drawWeatherOverlay } from "./weatherOverlayDrawer";
export { drawPlatforms, drawHazards } from "./worldPropDrawers";

export function drawSignposts(
  ctx: CanvasRenderingContext2D,
  viewWidth: number,
  snapshot: GameSnapshot,
  camX: number,
  scale: number,
  reservedWorldXs: number[] = [],
  reducedMotion = false
): void {
  const visibleSigns = filterNonOverlappingSignposts(snapshot.signposts, reservedWorldXs, 125);
  for (const s of visibleSigns) {
    const sx = (s.x - camX) * scale;
    const sy = s.y * scale;
    if (sx < -50 || sx > viewWidth + 50) continue;
    const bob = reducedMotion ? 0 : Math.sin(snapshot.elapsedSeconds * 3.4 + s.x * 0.05) * 2.2 * scale;

    ctx.fillStyle = '#4D2A10';
    ctx.fillRect(sx + 13 * scale, sy + 18 * scale, 7.5 * scale, 28 * scale);
    ctx.fillStyle = '#8C5323';
    ctx.fillRect(sx + 14.5 * scale, sy + 18 * scale, 3.5 * scale, 28 * scale);
    ctx.fillStyle = '#5A3114';
    roundRectPath(ctx, sx - 1.5 * scale, sy - 1.5 * scale, 37 * scale, 25 * scale, 4);
    ctx.fill();
    ctx.fillStyle = '#D9944A';
    roundRectPath(ctx, sx, sy, 34 * scale, 22 * scale, 3);
    ctx.fill();
    ctx.fillStyle = '#00E5FF';
    ctx.fillRect(sx + 4 * scale, sy + 4.5 * scale, 26 * scale, 3 * scale);
    ctx.fillStyle = '#FFF8E1';
    ctx.fillRect(sx + 4 * scale, sy + 10.5 * scale, 18 * scale, 3 * scale);
    ctx.fillStyle = '#FFD600';
    ctx.fillRect(sx + 25 * scale, sy + 10.5 * scale, 5 * scale, 3 * scale);

    const tipX = sx + 17 * scale;
    const tipY = sy - 7 * scale + bob;
    ctx.fillStyle = 'rgba(0, 229, 255, 0.87)';
    ctx.beginPath();
    ctx.moveTo(tipX, tipY - 4 * scale);
    ctx.lineTo(tipX + 4 * scale, tipY);
    ctx.lineTo(tipX, tipY + 4 * scale);
    ctx.lineTo(tipX - 4 * scale, tipY);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawPortal(
  ctx: CanvasRenderingContext2D,
  snapshot: GameSnapshot,
  camX: number,
  scale: number
): void {
  const sx = (snapshot.portalX - camX) * scale;
  const sy = snapshot.portalY * scale;
  const pw = 48 * scale;
  const ph = 70 * scale;
  const cx = sx + pw * 0.5;
  const cy = sy + ph * 0.5;
  const t = snapshot.elapsedSeconds;

  if (snapshot.portalUnlocked) {
    const haloR = pw * 1.35 + Math.sin(t * 4.5) * 6;
    const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, haloR);
    halo.addColorStop(0, 'rgba(0, 229, 255, 0.53)');
    halo.addColorStop(0.5, 'rgba(57, 231, 95, 0.2)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0A1628';
    roundRectPath(ctx, sx - 3 * scale, sy - 3 * scale, pw + 6 * scale, ph + 6 * scale, 14);
    ctx.fill();

    ctx.strokeStyle = '#00E5FF';
    ctx.lineWidth = 3.5 * scale;
    roundRectPath(ctx, sx, sy, pw, ph, 12);
    ctx.stroke();

    const pGrad = ctx.createLinearGradient(0, sy, 0, sy + ph);
    pGrad.addColorStop(0, '#00E5FF');
    pGrad.addColorStop(0.5, '#10B981');
    pGrad.addColorStop(1, '#065F46');
    ctx.fillStyle = pGrad;
    roundRectPath(ctx, sx + 5 * scale, sy + 5 * scale, pw - 10 * scale, ph - 10 * scale, 8);
    ctx.fill();

    const ringPulse = Math.sin(t * 6.5) * 2.5 * scale;
    ctx.strokeStyle = 'rgba(255, 214, 0, 0.67)';
    ctx.lineWidth = 2.5 * scale;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 14 * scale + ringPulse * 0.5, 22 * scale + ringPulse, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.93)';
    ctx.beginPath();
    ctx.arc(cx, cy, 6.5 * scale + Math.sin(t * 8) * 2, 0, Math.PI * 2);
    ctx.fill();

    for (let orb = 0; orb < 6; orb++) {
      const angle = t * 3.4 + orb * 1.047;
      const ox = cx + Math.cos(angle) * (pw * 0.46);
      const oy = cy + Math.sin(angle) * (ph * 0.4);
      ctx.fillStyle = orb % 2 === 0 ? '#FFD600' : '#FFFFFF';
      ctx.fillRect(ox - 2.5 * scale, oy - 2.5 * scale, 5 * scale, 5 * scale);
    }
  } else {
    ctx.fillStyle = '#1F2D3D';
    roundRectPath(ctx, sx, sy, pw, ph, 12);
    ctx.fill();
    ctx.fillStyle = '#0D1622';
    roundRectPath(ctx, sx + 6 * scale, sy + 6 * scale, pw - 12 * scale, ph - 12 * scale, 8);
    ctx.fill();
    ctx.strokeStyle = '#4A6078';
    ctx.lineWidth = 2 * scale;
    roundRectPath(ctx, sx, sy, pw, ph, 12);
    ctx.stroke();

    ctx.fillStyle = '#2D3E52';
    ctx.beginPath();
    ctx.arc(cx, cy, 10 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#647D99';
    ctx.lineWidth = 2 * scale;
    ctx.stroke();
    ctx.fillStyle = '#8EA8C3';
    ctx.fillRect(cx - 2 * scale, cy - 3 * scale, 4 * scale, 6 * scale);
  }
}

export function drawVignetteOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): void {
  const maxDim = Math.max(width, height);
  const vig = ctx.createRadialGradient(
    width * 0.5,
    height * 0.46,
    maxDim * 0.25,
    width * 0.5,
    height * 0.46,
    maxDim * 0.76
  );
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(0.6, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(3, 7, 18, 0.34)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);

  const topGrad = ctx.createLinearGradient(0, 0, 0, height * 0.14);
  topGrad.addColorStop(0, 'rgba(3, 7, 18, 0.22)');
  topGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, width, height * 0.14);
}

export function drawCheckpointFlag(
  ctx: CanvasRenderingContext2D,
  viewWidth: number,
  snapshot: GameSnapshot,
  camX: number,
  scale: number,
  reducedMotion = false
): void {
  if (!snapshot.hasCheckpoint) return;
  const cx = (snapshot.checkpointX - camX) * scale;
  if (cx < -60 || cx > viewWidth + 60) return;
  const groundY = snapshot.checkpointY * scale;
  const poleH = 54 * scale;
  const topY = groundY - poleH;
  const reached = snapshot.checkpointReached;
  const t = snapshot.elapsedSeconds;

  ctx.save();
  if (reached) {
    const pulse = reducedMotion ? 0 : Math.sin(t * 3.2) * 3 * scale;
    const haloR = 34 * scale + pulse;
    const halo = ctx.createRadialGradient(cx + 8 * scale, topY + 12 * scale, 0, cx + 8 * scale, topY + 12 * scale, haloR);
    halo.addColorStop(0, 'rgba(57, 231, 95, 0.44)');
    halo.addColorStop(0.55, 'rgba(255, 214, 0, 0.16)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx + 8 * scale, topY + 12 * scale, haloR, 0, Math.PI * 2);
    ctx.fill();

    // Soft ground anchor ring so activated checkpoint reads immediately from afar
    ctx.strokeStyle = 'rgba(57, 231, 95, 0.55)';
    ctx.lineWidth = Math.max(1.2, 2 * scale);
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 1 * scale, 18 * scale + pulse * 0.5, 4.5 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Stone base
  ctx.fillStyle = '#1E293B';
  roundRectPath(ctx, cx - 10 * scale, groundY - 6 * scale, 20 * scale, 6 * scale, 3 * scale);
  ctx.fill();
  ctx.fillStyle = reached ? '#39E75F' : '#64748B';
  ctx.fillRect(cx - 7 * scale, groundY - 5 * scale, 14 * scale, 2 * scale);

  // Pole
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(cx - 2 * scale, topY, 4 * scale, poleH - 4 * scale);
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(cx - 1.5 * scale, topY, 1.5 * scale, poleH - 4 * scale);

  // Finial knob
  ctx.fillStyle = reached ? '#FFD600' : '#94A3B8';
  ctx.beginPath();
  ctx.arc(cx, topY - 2 * scale, 4.2 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Fluttering banner
  const wave = reducedMotion ? 0 : Math.sin(t * (reached ? 4.8 : 2.6)) * 3 * scale;
  const flagW = 30 * scale;
  const flagH = 19 * scale;
  const flagGrad = ctx.createLinearGradient(cx + 2 * scale, topY + 2 * scale, cx + flagW, topY + flagH);
  if (reached) {
    flagGrad.addColorStop(0, '#22C55E');
    flagGrad.addColorStop(1, '#FFD600');
  } else {
    flagGrad.addColorStop(0, '#475569');
    flagGrad.addColorStop(1, '#64748B');
  }
  ctx.fillStyle = flagGrad;
  ctx.beginPath();
  ctx.moveTo(cx + 2 * scale, topY + 2 * scale);
  ctx.quadraticCurveTo(cx + flagW * 0.55, topY + wave, cx + flagW, topY + 6 * scale + wave * 0.7);
  ctx.lineTo(cx + flagW * 0.82, topY + flagH * 0.55 + wave * 0.5);
  ctx.lineTo(cx + flagW, topY + flagH + wave * 0.6);
  ctx.quadraticCurveTo(cx + flagW * 0.55, topY + flagH + 2 * scale - wave * 0.4, cx + 2 * scale, topY + flagH + 2 * scale);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = reached ? '#FFFFFF' : '#94A3B8';
  ctx.lineWidth = 1.5 * scale;
  ctx.stroke();

  // Crisp checkmark emblem when activated (colorblind + older-player friendly)
  if (reached) {
    ctx.strokeStyle = '#052E16';
    ctx.lineWidth = Math.max(1.8, 2.4 * scale);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 8 * scale, topY + 11.5 * scale + wave * 0.25);
    ctx.lineTo(cx + 12 * scale, topY + 15.5 * scale + wave * 0.3);
    ctx.lineTo(cx + 19.5 * scale, topY + 7.5 * scale + wave * 0.35);
    ctx.stroke();
  }
  ctx.restore();
}

