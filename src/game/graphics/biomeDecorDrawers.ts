import { CollectibleKind, GameSnapshot, SpecialAbilityType, WorldTheme } from '../../types/game';
import { paletteFor, rgba } from './themePalettes';

export function drawVolumetricClouds(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  theme: WorldTheme,
  camX: number,
  time: number
): void {
  const pal = paletteFor(theme);
  for (let c = 0; c <= 5; c++) {
    const span = width + 320;
    const parallax = c % 2 === 0 ? 0.08 : 0.14;
    const cx = ((((c * 220 + time * (7 + (c % 3) * 4) - camX * parallax) % span) + span) % span) - 160;
    const cy = height * (0.18 + (c % 3) * 0.1);
    const cw = 84 + (c % 3) * 32;
    const ch = 18 + (c % 2) * 4;

    ctx.save();
    // Soft shadow underside
    ctx.fillStyle = rgba(pal.mountainFar, 0.28);
    ctx.beginPath();
    ctx.roundRect(cx + 4, cy + 5, cw, ch, ch * 0.5);
    ctx.fill();

    // Base body
    ctx.fillStyle = rgba(pal.domeAccent, 0.12);
    ctx.beginPath();
    ctx.roundRect(cx, cy, cw, ch, ch * 0.5);
    ctx.fill();

    // Puffy top lobes
    ctx.fillStyle = 'rgba(248, 250, 252, 0.11)';
    ctx.beginPath();
    ctx.arc(cx + cw * 0.28, cy + 2, ch * 0.62, 0, Math.PI * 2);
    ctx.arc(cx + cw * 0.54, cy - 3, ch * 0.78, 0, Math.PI * 2);
    ctx.arc(cx + cw * 0.76, cy + 3, ch * 0.52, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawBiomeHorizonWaterOrIce(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  theme: WorldTheme,
  camX: number,
  time: number
): void {
  const isWater =
    theme === WorldTheme.GLASS_OCEAN ||
    theme === WorldTheme.EDGE_MEADOW ||
    theme === WorldTheme.BERMUDA_VOID;
  const isIce =
    theme === WorldTheme.ICE_WALL ||
    theme === WorldTheme.PENGUIN_FORTRESS ||
    theme === WorldTheme.SILICON_TUNDRA ||
    theme === WorldTheme.BOSS_ANTARCTICA;

  if (!isWater && !isIce) return;
  const pal = paletteFor(theme);

  if (isWater) {
    const baseY = height * 0.84;
    const layers = [
      { offset: 0, amp: 5, freq: 0.018, speed: 1.4, parallax: 0.25, alpha: 0.26, col: pal.domeAccent },
      { offset: 14, amp: 6, freq: 0.024, speed: -1.9, parallax: 0.42, alpha: 0.34, col: '#0EA5E9' },
      { offset: 28, amp: 4, freq: 0.032, speed: 2.3, parallax: 0.58, alpha: 0.28, col: '#38BDF8' },
    ];
    ctx.save();
    for (const l of layers) {
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width + 24; x += 24) {
        const y =
          baseY +
          l.offset +
          Math.sin((x + camX * l.parallax) * l.freq + time * l.speed) * l.amp;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fillStyle = rgba(l.col, l.alpha);
      ctx.fill();

      // Subtle crest shimmer
      ctx.strokeStyle = `rgba(224, 242, 254, ${(l.alpha * 0.72).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let x = 0; x <= width + 24; x += 24) {
        const y =
          baseY +
          l.offset +
          Math.sin((x + camX * l.parallax) * l.freq + time * l.speed) * l.amp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Animated crystalline ice horizon sheen
  const iceTop = height * 0.83;
  ctx.save();
  const iceGrad = ctx.createLinearGradient(0, iceTop, 0, height);
  iceGrad.addColorStop(0, 'rgba(186, 230, 253, 0.14)');
  iceGrad.addColorStop(0.5, 'rgba(125, 211, 252, 0.22)');
  iceGrad.addColorStop(1, 'rgba(14, 116, 144, 0.34)');
  ctx.fillStyle = iceGrad;
  ctx.fillRect(0, iceTop, width, height - iceTop);

  // Shimmering facets drifting smoothly across the ice
  const facetSpan = 160;
  for (let i = 0; i <= Math.ceil(width / facetSpan) + 1; i++) {
    const fx = (((i * facetSpan - camX * 0.38) % (width + facetSpan)) + (width + facetSpan)) % (width + facetSpan) - facetSpan * 0.5;
    const gleam = 0.08 + 0.16 * (Math.sin(time * 1.8 + i * 1.7) * 0.5 + 0.5);
    ctx.fillStyle = `rgba(240, 249, 255, ${gleam.toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(fx, height);
    ctx.lineTo(fx + 26, iceTop + 8);
    ctx.lineTo(fx + 48, iceTop + 8);
    ctx.lineTo(fx + 22, height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawCoinMagnetLines(
  ctx: CanvasRenderingContext2D,
  viewWidth: number,
  snapshot: GameSnapshot,
  camX: number,
  scale: number
): void {
  const magnetActive = snapshot.activeAbilities.some(
    (a) => a.type === SpecialAbilityType.COIN_MAGNET && a.remainingSeconds > 0
  );
  const maxRange = magnetActive ? 280 : 78;
  const px = snapshot.player.x + snapshot.player.width * 0.5;
  const py = snapshot.player.y + snapshot.player.height * 0.45;
  const psx = (px - camX) * scale;
  const psy = py * scale;

  ctx.save();
  if (magnetActive) {
    const ringR = (38 + Math.sin(snapshot.elapsedSeconds * 5) * 6) * scale;
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.28)';
    ctx.lineWidth = 2 * scale;
    ctx.setLineDash([6 * scale, 6 * scale]);
    ctx.beginPath();
    ctx.arc(psx, psy, ringR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  for (const c of snapshot.collectibles) {
    if (c.collected) continue;
    if (c.kind !== CollectibleKind.FLAT_COIN && !magnetActive) {
      continue;
    }
    const cx = c.x + 12;
    const cy = c.y + 12;
    const dist = Math.hypot(cx - px, cy - py);
    if (dist > maxRange || dist < 10) continue;
    const csx = (cx - camX) * scale;
    if (csx < -40 || csx > viewWidth + 40) continue;
    const csy = cy * scale;
    const strength = 1 - dist / maxRange;
    ctx.strokeStyle = magnetActive
      ? `rgba(192, 132, 252, ${(0.22 + strength * 0.45).toFixed(3)})`
      : `rgba(255, 214, 0, ${(0.18 + strength * 0.35).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.2, (magnetActive ? 2.2 : 1.5) * scale);
    ctx.beginPath();
    ctx.moveTo(psx, psy);
    ctx.lineTo(csx, csy);
    ctx.stroke();
  }
  ctx.restore();
}
