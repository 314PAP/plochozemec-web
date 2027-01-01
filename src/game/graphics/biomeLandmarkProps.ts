import { GameSnapshot, PlatformType, WorldTheme } from '../../types/game';
import { paletteFor, rgba } from './themePalettes';
import { roundRectPath } from './skyDrawers';

function drawPropPenguin(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, t: number): void {
  const waddle = Math.sin(t * 2.4 + x * 0.05) * 2.5 * scale;
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.ellipse(x, y - 10 * scale, 6.5 * scale, 10 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.ellipse(x + 1 * scale, y - 9 * scale, 4 * scale, 7 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.moveTo(x + 4 * scale, y - 15 * scale);
  ctx.lineTo(x + 9 * scale, y - 13.5 * scale);
  ctx.lineTo(x + 4 * scale, y - 12 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2.4 * scale;
  ctx.beginPath();
  ctx.moveTo(x - 5 * scale, y - 12 * scale);
  ctx.lineTo(x - 9 * scale, y - 8 * scale + waddle);
  ctx.stroke();
}

function drawPropLamp(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, glowHex: string, t: number): void {
  ctx.fillStyle = '#334155';
  ctx.fillRect(x - 1.5 * scale, y - 28 * scale, 3 * scale, 28 * scale);
  ctx.fillStyle = glowHex;
  roundRectPath(ctx, x - 4.5 * scale, y - 34 * scale, 9 * scale, 7 * scale, 2 * scale);
  ctx.fill();
  const pulse = 0.22 + 0.06 * Math.sin(t * 2.2 + x * 0.03);
  const g = ctx.createRadialGradient(x, y - 30 * scale, 0, x, y - 30 * scale, 20 * scale);
  g.addColorStop(0, rgba(glowHex, pulse));
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y - 30 * scale, 20 * scale, 0, Math.PI * 2);
  ctx.fill();
}

function drawPropTripodInstrument(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, accentHex: string): void {
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 1.8 * scale;
  ctx.beginPath();
  ctx.moveTo(x, y - 16 * scale);
  ctx.lineTo(x - 7 * scale, y);
  ctx.moveTo(x, y - 16 * scale);
  ctx.lineTo(x + 7 * scale, y);
  ctx.stroke();
  ctx.fillStyle = '#E2E8F0';
  roundRectPath(ctx, x - 6 * scale, y - 22 * scale, 13 * scale, 5 * scale, 1.5 * scale);
  ctx.fill();
  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.arc(x + 6 * scale, y - 19.5 * scale, 2 * scale, 0, Math.PI * 2);
  ctx.fill();
}

function drawPropRadioDish(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, accentHex: string, t: number): void {
  ctx.fillStyle = '#334155';
  ctx.fillRect(x - 2 * scale, y - 16 * scale, 4 * scale, 16 * scale);
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2.4 * scale;
  ctx.beginPath();
  ctx.arc(x, y - 20 * scale, 10 * scale, Math.PI * 0.9, Math.PI * 1.9);
  ctx.stroke();
  ctx.fillStyle = accentHex;
  const blink = 0.55 + 0.35 * Math.sin(t * 2.5 + x * 0.02);
  ctx.globalAlpha = blink;
  ctx.beginPath();
  ctx.arc(x + 2 * scale, y - 27 * scale, 2.2 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawPropArchiveBooks(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, accentHex: string): void {
  const colors = ['#854D0E', '#1E3A8A', '#7F1D1D'];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = colors[i];
    roundRectPath(ctx, x - 7 * scale + i * 0.5 * scale, y - (i + 1) * 4.5 * scale, 14 * scale, 4 * scale, 1 * scale);
    ctx.fill();
  }
  ctx.fillStyle = accentHex;
  ctx.fillRect(x - 5 * scale, y - 15 * scale, 10 * scale, 2 * scale);
}

export function drawBiomeLandmarkProps(
  ctx: CanvasRenderingContext2D,
  viewWidth: number,
  snapshot: GameSnapshot,
  camX: number,
  scale: number
): void {
  const pal = paletteFor(snapshot.worldTheme);
  const t = snapshot.elapsedSeconds;

  ctx.save();
  for (let idx = 0; idx < snapshot.platforms.length; idx++) {
    const p = snapshot.platforms[idx];
    if (p.type !== PlatformType.SOLID || p.width < 110 || p.isFadedOut) continue;
    // Place decorative prop near a quiet edge of every 2nd qualifying platform
    if (idx % 2 !== 0) continue;
    const worldPropX = p.x + Math.min(p.width - 26, Math.max(24, (p.width * 0.16) + ((idx * 19) % 24)));
    // Keep clear of portal or checkpoint
    if (Math.abs(worldPropX - snapshot.portalX) < 64) continue;
    if (snapshot.hasCheckpoint && Math.abs(worldPropX - snapshot.checkpointX) < 52) continue;

    const sx = (worldPropX - camX) * scale;
    if (sx < -40 || sx > viewWidth + 40) continue;
    const sy = p.y * scale;

    switch (snapshot.worldTheme) {
      case WorldTheme.ICE_WALL:
      case WorldTheme.PENGUIN_FORTRESS:
      case WorldTheme.BOSS_ANTARCTICA:
        drawPropPenguin(ctx, sx, sy, scale, t);
        break;
      case WorldTheme.CARTOGRAPHY_VAULT:
      case WorldTheme.HYPERBOREA_CORE:
      case WorldTheme.BOSS_CARTOGRAPHER:
        drawPropArchiveBooks(ctx, sx, sy, scale, pal.domeAccent);
        break;
      case WorldTheme.SATELLITE_FACTORY:
      case WorldTheme.SILICON_TUNDRA:
      case WorldTheme.BOSS_ORBIT:
        drawPropRadioDish(ctx, sx, sy, scale, pal.domeAccent, t);
        break;
      case WorldTheme.FOUCAULT_LAB:
      case WorldTheme.MOON_STUDIO:
      case WorldTheme.PERSPECTIVE_TOWER:
      case WorldTheme.BOSS_STUDIO:
        drawPropTripodInstrument(ctx, sx, sy, scale, pal.domeAccent);
        break;
      default:
        drawPropLamp(ctx, sx, sy, scale, pal.ambientMote, t);
        break;
    }
  }
  ctx.restore();
}
