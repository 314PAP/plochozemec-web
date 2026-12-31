import { WeatherState, WeatherType, WorldTheme } from "../../types/game";
import { drawBiomeHorizonWaterOrIce, drawVolumetricClouds } from "./biomeDecorDrawers";
import { drawPaintedBiomeScenery, drawPaintedSunRays } from "./paintedWorldRenderer";
import { paletteFor, rgba } from "./themePalettes";
export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, rad);
}

export function drawParallaxBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  theme: WorldTheme,
  camX: number,
  time: number
): void {
  const pal = paletteFor(theme);

  // Sky vertical gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
  skyGrad.addColorStop(0, pal.skyTop);
  skyGrad.addColorStop(0.52, pal.skyMid);
  skyGrad.addColorStop(0.86, pal.skyHorizon);
  skyGrad.addColorStop(1, pal.mountainFar);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle dome glow
  const nebula = ctx.createRadialGradient(
    width * 0.5,
    height * 0.22,
    0,
    width * 0.5,
    height * 0.22,
    width * 0.62
  );
  nebula.addColorStop(0, rgba(pal.domeAccent, 0.14));
  nebula.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = nebula;
  ctx.fillRect(0, 0, width, height);

  // Firmament dome arc & meridian ticks
  const outerX = -width * 0.12;
  const outerY = 6;
  const outerW = width * 1.24;
  const outerH = height * 0.78;
  const cx = width * 0.5;
  const cy = outerY + outerH * 0.5;
  const rx = outerW * 0.5;
  const ry = outerH * 0.5;

  ctx.save();
  ctx.strokeStyle = rgba(pal.domeAccent, 0.28);
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, Math.PI, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(cx, 18 + (height * 0.71) * 0.5, (width * 1.16) * 0.5, (height * 0.71) * 0.5, 0, Math.PI * 1.02, Math.PI * 1.98);
  ctx.stroke();

  ctx.strokeStyle = rgba(pal.domeAccent, 0.22);
  ctx.lineWidth = 1.6;
  for (let tick = 1; tick <= 11; tick++) {
    const angleDeg = 190 + tick * 14 + Math.sin(time * 0.12) * 0.8;
    const rad = (angleDeg * Math.PI) / 180;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * rx, cy + Math.sin(rad) * ry);
    ctx.lineTo(cx + Math.cos(rad) * rx * 0.94, cy + Math.sin(rad) * ry * 0.94);
    ctx.stroke();
  }
  ctx.restore();

  // Aurora ribbons in ice & dome biomes
  if (
    theme === WorldTheme.ICE_WALL ||
    theme === WorldTheme.PENGUIN_FORTRESS ||
    theme === WorldTheme.SILICON_TUNDRA ||
    theme === WorldTheme.BOSS_ANTARCTICA ||
    theme === WorldTheme.FIRMAMENT_DOME ||
    theme === WorldTheme.HYPERBOREA_CORE
  ) {
    for (let band = 0; band < 2; band++) {
      const baseY = height * (0.2 + band * 0.08);
      const steps = 12;
      const stepW = width / steps;
      ctx.save();
      ctx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const x = s * stepW;
        const y = baseY + Math.sin(time * (0.7 + band * 0.25) + s * 0.65 + band * 1.9) * 18;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let s = steps; s >= 0; s--) {
        const x = s * stepW;
        const wave = Math.sin(time * (0.7 + band * 0.25) + s * 0.65 + band * 1.9) * 18;
        ctx.lineTo(x, baseY + wave + 26 + band * 10);
      }
      ctx.closePath();
      const aurGrad = ctx.createLinearGradient(0, baseY - 22, 0, baseY + 58);
      aurGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      aurGrad.addColorStop(0.5, rgba(band === 0 ? pal.horizonGlow : pal.domeAccent, 0.16));
      aurGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aurGrad;
      ctx.fill();
      ctx.restore();
    }
  }

  // Stars & constellations
  let prevX = -1;
  let prevY = -1;
  for (let i = 0; i <= 38; i++) {
    const sx = (((i * 157 - camX * 0.14) % width) + width) % width;
    const sy = 14 + ((i * 61) % Math.max(20, height * 0.56));
    const phase = Math.sin(time * 2.8 + i * 1.37) * 0.5 + 0.5;
    const starSize = i % 7 === 0 ? 4 + phase * 2.5 : 2 + phase * 2.2;
    const starHex = i % 5 === 0 ? pal.domeAccent : i % 3 === 0 ? '#FFE599' : '#F4F8FF';
    const starAlpha = i % 5 === 0 ? 0.45 + phase * 0.5 : i % 3 === 0 ? 0.35 + phase * 0.48 : 0.28 + phase * 0.58;
    ctx.fillStyle = rgba(starHex, starAlpha);
    ctx.fillRect(sx, sy, starSize, starSize);
    if (i % 7 === 0) {
      ctx.strokeStyle = rgba(starHex, 0.35 * phase);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(sx - 5, sy + starSize * 0.5);
      ctx.lineTo(sx + starSize + 5, sy + starSize * 0.5);
      ctx.moveTo(sx + starSize * 0.5, sy - 5);
      ctx.lineTo(sx + starSize * 0.5, sy + starSize + 5);
      ctx.stroke();
      if (prevX >= 0 && Math.abs(sx - prevX) < 180) {
        ctx.strokeStyle = rgba(pal.domeAccent, 0.11);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(sx + 2, sy + 2);
        ctx.stroke();
      }
      prevX = sx + 2;
      prevY = sy + 2;
    }
  }

  // Occasional shooting star
  const meteorCycle = (time * 0.24) % 1;
  if (meteorCycle < 0.22) {
    const t = meteorCycle / 0.22;
    const mx = width * (0.18 + t * 0.58);
    const my = height * (0.08 + t * 0.22);
    const alpha = Math.max(0, Math.min(1, Math.sin(t * Math.PI))) * 0.75;
    const mGrad = ctx.createLinearGradient(mx, my, mx - 44, my - 18);
    mGrad.addColorStop(0, `rgba(255, 255, 255, ${alpha.toFixed(3)})`);
    mGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.strokeStyle = mGrad;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(mx - 44, my - 18);
    ctx.stroke();
  }

  // Local Sun & Moon circling above the disk
  const sunX = width * 0.5 + Math.cos(time * 0.3) * (width * 0.34);
  const sunY = height * 0.17 + Math.sin(time * 0.6) * 16;

  ctx.save();
  const beamGrad = ctx.createLinearGradient(0, sunY, 0, height);
  beamGrad.addColorStop(0, 'rgba(255, 214, 0, 0.14)');
  beamGrad.addColorStop(0.5, rgba(pal.domeAccent, 0.04));
  beamGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(sunX - 10, sunY + 4);
  ctx.lineTo(sunX + 10, sunY + 4);
  ctx.lineTo(sunX + 95, height);
  ctx.lineTo(sunX - 55, height);
  ctx.closePath();
  ctx.fill();

  const sunHalo = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, 68);
  sunHalo.addColorStop(0, 'rgba(255, 224, 102, 0.44)');
  sunHalo.addColorStop(0.5, 'rgba(255, 214, 0, 0.13)');
  sunHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sunHalo;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 68, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFEA85';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(sunX - 2, sunY - 2, 6.5, 0, Math.PI * 2);
  ctx.fill();

  const moonX = width * 0.5 - Math.cos(time * 0.3) * (width * 0.34);
  const moonY = height * 0.17 - Math.sin(time * 0.6) * 16;
  const moonHalo = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, 44);
  moonHalo.addColorStop(0, 'rgba(168, 230, 255, 0.28)');
  moonHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = moonHalo;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#E0F7FF';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = rgba(pal.skyMid, 0.68);
  ctx.beginPath();
  ctx.arc(moonX + 4.5, moonY - 1.5, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawVolumetricClouds(ctx, width, height, theme, camX, time);
  drawPaintedSunRays(ctx, width, height, theme, time);

  // Biome landmarks
  if (theme === WorldTheme.MOON_STUDIO || theme === WorldTheme.BOSS_STUDIO) {
    for (let i = 0; i < 3; i++) {
      const baseX = width * (0.2 + i * 0.3);
      const sweep = Math.sin(time * (0.8 + i * 0.3) + i) * 110;
      const spotGrad = ctx.createLinearGradient(0, 0, 0, height);
      spotGrad.addColorStop(0, rgba(pal.domeAccent, 0.16));
      spotGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = spotGrad;
      ctx.beginPath();
      ctx.moveTo(baseX - 8, 0);
      ctx.lineTo(baseX + 8, 0);
      ctx.lineTo(baseX + sweep + 70, height);
      ctx.lineTo(baseX + sweep - 70, height);
      ctx.closePath();
      ctx.fill();
    }
  } else if (
    theme === WorldTheme.SOLAR_CLOCKWORK ||
    theme === WorldTheme.BOSS_CARTOGRAPHER ||
    theme === WorldTheme.FOUCAULT_LAB ||
    theme === WorldTheme.STAR_PROJECTOR
  ) {
    const clockX = width * 0.5 - ((camX * 0.04) % 120);
    const clockY = height * 0.42;
    const r = Math.min(width, height) * 0.32;
    ctx.save();
    ctx.translate(clockX, clockY);
    ctx.rotate((time * 8 * Math.PI) / 180);
    ctx.strokeStyle = rgba(pal.domeAccent, 0.14);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = rgba(pal.domeAccent, 0.1);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = rgba(pal.domeAccent, 0.14);
    ctx.lineWidth = 3;
    for (let k = 0; k < 8; k++) {
      const a = k * 0.7854;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72);
      ctx.lineTo(Math.cos(a) * (r + 10), Math.sin(a) * (r + 10));
      ctx.stroke();
    }
    ctx.restore();
  } else if (theme === WorldTheme.HYPERBOREA_CORE || theme === WorldTheme.CARTOGRAPHY_VAULT) {
    const spireX = width * 0.5 - ((camX * 0.08) % 160);
    const topY = height * 0.24;
    ctx.fillStyle = rgba(pal.mountainFar, 0.85);
    ctx.beginPath();
    ctx.moveTo(spireX - 58, height);
    ctx.lineTo(spireX, topY);
    ctx.lineTo(spireX + 58, height);
    ctx.closePath();
    ctx.fill();
    const ringR = 16 + ((time * 24) % 34);
    const ringAlpha = (1 - ((time * 24) % 34) / 34) * 0.38;
    ctx.strokeStyle = rgba(pal.horizonGlow, ringAlpha);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(spireX, topY, ringR, 0, Math.PI * 2);
    ctx.stroke();
  } else if (theme === WorldTheme.SATELLITE_FACTORY) {
    for (let i = 0; i < 3; i++) {
      const span = width + 180;
      const bx = (((i * 290 + 90 - camX * 0.14) % span) + span) % span - 90;
      const by = height * (0.26 + (i % 2) * 0.12) + Math.sin(time * 1.4 + i * 2) * 8;
      ctx.fillStyle = rgba(pal.domeAccent, 0.18);
      ctx.beginPath();
      ctx.arc(bx, by, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(bx, by + 13);
      ctx.lineTo(bx, by + 26);
      ctx.stroke();
      ctx.fillStyle = 'rgba(168, 230, 255, 0.2)';
      ctx.fillRect(bx - 6, by + 26, 12, 5);
    }
  }

  // Far mountain ridge
  for (let i = 0; i <= 7; i++) {
    const span = width + 260;
    const mx = (((i * 210 - camX * 0.18) % span) + span) % span - 130;
    const peakHeight = 98 + (i % 3) * 44;
    ctx.fillStyle = rgba(pal.mountainFar, 0.72);
    ctx.beginPath();
    ctx.moveTo(mx, height);
    ctx.lineTo(mx + 115, height - peakHeight);
    ctx.lineTo(mx + 230, height);
    ctx.closePath();
    ctx.fill();
  }

  // Near mountain ridge + highlights
  for (let i = 0; i <= 8; i++) {
    const span = width + 240;
    const mx = (((i * 220 - camX * 0.34) % span) + span) % span - 120;
    const peakHeight = 68 + (i % 3) * 34;
    ctx.fillStyle = rgba(pal.mountainNear, 0.8);
    ctx.beginPath();
    ctx.moveTo(mx, height);
    ctx.lineTo(mx + 92, height - peakHeight);
    ctx.lineTo(mx + 184, height);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = rgba(pal.domeAccent, 0.22);
    ctx.beginPath();
    ctx.moveTo(mx + 62, height - peakHeight + 22);
    ctx.lineTo(mx + 92, height - peakHeight);
    ctx.lineTo(mx + 118, height - peakHeight + 24);
    ctx.lineTo(mx + 92, height - peakHeight + 14);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = rgba(pal.domeAccent, 0.32);
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(mx, height);
    ctx.lineTo(mx + 92, height - peakHeight);
    ctx.stroke();
  }

  // Rich painted biome scenery (pines, lighthouses, domes, ice spires, neon rings)
  drawPaintedBiomeScenery(ctx, width, height, theme, camX, time);

  // Animated water waves / ice sheen at the horizon
  drawBiomeHorizonWaterOrIce(ctx, width, height, theme, camX, time);

  // Horizon mist glow
  const hGlow = ctx.createLinearGradient(0, height * 0.7, 0, height);
  hGlow.addColorStop(0, 'rgba(0, 0, 0, 0)');
  hGlow.addColorStop(1, rgba(pal.horizonGlow, 0.14));
  ctx.fillStyle = hGlow;
  ctx.fillRect(0, height * 0.7, width, height * 0.3);

  // Ambient floating motes
  const isSnow =
    theme === WorldTheme.ICE_WALL ||
    theme === WorldTheme.PENGUIN_FORTRESS ||
    theme === WorldTheme.SILICON_TUNDRA ||
    theme === WorldTheme.BOSS_ANTARCTICA;
  const count = isSnow ? 22 : 14;
  for (let i = 0; i < count; i++) {
    const driftX = isSnow ? -time * 22 : Math.sin(time * 1.2 + i) * 14;
    const driftY = isSnow ? time * (32 + (i % 3) * 12) : -time * (10 + (i % 3) * 6);
    const x = (((i * 119 + driftX) % width) + width) % width;
    const y = (((i * 83 + driftY) % height) + height) % height;
    const alpha = 0.22 + 0.4 * (Math.sin(time * 2.5 + i * 1.9) * 0.5 + 0.5);
    const moteSize = isSnow ? 2.5 + (i % 2) * 1.5 : 2.2 + (i % 3) * 0.9;
    ctx.fillStyle = rgba(pal.ambientMote, alpha);
    ctx.fillRect(x, y, moteSize, moteSize);
  }
}
