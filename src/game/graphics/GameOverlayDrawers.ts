import { GameLocale } from "../../i18n/locale";
import { GameplayMessagesMode, GameSnapshot, isEnemyBoss, ParticleShape } from "../../types/game";
import { isShortNumericOrTag } from "../../components/RunInboxPanel";

export function argbToRgba(argb: number, alphaMultiplier = 1): string {
  const a = (((argb >>> 24) & 0xff) / 255) * alphaMultiplier;
  const r = (argb >>> 16) & 0xff;
  const g = (argb >>> 8) & 0xff;
  const b = argb & 0xff;
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, a)).toFixed(3)})`;
}

export function formatBubbleTextTwoLines(text: string, maxSingleLineChars = 18): string[] {
  const trimmed = text.trim();
  if (trimmed.includes('\n')) return trimmed.split('\n').slice(0, 2);
  if (trimmed.length <= maxSingleLineChars) return [trimmed];

  const mid = Math.floor(trimmed.length / 2);
  let bestSplit = -1;
  let bestDist = Number.MAX_SAFE_INTEGER;
  for (let i = 0; i < trimmed.length; i++) {
    if (trimmed[i] === ' ') {
      const dist = Math.abs(i - mid);
      if (dist < bestDist) {
        bestDist = dist;
        bestSplit = i;
      }
    }
  }
  if (bestSplit <= 0 || bestSplit >= trimmed.length - 1) return [trimmed];
  const l1 = trimmed.slice(0, bestSplit).trimEnd();
  const l2 = trimmed.slice(bestSplit + 1).trimStart();
  if (!l1 || !l2) return [trimmed];
  return [l1, l2];
}

export function drawParticles(
  ctx: CanvasRenderingContext2D,
  snapshot: GameSnapshot,
  camX: number,
  scale: number
): void {
  for (const p of snapshot.particles) {
    const alpha = Math.max(0, Math.min(1, p.life / Math.max(0.01, p.maxLife)));
    const sx = (p.x - camX) * scale;
    const sy = p.y * scale;
    const s = p.size * scale;

    if (p.shape === ParticleShape.PIXEL_SQUARE) {
      const snappedX = Math.round(sx / 2) * 2;
      const snappedY = Math.round(sy / 2) * 2;
      ctx.fillStyle = argbToRgba(p.colorArgb, alpha);
      ctx.fillRect(snappedX, snappedY, s, s);
    } else if (p.shape === ParticleShape.GLOBE_SHARD) {
      const snappedX = Math.round(sx / 2) * 2;
      const snappedY = Math.round(sy / 2) * 2;
      ctx.fillStyle = `rgba(8, 14, 23, ${(alpha * 0.85).toFixed(3)})`;
      ctx.fillRect(snappedX - 1, snappedY - 1, s + 2, s + 2);
      ctx.fillStyle = argbToRgba(p.colorArgb, alpha);
      ctx.fillRect(snappedX, snappedY, s, s);
      ctx.fillStyle = `rgba(244, 248, 255, ${(alpha * 0.9).toFixed(3)})`;
      const hl = Math.max(2, s * 0.45);
      ctx.fillRect(snappedX, snappedY, hl, hl);
    } else if (p.shape === ParticleShape.PIXEL_SPARK) {
      const tailScale = 0.032 * scale;
      ctx.fillStyle = argbToRgba(p.colorArgb, alpha * 0.28);
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(4, s * 1.4), 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = argbToRgba(p.colorArgb, alpha);
      ctx.lineWidth = Math.max(2, s * 0.72);
      ctx.lineCap = 'square';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - p.vx * tailScale, sy - p.vy * tailScale);
      ctx.stroke();

      ctx.fillStyle = `rgba(244, 248, 255, ${alpha.toFixed(3)})`;
      ctx.fillRect(sx - s * 0.3, sy - s * 0.3, Math.max(2, s * 0.6), Math.max(2, s * 0.6));
    } else if (p.shape === ParticleShape.PIXEL_RING) {
      const radius = Math.max(2, s * 0.5);
      const strokePx = Math.max(1.8, 3.2 * scale * alpha);
      ctx.strokeStyle = argbToRgba(p.colorArgb, alpha * 0.34);
      ctx.lineWidth = strokePx * 2.2;
      ctx.beginPath();
      ctx.arc(sx, sy, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = argbToRgba(p.colorArgb, alpha);
      ctx.lineWidth = strokePx;
      ctx.beginPath();
      ctx.arc(sx, sy, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Four crisp cardinal 8-bit diamond glints preserve retro charm
      const glint = Math.max(2, 3.4 * scale * alpha);
      ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.9).toFixed(3)})`;
      for (const [dx, dy] of [[radius, 0], [-radius, 0], [0, radius], [0, -radius]]) {
        ctx.fillRect(sx + dx - glint * 0.5, sy + dy - glint * 0.5, glint, glint);
      }
    }
  }
}

