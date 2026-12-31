import { GameLocale } from '../../i18n/locale';
import { GameSnapshot, WorldTheme } from '../../types/game';
import { paletteFor, rgba } from './themePalettes';

export function drawPaintedSunRays(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  theme: WorldTheme,
  time: number
): void {
  const pal = paletteFor(theme);
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const baseX = width * (0.12 + i * 0.25) + Math.sin(time * 0.18 + i * 1.4) * 28;
    const spread = 68 + (i % 2) * 34;
    const rayGrad = ctx.createLinearGradient(baseX, 0, baseX + 55, height * 0.85);
    rayGrad.addColorStop(0, rgba(pal.domeAccent, 0.08));
    rayGrad.addColorStop(0.55, rgba(pal.horizonGlow, 0.04));
    rayGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(baseX - 18, 0);
    ctx.lineTo(baseX + 24, 0);
    ctx.lineTo(baseX + spread + 90, height * 0.9);
    ctx.lineTo(baseX - spread + 40, height * 0.9);
    ctx.closePath();
    ctx.fill();
  }

  // Gentle horizon mist glow band for aerial depth
  const mistGrad = ctx.createLinearGradient(0, height * 0.56, 0, height);
  mistGrad.addColorStop(0, 'rgba(0,0,0,0)');
  mistGrad.addColorStop(0.58, rgba(pal.horizonGlow, 0.14));
  mistGrad.addColorStop(1, rgba(pal.mountainFar, 0.28));
  ctx.fillStyle = mistGrad;
  ctx.fillRect(0, height * 0.56, width, height * 0.44);

  // Soft aurora ribbons in cold / cosmic / studio skies (calm slow drift, epilepsy-safe)
  const showAurora =
    theme === WorldTheme.ICE_WALL ||
    theme === WorldTheme.PENGUIN_FORTRESS ||
    theme === WorldTheme.SILICON_TUNDRA ||
    theme === WorldTheme.BOSS_ANTARCTICA ||
    theme === WorldTheme.FIRMAMENT_DOME ||
    theme === WorldTheme.STAR_PROJECTOR ||
    theme === WorldTheme.EDGE_ABYSS;
  if (showAurora) {
    for (let r = 0; r < 2; r++) {
      ctx.beginPath();
      const baseY = height * (0.2 + r * 0.09);
      ctx.moveTo(0, baseY);
      for (let x = 0; x <= width + 40; x += 40) {
        const y = baseY + Math.sin(x * 0.006 + time * 0.32 + r * 2.1) * 18;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = r === 0 ? 'rgba(56, 239, 125, 0.14)' : 'rgba(56, 189, 248, 0.13)';
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }

  ctx.restore();
}

export function drawPaintedBiomeScenery(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  theme: WorldTheme,
  camX: number,
  time: number
): void {
  const pal = paletteFor(theme);
  ctx.save();

  // Soft rolling hills silhouette for depth (aerial perspective)
  const hillBase = height * 0.84;
  ctx.fillStyle = rgba(pal.mountainFar, 0.45);
  ctx.beginPath();
  ctx.moveTo(0, height);
  for (let x = 0; x <= width + 32; x += 32) {
    const wx = x + camX * 0.12;
    const y = hillBase - 26 - Math.sin(wx * 0.0048) * 32 - Math.cos(wx * 0.011) * 14;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  const isIce =
    theme === WorldTheme.ICE_WALL ||
    theme === WorldTheme.PENGUIN_FORTRESS ||
    theme === WorldTheme.SILICON_TUNDRA ||
    theme === WorldTheme.BOSS_ANTARCTICA;
  const isWater = theme === WorldTheme.GLASS_OCEAN || theme === WorldTheme.BERMUDA_VOID;
  const isTech =
    theme === WorldTheme.FOUCAULT_LAB ||
    theme === WorldTheme.PERSPECTIVE_TOWER ||
    theme === WorldTheme.STAR_PROJECTOR ||
    theme === WorldTheme.SATELLITE_FACTORY ||
    theme === WorldTheme.SOLAR_CLOCKWORK ||
    theme === WorldTheme.BOSS_CARTOGRAPHER;
  const isStudio =
    theme === WorldTheme.MOON_STUDIO ||
    theme === WorldTheme.BOSS_STUDIO ||
    theme === WorldTheme.BOSS_ARCHITECT ||
    theme === WorldTheme.BOSS_EMPEROR;

  const span = width + 360;
  for (let i = 0; i < 6; i++) {
    const px = ((((i * 250 - camX * 0.24) % span) + span) % span) - 140;
    const groundY = height * 0.86;

    if (isIce) {
      // Crystalline faceted ice spires with bright edge gleam
      const spireH = 66 + (i % 3) * 38;
      const w = 44 + (i % 2) * 20;
      ctx.fillStyle = rgba('#7DD3FC', 0.24);
      ctx.beginPath();
      ctx.moveTo(px - w * 0.5, groundY);
      ctx.lineTo(px, groundY - spireH);
      ctx.lineTo(px + w * 0.5, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = rgba('#E0F2FE', 0.22);
      ctx.beginPath();
      ctx.moveTo(px - w * 0.5, groundY);
      ctx.lineTo(px, groundY - spireH);
      ctx.lineTo(px + w * 0.05, groundY);
      ctx.closePath();
      ctx.fill();
    } else if (isWater) {
      // Distant lighthouse / sailing ship silhouette gently bobbing on the glass ocean
      if (i % 2 === 0) {
        const bob = Math.sin(time * 1.4 + i) * 3;
        ctx.fillStyle = rgba('#0B253A', 0.72);
        ctx.beginPath();
        ctx.moveTo(px - 22, groundY - 4 + bob);
        ctx.lineTo(px + 22, groundY - 4 + bob);
        ctx.lineTo(px + 14, groundY + 6 + bob);
        ctx.lineTo(px - 14, groundY + 6 + bob);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = rgba('#E0F2FE', 0.34);
        ctx.beginPath();
        ctx.moveTo(px - 2, groundY - 4 + bob);
        ctx.lineTo(px - 2, groundY - 36 + bob);
        ctx.lineTo(px + 16, groundY - 12 + bob);
        ctx.closePath();
        ctx.fill();
      } else {
        // Glowing lighthouse beacon
        ctx.fillStyle = rgba('#112D44', 0.8);
        ctx.fillRect(px - 8, groundY - 54, 16, 58);
        const beam = 0.14 + 0.1 * Math.sin(time * 2.2 + i);
        ctx.fillStyle = `rgba(255, 224, 102, ${beam.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(px, groundY - 50);
        ctx.lineTo(px + 95, groundY - 72);
        ctx.lineTo(px + 95, groundY - 28);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FFE875';
        ctx.beginPath();
        ctx.arc(px, groundY - 50, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (isTech) {
      // Observatory domes with warm glowing windows
      const r = 24 + (i % 2) * 14;
      ctx.fillStyle = rgba(pal.mountainNear, 0.72);
      ctx.fillRect(px - r, groundY - 28, r * 2, 34);
      ctx.beginPath();
      ctx.arc(px, groundY - 28, r, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = rgba(pal.domeAccent, 0.35);
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = rgba('#FFE066', 0.55);
      ctx.fillRect(px - 5, groundY - 16, 10, 10);
    } else if (isStudio) {
      // Floating neon firmament rings
      const ry = height * (0.42 + (i % 3) * 0.11) + Math.sin(time * 1.1 + i) * 6;
      ctx.strokeStyle = rgba(pal.domeAccent, 0.24);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(px, ry, 28 + (i % 2) * 12, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Stylized layered pine trees & distant warm lanterns for meadow / vault
      const th = 38 + (i % 3) * 18;
      ctx.fillStyle = rgba('#0B2A2B', 0.65);
      ctx.fillRect(px - 3, groundY - 12, 6, 16);
      ctx.beginPath();
      ctx.moveTo(px - 20, groundY - 10);
      ctx.lineTo(px, groundY - th - 10);
      ctx.lineTo(px + 20, groundY - 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = rgba(pal.horizonGlow, 0.18);
      ctx.beginPath();
      ctx.moveTo(px - 14, groundY - 24);
      ctx.lineTo(px, groundY - th - 14);
      ctx.lineTo(px + 14, groundY - 24);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Soft drifting ambient dust motes / warm fireflies for living painted atmosphere
  for (let m = 0; m < 10; m++) {
    const mx = ((((m * 173 - camX * 0.32 + time * (10 + (m % 3) * 4)) % (width + 60)) + (width + 60)) % (width + 60)) - 30;
    const my = height * (0.26 + ((m * 0.17) % 0.56)) + Math.sin(time * 0.9 + m * 1.6) * 14;
    const alpha = 0.22 + 0.18 * Math.sin(time * 1.3 + m * 2.3);
    const radius = 1.8 + (m % 3) * 1.1;
    const colHex = isIce ? '#E0F7FF' : isTech || isStudio ? pal.domeAccent : '#FFE875';
    ctx.fillStyle = rgba(colHex, alpha);
    ctx.beginPath();
    ctx.arc(mx, my, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawPlatformThemeDecor(
  ctx: CanvasRenderingContext2D,
  theme: WorldTheme,
  sx: number,
  sy: number,
  sw: number,
  scale: number,
  seed: number,
  time: number
): void {
  if (sw < 54 * scale) return;
  const isIce =
    theme === WorldTheme.ICE_WALL ||
    theme === WorldTheme.PENGUIN_FORTRESS ||
    theme === WorldTheme.SILICON_TUNDRA ||
    theme === WorldTheme.BOSS_ANTARCTICA;
  const isTech =
    theme === WorldTheme.FOUCAULT_LAB ||
    theme === WorldTheme.SATELLITE_FACTORY ||
    theme === WorldTheme.SOLAR_CLOCKWORK ||
    theme === WorldTheme.BOSS_CARTOGRAPHER ||
    theme === WorldTheme.STAR_PROJECTOR;

  ctx.save();
  const count = Math.min(5, Math.max(1, Math.floor(sw / (76 * scale))));
  for (let i = 0; i < count; i++) {
    const frac = (i + 0.5) / count;
    const dx = sx + sw * frac + Math.sin(seed + i * 2.1) * 6 * scale;
    if (isIce) {
      // Little shimmering snow crystal tuft
      ctx.fillStyle = 'rgba(224, 247, 255, 0.85)';
      ctx.beginPath();
      ctx.moveTo(dx - 3 * scale, sy);
      ctx.lineTo(dx, sy - 7 * scale);
      ctx.lineTo(dx + 3 * scale, sy);
      ctx.closePath();
      ctx.fill();
    } else if (isTech) {
      // Glowing little beacon rivet
      const pulse = 0.55 + 0.4 * Math.sin(time * 3 + seed + i);
      ctx.fillStyle = `rgba(0, 229, 255, ${pulse.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(dx, sy - 2 * scale, 2.2 * scale, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Cute grass blades + occasional tiny flower
      ctx.strokeStyle = 'rgba(99, 255, 132, 0.78)';
      ctx.lineWidth = Math.max(1.2, 1.8 * scale);
      ctx.beginPath();
      ctx.moveTo(dx, sy);
      ctx.lineTo(dx - 3 * scale, sy - 6 * scale);
      ctx.moveTo(dx, sy);
      ctx.lineTo(dx + 2.5 * scale, sy - 7 * scale);
      ctx.stroke();
      if ((i + Math.round(seed)) % 2 === 0) {
        ctx.fillStyle = (i % 4 === 0) ? '#FFD600' : '#FF85A1';
        ctx.beginPath();
        ctx.arc(dx + 2.5 * scale, sy - 7.5 * scale, 2 * scale, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

export function drawBossArenaGate(
  ctx: CanvasRenderingContext2D,
  viewWidth: number,
  snapshot: GameSnapshot,
  camX: number,
  scale: number
): void {
  if (snapshot.isBonusBoss || snapshot.portalUnlocked) return;
  const x = (snapshot.bossArenaTriggerX - camX) * scale;
  if (x < -80 || x > viewWidth + 80) return;

  const ready = snapshot.bossArenaReady || snapshot.scoreBossEncounterActive;
  const t = snapshot.elapsedSeconds;
  const pillarTop = Math.max(30, snapshot.portalY * scale - 110 * scale);
  const pillarBottom = snapshot.worldHeight * scale;
  const rgb = ready ? '255, 122, 0' : '148, 163, 184';

  ctx.save();
  // Soft vertical beam marking the final Boss Arena threshold
  const beamW = (ready ? 36 : 18) * scale;
  const beamGrad = ctx.createLinearGradient(x - beamW * 0.5, 0, x + beamW * 0.5, 0);
  beamGrad.addColorStop(0, 'rgba(0,0,0,0)');
  beamGrad.addColorStop(0.5, `rgba(${rgb}, ${(ready ? 0.28 + Math.sin(t * 4) * 0.08 : 0.12).toFixed(3)})`);
  beamGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = beamGrad;
  ctx.fillRect(x - beamW * 0.5, pillarTop, beamW, pillarBottom - pillarTop);

  // Subtle dashed center line
  ctx.strokeStyle = `rgba(${rgb}, ${(ready ? 0.72 : 0.3).toFixed(3)})`;
  ctx.lineWidth = Math.max(1.5, 2.2 * scale);
  ctx.setLineDash([8 * scale, 6 * scale]);
  ctx.beginPath();
  ctx.moveTo(x, pillarTop + 26 * scale);
  ctx.lineTo(x, pillarBottom);
  ctx.stroke();
  ctx.setLineDash([]);

  // Clear floating "BOSS ARÉNA" sign above the gate
  if (ready) {
    const label = GameLocale.tr('BOSS ARÉNA', 'BOSS ARENA');
    ctx.font = '800 13px "Plus Jakarta Sans", system-ui, sans-serif';
    const tw = ctx.measureText(label).width;
    const bw = tw + 22;
    const bh = 26;
    const ly = pillarTop + Math.sin(t * 3.5) * 4;
    ctx.fillStyle = 'rgba(24, 10, 6, 0.9)';
    ctx.strokeStyle = '#FF9F1C';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(x - bw * 0.5, ly, bw, bh, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFE875';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, ly + bh * 0.5 + 0.5);
  }
  ctx.restore();
}
