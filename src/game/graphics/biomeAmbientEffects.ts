import { WorldTheme } from '../../types/game';
import { paletteFor, rgba } from './themePalettes';

type ParticleKind = 'pollen' | 'snow' | 'droplet' | 'spark' | 'data' | 'ember';

function resolveParticleKind(theme: WorldTheme): ParticleKind {
  switch (theme) {
    case WorldTheme.ICE_WALL:
    case WorldTheme.PENGUIN_FORTRESS:
    case WorldTheme.BOSS_ANTARCTICA:
      return 'snow';
    case WorldTheme.GLASS_OCEAN:
    case WorldTheme.BERMUDA_VOID:
      return 'droplet';
    case WorldTheme.SILICON_TUNDRA:
    case WorldTheme.SATELLITE_FACTORY:
    case WorldTheme.BOSS_ORBIT:
      return 'data';
    case WorldTheme.EDGE_ABYSS:
    case WorldTheme.BOSS_EMPEROR:
    case WorldTheme.BOSS_ARCHITECT:
      return 'ember';
    case WorldTheme.EDGE_MEADOW:
    case WorldTheme.CARTOGRAPHY_VAULT:
      return 'pollen';
    default:
      return 'spark';
  }
}

export function drawBiomeAmbientAtmosphere(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  theme: WorldTheme,
  camX: number,
  time: number,
  reducedMotion: boolean
): void {
  const pal = paletteFor(theme);
  const kind = resolveParticleKind(theme);
  const isCompactDevice = width < 560;
  const baseCount = reducedMotion ? 8 : isCompactDevice ? 14 : 22;

  ctx.save();
  // Soft depth fog band right behind foreground platforms
  const depthFog = ctx.createLinearGradient(0, height * 0.62, 0, height);
  depthFog.addColorStop(0, 'rgba(0, 0, 0, 0)');
  depthFog.addColorStop(0.55, rgba(pal.fogTint, 0.14));
  depthFog.addColorStop(1, rgba(pal.skyTop, 0.24));
  ctx.fillStyle = depthFog;
  ctx.fillRect(0, height * 0.62, width, height * 0.38);

  const motionMult = reducedMotion ? 0.22 : 1;

  for (let i = 0; i < baseCount; i++) {
    const seed = i * 137.5;
    let vx = 8;
    let vy = -8;
    if (kind === 'snow') {
      vx = -16;
      vy = 28 + (i % 3) * 10;
    } else if (kind === 'droplet') {
      vx = Math.sin(time * 0.9 + i) * 10;
      vy = -12 - (i % 3) * 5;
    } else if (kind === 'ember') {
      vx = Math.sin(time * 1.4 + i) * 12;
      vy = -20 - (i % 4) * 6;
    } else if (kind === 'data') {
      vx = 14 + (i % 2) * 8;
      vy = Math.sin(time * 1.1 + i) * 6;
    } else {
      vx = Math.sin(time * 0.8 + i) * 12 + 6;
      vy = -6 - (i % 3) * 4;
    }

    const px =
      (((seed - camX * (0.28 + (i % 3) * 0.08) + time * vx * motionMult) % (width + 40)) +
        (width + 40)) %
        (width + 40) -
      20;
    const py =
      (((i * 97 + time * vy * motionMult) % (height + 30)) + (height + 30)) % (height + 30) - 15;
    const alpha = 0.24 + 0.28 * (0.5 + 0.5 * Math.sin(time * 1.8 * motionMult + i * 1.7));

    if (kind === 'data') {
      const len = 6 + (i % 3) * 3;
      ctx.fillStyle = rgba(pal.domeAccent, alpha * 0.85);
      ctx.fillRect(px, py, len, 2);
    } else if (kind === 'pollen') {
      const r = 2 + (i % 3) * 0.9;
      ctx.fillStyle = rgba(pal.ambientMote, alpha);
      ctx.beginPath();
      ctx.ellipse(px, py, r * 1.3, r * 0.85, time * 0.4 + i, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'droplet') {
      const r = 2.2 + (i % 3) * 1.1;
      ctx.strokeStyle = rgba(pal.domeAccent, alpha * 0.9);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      const r = kind === 'snow' ? 2.2 + (i % 2) * 1.2 : 1.9 + (i % 3) * 0.8;
      ctx.fillStyle = rgba(pal.ambientMote, alpha);
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
