import { GameSnapshot, HazardKind, PlatformType, SpecialAbilityType, WorldTheme } from "../../types/game";
import { paletteFor, rgba } from "./themePalettes";
import { roundRectPath } from "./skyDrawers";
import { drawPlatformThemeDecor } from "./paintedWorldRenderer";
import { calmPulse } from "./visualPolishHelpers";
export function drawPlatforms(
  ctx: CanvasRenderingContext2D,
  viewWidth: number,
  snapshot: GameSnapshot,
  camX: number,
  scale: number,
  reducedMotion = false
): void {
  const curvedActive = snapshot.activeAbilities.some(
    (a) => a.type === SpecialAbilityType.CURVED_ATTACK
  );
  const t = snapshot.elapsedSeconds;

  for (const p of snapshot.platforms) {
    if (p.isFadedOut) continue;
    const sx = (p.x - camX) * scale;
    const sy = p.y * scale;
    const sw = p.width * scale;
    const sh = p.height * scale;
    if (sx + sw < -24 || sx > viewWidth + 24) continue;

    if (p.type !== PlatformType.CLOUD_FADING) {
      ctx.fillStyle = 'rgba(3, 7, 18, 0.24)';
      ctx.fillRect(sx + 3 * scale, sy + 5 * scale, sw, sh);
    }

    switch (p.type) {
      case PlatformType.WALL_OBSTACLE: {
        const alpha = curvedActive ? 0.3 : 0.96;
        const base = curvedActive ? '#FFD600' : '#FF2E55';
        const dark = curvedActive ? '#8C6D00' : '#6B0F26';
        const grad = ctx.createLinearGradient(0, sy, 0, sy + sh);
        grad.addColorStop(0, rgba(base, alpha));
        grad.addColorStop(1, rgba(dark, alpha));
        ctx.fillStyle = grad;
        ctx.fillRect(sx, sy, sw, sh);
        const step = Math.max(8, 14 * scale);
        ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.16).toFixed(3)})`;
        for (let py = sy; py < sy + sh - 4; py += step) {
          ctx.fillRect(sx + 2, py, Math.max(2, sw - 4), 3.5 * scale);
        }
        const scanSpeed = reducedMotion ? 16 : 38;
        const scanY = sy + ((t * scanSpeed * scale) % Math.max(8, sh));
        ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.45).toFixed(3)})`;
        ctx.fillRect(sx, scanY, sw, 2.5 * scale);
        ctx.strokeStyle = rgba(curvedActive ? '#FFF3B0' : '#F4F8FF', alpha);
        ctx.lineWidth = 2.2;
        ctx.strokeRect(sx, sy, sw, sh);
        // Subtle corner hazard brackets for fast readability
        const br = Math.min(8 * scale, sw * 0.28, sh * 0.2);
        ctx.strokeStyle = rgba(curvedActive ? '#FFD600' : '#FF85A1', alpha);
        ctx.lineWidth = Math.max(1.5, 2.2 * scale);
        ctx.beginPath();
        ctx.moveTo(sx, sy + br); ctx.lineTo(sx, sy); ctx.lineTo(sx + br, sy);
        ctx.moveTo(sx + sw - br, sy); ctx.lineTo(sx + sw, sy); ctx.lineTo(sx + sw, sy + br);
        ctx.moveTo(sx, sy + sh - br); ctx.lineTo(sx, sy + sh); ctx.lineTo(sx + br, sy + sh);
        ctx.moveTo(sx + sw - br, sy + sh); ctx.lineTo(sx + sw, sy + sh); ctx.lineTo(sx + sw - br, sy + sh);
        ctx.stroke();
        break;
      }
      case PlatformType.BOUNCE_PAD: {
        const springPulse = Math.max(0, Math.sin(t * 10) * 3) * scale;
        const padTop = sy - springPulse;
        const glow = ctx.createRadialGradient(sx + sw * 0.5, sy, 0, sx + sw * 0.5, sy, sw * 0.72);
        glow.addColorStop(0, 'rgba(57, 231, 95, 0.3)');
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(sx + sw * 0.5, sy, sw * 0.72, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#172235';
        roundRectPath(ctx, sx, sy + sh * 0.58, sw, sh * 0.42, 3);
        ctx.fill();

        ctx.strokeStyle = '#A7BED3';
        ctx.lineWidth = 2.5 * scale;
        ctx.beginPath();
        ctx.moveTo(sx + sw * 0.24, sy + sh * 0.6);
        ctx.lineTo(sx + sw * 0.76, padTop + sh * 0.36);
        ctx.moveTo(sx + sw * 0.76, sy + sh * 0.6);
        ctx.lineTo(sx + sw * 0.24, padTop + sh * 0.36);
        ctx.stroke();

        const padGrad = ctx.createLinearGradient(0, padTop, 0, padTop + sh * 0.44);
        padGrad.addColorStop(0, '#63FF84');
        padGrad.addColorStop(1, '#1BB849');
        ctx.fillStyle = padGrad;
        roundRectPath(ctx, sx + 1 * scale, padTop, Math.max(4, sw - 2 * scale), sh * 0.44, 4 * scale);
        ctx.fill();

        ctx.fillStyle = '#FFD600';
        ctx.fillRect(sx + sw * 0.16, padTop + 1.5 * scale, sw * 0.68, 3.5 * scale);

        const arrowShift = ((t * 18) % 10) * scale;
        const acx = sx + sw * 0.5;
        const ay = padTop - 4 * scale - arrowShift;
        ctx.strokeStyle = 'rgba(99, 255, 132, 0.8)';
        ctx.lineWidth = 2 * scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(acx - 5 * scale, ay + 4 * scale);
        ctx.lineTo(acx, ay);
        ctx.lineTo(acx + 5 * scale, ay + 4 * scale);
        ctx.stroke();
        break;
      }
      case PlatformType.ICE: {
        const iceGrad = ctx.createLinearGradient(0, sy, 0, sy + sh);
        iceGrad.addColorStop(0, '#4B9CE0');
        iceGrad.addColorStop(0.55, '#1E5282');
        iceGrad.addColorStop(1, '#123659');
        ctx.fillStyle = iceGrad;
        ctx.fillRect(sx, sy, sw, sh);

        const step = Math.max(16, 30 * scale);
        ctx.fillStyle = 'rgba(224, 247, 255, 0.16)';
        for (let fx = sx + 4; fx < sx + sw - step * 0.5; fx += step) {
          ctx.beginPath();
          ctx.moveTo(fx, sy + 6 * scale);
          ctx.lineTo(fx + step * 0.45, sy + 6 * scale);
          ctx.lineTo(fx + step * 0.18, sy + sh);
          ctx.lineTo(fx - step * 0.12, sy + sh);
          ctx.closePath();
          ctx.fill();
        }

        ctx.fillStyle = 'rgba(168, 230, 255, 0.73)';
        const icicleStep = Math.max(12, 22 * scale);
        for (let ix = sx + 8 * scale; ix < sx + sw - 10 * scale; ix += icicleStep) {
          const icicleH = (5 + ((Math.floor(ix) & 3) * 2.5)) * scale;
          ctx.beginPath();
          ctx.moveTo(ix, sy + sh);
          ctx.lineTo(ix + 5 * scale, sy + sh);
          ctx.lineTo(ix + 2.5 * scale, sy + sh + icicleH);
          ctx.closePath();
          ctx.fill();
        }

        ctx.fillStyle = '#CFF5FF';
        ctx.fillRect(sx, sy, sw, 7 * scale);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.fillRect(sx, sy, sw, 2.5 * scale);
        ctx.strokeStyle = 'rgba(129, 212, 250, 0.65)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(sx, sy, sw, sh);
        break;
      }
      case PlatformType.MOVING: {
        const flameH = (8 + Math.sin(t * 28) * 3) * scale;
        for (const fx of [sx + 10 * scale, sx + sw - 10 * scale]) {
          ctx.fillStyle = 'rgba(0, 229, 255, 0.8)';
          ctx.beginPath();
          ctx.moveTo(fx - 4.5 * scale, sy + sh);
          ctx.lineTo(fx + 4.5 * scale, sy + sh);
          ctx.lineTo(fx, sy + sh + flameH);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.67)';
          ctx.beginPath();
          ctx.arc(fx, sy + sh + 1.5 * scale, 2.5 * scale, 0, Math.PI * 2);
          ctx.fill();
        }
        const mGrad = ctx.createLinearGradient(0, sy, 0, sy + sh);
        mGrad.addColorStop(0, '#4F6680');
        mGrad.addColorStop(1, '#27374A');
        ctx.fillStyle = mGrad;
        roundRectPath(ctx, sx, sy, sw, sh, 3 * scale);
        ctx.fill();
        ctx.fillStyle = '#00E5FF';
        ctx.fillRect(sx, sy, sw, 5.5 * scale);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.67)';
        ctx.fillRect(sx + 2, sy, Math.max(2, sw - 4), 2 * scale);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.7)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(sx, sy, sw, sh);
        ctx.fillStyle = '#FFD600';
        ctx.beginPath();
        ctx.arc(sx + 10 * scale, sy + sh * 0.62, 3.2 * scale, 0, Math.PI * 2);
        ctx.arc(sx + sw - 10 * scale, sy + sh * 0.62, 3.2 * scale, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case PlatformType.CLOUD_FADING: {
        const aboutToFade = (p.fadeTimer % 4.0) > 2.0;
        const alpha = aboutToFade
          ? calmPulse(t, 4.5, 0.38, 0.68, reducedMotion)
          : 0.96;
        const bodyHex = aboutToFade ? '#B3E5FC' : '#EBFBFF';
        ctx.fillStyle = rgba('#8CCAE0', alpha * 0.7);
        roundRectPath(ctx, sx + 2 * scale, sy + sh * 0.45, Math.max(4, sw - 4 * scale), sh * 0.55, 8 * scale);
        ctx.fill();
        ctx.fillStyle = rgba(bodyHex, alpha);
        roundRectPath(ctx, sx, sy + 2 * scale, sw, sh * 0.78, 9 * scale);
        ctx.fill();

        const puffStep = Math.max(14, 22 * scale);
        for (let px = sx + puffStep * 0.55; px < sx + sw - puffStep * 0.3; px += puffStep) {
          ctx.fillStyle = rgba(bodyHex, alpha);
          ctx.beginPath();
          ctx.arc(px, sy + 4 * scale, 8.5 * scale, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.75).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px - 2 * scale, sy + 1.5 * scale, 4.2 * scale, 0, Math.PI * 2);
          ctx.fill();
        }
        // Calm dashed warning outline replaces rapid flashing when cloud is about to fade
        if (aboutToFade) {
          ctx.strokeStyle = 'rgba(255, 214, 0, 0.72)';
          ctx.lineWidth = Math.max(1.2, 1.8 * scale);
          ctx.setLineDash([5 * scale, 4 * scale]);
          roundRectPath(ctx, sx, sy + 2 * scale, sw, sh * 0.78, 9 * scale);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        break;
      }
      case PlatformType.SOLID: {
        const pal = paletteFor(snapshot.worldTheme);
        const topStrip = pal.platformTop;

        const sGrad = ctx.createLinearGradient(0, sy, 0, sy + sh);
        sGrad.addColorStop(0, pal.platformBodyTop);
        sGrad.addColorStop(0.55, pal.platformBodyBot);
        sGrad.addColorStop(1, '#0F1724');
        ctx.fillStyle = sGrad;
        ctx.fillRect(sx, sy, sw, sh);

        const tileW = Math.max(16, 32 * scale);
        ctx.strokeStyle = 'rgba(6, 11, 18, 0.27)';
        ctx.lineWidth = 1.6;
        for (let seamX = sx + tileW; seamX < sx + sw - 4; seamX += tileW) {
          ctx.beginPath();
          ctx.moveTo(seamX, sy + 8 * scale);
          ctx.lineTo(seamX, sy + sh);
          ctx.stroke();
        }
        if (sh > 24 * scale) {
          const midY = sy + 20 * scale;
          ctx.beginPath();
          ctx.moveTo(sx, midY);
          ctx.lineTo(sx + sw, midY);
          ctx.stroke();
          for (let brickX = sx + tileW * 0.5; brickX < sx + sw - 4; brickX += tileW) {
            ctx.beginPath();
            ctx.moveTo(brickX, midY);
            ctx.lineTo(brickX, sy + sh);
            ctx.stroke();
          }
        }

        // Subtle AO band directly beneath the top cap for crisp 3D platform depth
        ctx.fillStyle = 'rgba(2, 6, 15, 0.34)';
        ctx.fillRect(sx, sy + 7.5 * scale, sw, Math.min(sh - 7.5 * scale, 6 * scale));

        ctx.fillStyle = rgba(topStrip, 0.22);
        ctx.fillRect(sx, sy - 3 * scale, sw, 4 * scale);

        ctx.fillStyle = topStrip;
        roundRectPath(ctx, sx, sy, sw, 8 * scale, 2.5 * scale);
        ctx.fill();
        ctx.fillStyle = rgba(pal.platformRim, 0.82);
        ctx.fillRect(sx + 2, sy + 0.5, Math.max(2, sw - 4), 2.5 * scale);
        ctx.fillStyle = rgba(topStrip, 0.85);
        const tuftStep = Math.max(10, 18 * scale);
        for (let tuftX = sx + 4 * scale; tuftX < sx + sw - 8 * scale; tuftX += tuftStep) {
          ctx.fillRect(tuftX, sy + 7.5 * scale, 5 * scale, 3 * scale);
        }
        ctx.strokeStyle = rgba(pal.domeAccent, 0.34);
        ctx.lineWidth = 1.4;
        ctx.strokeRect(sx, sy, sw, sh);
        ctx.fillStyle = 'rgba(6, 11, 18, 0.45)';
        ctx.fillRect(sx, sy + sh - 3 * scale, sw, 3 * scale);
        drawPlatformThemeDecor(ctx, snapshot.worldTheme, sx, sy, sw, scale, p.x * 0.13, t);
        break;
      }
    }
  }
}