export function drawFloatingBubbles(
  ctx: CanvasRenderingContext2D,
  viewWidth: number,
  snapshot: GameSnapshot,
  camX: number,
  scale: number,
  messagesMode: GameplayMessagesMode = 'menu'
): void {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  for (const bubble of snapshot.bubbles) {
    const isTinyPop = isShortNumericOrTag(bubble.text);
    // In 'menu' or 'off' mode, keep ONLY tiny +points/+coin pops so nothing clutters gameplay
    if (!isTinyPop && messagesMode !== 'minimal') continue;

    const sx = (bubble.x - camX) * scale;
    const sy = bubble.y * scale;
    if (sx < -160 || sx > viewWidth + 160) continue;

    const fadeAlpha = Math.max(0.08, Math.min(1, bubble.remainingSeconds / 0.55));
    if (isTinyPop) {
      ctx.font = '800 13.5px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillStyle = `rgba(2, 6, 15, ${(0.72 * fadeAlpha).toFixed(3)})`;
      ctx.fillText(bubble.text.trim(), sx + 1, sy - 10);
      ctx.fillStyle = argbToRgba(bubble.accentColorArgb, Math.min(1, fadeAlpha * 1.1));
      ctx.fillText(bubble.text.trim(), sx, sy - 11);
      continue;
    }

    ctx.font = '700 12.5px "Plus Jakarta Sans", system-ui, sans-serif';
    const lines = formatBubbleTextTwoLines(bubble.text, 24);
    const lineHeight = 16;
    const textW = Math.max(...lines.map((l) => ctx.measureText(l).width), 62);
    const padX = 11;
    const padY = 6;
    const bw = textW + padX * 2;
    const bh = lines.length * lineHeight + padY * 2;
    const tailH = 6;
    const left = Math.max(8, Math.min(Math.max(8, viewWidth - bw - 8), sx - bw * 0.5));
    const top = Math.max(10, sy - bh - tailH);
    const borderCol = argbToRgba(bubble.accentColorArgb, 0.9 * fadeAlpha);

    ctx.fillStyle = `rgba(2, 6, 15, ${(0.66 * fadeAlpha).toFixed(3)})`;
    ctx.beginPath();
    ctx.roundRect(left + 3, top + 4, bw, bh, 11);
    ctx.fill();

    const bgGrad = ctx.createLinearGradient(0, top, 0, top + bh);
    bgGrad.addColorStop(0, `rgba(10, 18, 34, ${(0.96 * fadeAlpha).toFixed(3)})`);
    bgGrad.addColorStop(1, `rgba(20, 32, 54, ${(0.98 * fadeAlpha).toFixed(3)})`);
    ctx.fillStyle = bgGrad;
    ctx.beginPath();
    ctx.roundRect(left, top, bw, bh, 11);
    ctx.fill();

    ctx.fillStyle = `rgba(255, 255, 255, ${(0.16 * fadeAlpha).toFixed(3)})`;
    ctx.beginPath();
    ctx.roundRect(left + 4, top + 2, Math.max(4, bw - 8), 2.5, 2);
    ctx.fill();

    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(left, top, bw, bh, 11);
    ctx.stroke();

    const tailCenterX = Math.max(left + 14, Math.min(left + bw - 14, sx));
    ctx.fillStyle = `rgba(20, 32, 54, ${(0.98 * fadeAlpha).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(tailCenterX - 7, top + bh - 1);
    ctx.lineTo(tailCenterX, top + bh + tailH);
    ctx.lineTo(tailCenterX + 7, top + bh - 1);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(tailCenterX - 7, top + bh);
    ctx.lineTo(tailCenterX, top + bh + tailH);
    ctx.lineTo(tailCenterX + 7, top + bh);
    ctx.stroke();

    ctx.fillStyle = `rgba(255, 255, 255, ${fadeAlpha.toFixed(3)})`;
    lines.forEach((line, idx) => {
      ctx.fillText(line, left + bw * 0.5, top + padY + idx * lineHeight);
    });
  }
  ctx.restore();
}

export function drawOffscreenObjectiveIndicators(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  snapshot: GameSnapshot,
  camX: number,
  scale: number,
  verticalOffsetPx: number
): void {
  const pulse = Math.sin(snapshot.elapsedSeconds * 5.2) * 0.5 + 0.5;
  const minY = height <= 260 ? 28 : Math.max(46, height * 0.14);
  const maxY = height <= 260
    ? Math.max(minY + 10, height - 42)
    : Math.max(minY + 18, Math.min(height - 76, height * 0.72));

  const drawPill = (label: string, pointsRight: boolean, centerY: number, accentRgb: string) => {
    ctx.save();
    ctx.font = '800 12px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const textW = ctx.measureText(label).width;
    const padH = 10;
    const padV = 5;
    const pillW = textW + padH * 2;
    const pillH = 13 + padV * 2;
    const margin = 8 + pulse * 3;
    const left = pointsRight
      ? Math.max(8, width - pillW - margin)
      : Math.min(Math.max(8, width - pillW - 8), margin);
    const top = Math.max(8, Math.min(Math.max(8, height - pillH - 8), centerY - pillH * 0.5));

    ctx.fillStyle = 'rgba(7, 16, 34, 0.68)';
    ctx.beginPath();
    ctx.roundRect(left, top, pillW, pillH, 999);
    ctx.fill();

    ctx.strokeStyle = `rgba(${accentRgb}, ${(0.58 + pulse * 0.36).toFixed(3)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(left, top, pillW, pillH, 999);
    ctx.stroke();

    ctx.fillStyle = `rgb(${accentRgb})`;
    ctx.fillText(label, left + padH, top + padV);
    ctx.restore();
  };

  if (snapshot.portalUnlocked) {
    const portalScreenX = (snapshot.portalX + 20 - camX) * scale;
    if (portalScreenX < 0 || portalScreenX > width) {
      const pointsRight = portalScreenX > width;
      const clampedY = Math.max(minY, Math.min(maxY, verticalOffsetPx + (snapshot.portalY + 28) * scale));
      const portalWord = GameLocale.tr('PORTÁL', 'PORTAL');
      drawPill(pointsRight ? `${portalWord} ▶` : `◀ ${portalWord}`, pointsRight, clampedY, '0, 229, 255');
    }
    return;
  }

  if (snapshot.bossArenaReady && !snapshot.scoreBossEncounterActive && !snapshot.isBonusBoss) {
    const arenaScreenX = (snapshot.bossArenaTriggerX - camX) * scale;
    if (arenaScreenX < 0 || arenaScreenX > width) {
      const pointsRight = arenaScreenX > width;
      const clampedY = Math.max(minY, Math.min(maxY, height * 0.45));
      const label = GameLocale.tr('BOSS ARÉNA', 'BOSS ARENA');
      drawPill(pointsRight ? `${label} ▶` : `◀ ${label}`, pointsRight, clampedY, '255, 159, 28');
    }
    return;
  }

  const remaining = snapshot.enemies.filter((e) => !e.convertedToFlatEarther);
  if (remaining.length === 0 || remaining.length > 3) return;

  const anyVisible = remaining.some((enemy) => {
    const sx = (enemy.x - camX) * scale;
    const sw = enemy.width * scale;
    return sx + sw >= 0 && sx <= width;
  });
  if (anyVisible) return;

  const playerCx = snapshot.player.x + snapshot.player.width * 0.5;
  let nearest = remaining[0];
  let bestDist = Math.abs(nearest.x + nearest.width * 0.5 - playerCx);
  for (const enemy of remaining) {
    const dist = Math.abs(enemy.x + enemy.width * 0.5 - playerCx);
    if (dist < bestDist) {
      bestDist = dist;
      nearest = enemy;
    }
  }
  const enemyScreenX = (nearest.x + nearest.width * 0.5 - camX) * scale;
  const pointsRight = enemyScreenX > width;
  const clampedY = Math.max(
    minY,
    Math.min(maxY, verticalOffsetPx + (nearest.y + nearest.height * 0.5) * scale)
  );
  const countTag = remaining.length === 1 ? '1' : `${remaining.length}`;
  drawPill(
    pointsRight ? `GLOBER (${countTag}) ▶` : `◀ GLOBER (${countTag})`,
    pointsRight,
    clampedY,
    isEnemyBoss(nearest.kind) ? '255, 61, 87' : '255, 214, 0'
  );
}

export function drawGravityShockFlatEarthOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSeconds: number,
  intensity: number
): void {
  const alpha = Math.max(0, Math.min(1, intensity));
  const grad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.45,
    0,
    width * 0.5,
    height * 0.45,
    Math.max(width, height) * 0.72
  );
  grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  grad.addColorStop(0.55, `rgba(157, 78, 221, ${(0.14 * alpha).toFixed(3)})`);
  grad.addColorStop(1, `rgba(0, 229, 255, ${(0.22 * alpha).toFixed(3)})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const horizonY = Math.round((height * 0.3) / 4) * 4;
  const dashW = 14;
  ctx.fillStyle = `rgba(0, 229, 255, ${(0.35 * alpha).toFixed(3)})`;
  for (let hx = ((timeSeconds * 60) % (dashW * 2)) - dashW * 2; hx < width; hx += dashW * 2) {
    ctx.fillRect(hx, horizonY, dashW, 2.5);
  }

  const labelText = GameLocale.tr(
    'KOREKCE ZAKŘIVENÍ: 0.00° • DESKA ROVNÁ',
    'CURVE CORRECTION: 0.00° • DISK IS FLAT'
  );
  ctx.save();
  ctx.font = '800 12px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillStyle = `rgba(0, 229, 255, ${(0.92 * alpha).toFixed(3)})`;
  ctx.fillText(labelText, width * 0.5, Math.max(20, horizonY - 6));
  ctx.restore();
}