export function drawHazards(
  ctx: CanvasRenderingContext2D,
  viewWidth: number,
  snapshot: GameSnapshot,
  camX: number,
  scale: number,
  reducedMotion = false
): void {
  const phased = snapshot.activeAbilities.some((a) => a.type === SpecialAbilityType.CURVED_ATTACK);
  const alpha = phased ? 0.35 : 1.0;

  for (const h of snapshot.hazards) {
    const sx = (h.x - camX) * scale;
    const sy = h.y * scale;
    const sw = h.width * scale;
    const sh = h.height * scale;
    if (sx + sw < -20 || sx > viewWidth + 20) continue;

    if (h.kind === HazardKind.ICE_SPIKE) {
      // Soft coral danger strip at spike base so hazards read clearly even on bright ice
      ctx.fillStyle = rgba('#FF4D6D', alpha * 0.28);
      ctx.fillRect(sx - 2 * scale, sy + sh - 4 * scale, sw + 4 * scale, 6 * scale);

      const spikes = 3;
      const wEach = sw / spikes;
      for (let i = 0; i < spikes; i++) {
        const lx = sx + i * wEach;
        const mx = lx + wEach * 0.5;
        const rx = sx + (i + 1) * wEach;
        ctx.fillStyle = rgba('#56C2F5', alpha);
        ctx.beginPath();
        ctx.moveTo(lx, sy + sh);
        ctx.lineTo(mx, sy);
        ctx.lineTo(rx, sy + sh);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = rgba('#E6FAFF', alpha * 0.85);
        ctx.beginPath();
        ctx.moveTo(lx, sy + sh);
        ctx.lineTo(mx, sy);
        ctx.lineTo(mx, sy + sh);
        ctx.closePath();
        ctx.fill();

        // Crisp dark outline + tip sheen for high contrast
        ctx.strokeStyle = rgba('#0F172A', alpha * 0.85);
        ctx.lineWidth = Math.max(1.2, 1.6 * scale);
        ctx.beginPath();
        ctx.moveTo(lx, sy + sh);
        ctx.lineTo(mx, sy);
        ctx.lineTo(rx, sy + sh);
        ctx.closePath();
        ctx.stroke();

        ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.92).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, sy + 1, 1.9 * scale, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (h.kind === HazardKind.DENSITY_APPLE) {
      const cx = sx + sw * 0.5;
      const cy = sy + sh * 0.58;
      const r = Math.min(sw, sh) * 0.38;
      ctx.fillStyle = rgba('#FF3D57', alpha * 0.33);
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = rgba('#FF3D57', alpha);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = rgba('#FF99A8', alpha);
      ctx.beginPath();
      ctx.arc(cx - r * 0.3, cy - r * 0.25, r * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = rgba('#7A481E', alpha);
      ctx.fillRect(cx - 1.5 * scale, sy, 3 * scale, r * 0.7);
      ctx.fillStyle = rgba('#39E75F', alpha);
      ctx.beginPath();
      ctx.ellipse(cx + 4.5 * scale, sy + 3 * scale, 3.5 * scale, 2 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Calm glowing laser beam (replaces harsh 18 rad/s strobe)
      const pulse = calmPulse(snapshot.elapsedSeconds, 3.8, 0.78, 1.0, reducedMotion);
      ctx.fillStyle = rgba('#FF2A55', alpha * pulse * 0.3);
      ctx.fillRect(sx - 2, sy - 4, sw + 4, sh + 8);
      ctx.fillStyle = rgba('#FF2A55', alpha * pulse);
      ctx.fillRect(sx, sy + sh * 0.26, sw, sh * 0.48);
      ctx.fillStyle = rgba('#FFF8CC', alpha);
      ctx.fillRect(sx + 4, sy + sh * 0.38, Math.max(2, sw - 8), sh * 0.24);
      ctx.fillStyle = '#2D3F54';
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = Math.max(1, 1.4 * scale);
      roundRectPath(ctx, sx - 3 * scale, sy, 8 * scale, sh, 2);
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, sx + sw - 5 * scale, sy, 8 * scale, sh, 2);
      ctx.fill();
      ctx.stroke();
      // Amber emitter lenses
      ctx.fillStyle = '#FF9F1C';
      ctx.fillRect(sx + 3 * scale, sy + sh * 0.34, 2.5 * scale, sh * 0.32);
      ctx.fillRect(sx + sw - 5.5 * scale, sy + sh * 0.34, 2.5 * scale, sh * 0.32);
    }
  }
}
