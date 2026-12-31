import { EnemyKind, Particle, ParticleShape } from '../../types/game';

export const MAX_ACTIVE_PARTICLES = 260;

function trimToCap(out: Particle[]): void {
  if (out.length > MAX_ACTIVE_PARTICLES) {
    out.splice(0, out.length - MAX_ACTIVE_PARTICLES);
  }
}

export function emitSwatterSwing(
  originX: number,
  originY: number,
  facingRight: boolean,
  curvedActive: boolean,
  out: Particle[]
): void {
  const dir = facingRight ? 1 : -1;
  const primary = curvedActive ? 0xffffd600 : 0xffff3d57;
  const secondary = curvedActive ? 0xfffff3b0 : 0xfff4f8ff;
  const count = 6;
  for (let i = 0; i < count; i++) {
    const t = i / Math.max(1, count - 1);
    const offsetAngle = -0.75 + t * 1.5;
    const speed = 130 + t * 70;
    out.push({
      x: originX + dir * (10 + t * 18),
      y: originY + (t - 0.5) * 26,
      vx: dir * Math.cos(offsetAngle) * speed,
      vy: Math.sin(offsetAngle) * speed - 20,
      colorArgb: i % 2 === 0 ? primary : secondary,
      size: i % 2 === 0 ? 5 : 4,
      life: 0.22,
      maxLife: 0.22,
      shape: ParticleShape.PIXEL_SPARK,
      gravityFactor: 0.12,
      drag: 4.5,
      expandRate: 0,
    });
  }
  trimToCap(out);
}

export function emitSwatterImpact(
  cx: number,
  cy: number,
  accentColorArgb: number,
  count: number,
  includeRing: boolean,
  out: Particle[]
): void {
  if (includeRing) {
    out.push({
      x: cx,
      y: cy,
      vx: 0,
      vy: 0,
      colorArgb: accentColorArgb,
      size: 10,
      life: 0.26,
      maxLife: 0.26,
      shape: ParticleShape.PIXEL_RING,
      gravityFactor: 0,
      drag: 0,
      expandRate: 160,
    });
  }
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * 6.283 + (Math.random() - 0.5) * 0.28;
    const speed = 150 + Math.random() * 190;
    const sparkColor = i % 3 === 0 ? 0xfff4f8ff : accentColorArgb;
    out.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 35,
      colorArgb: sparkColor,
      size: i % 2 === 0 ? 6 : 4,
      life: 0.34 + Math.random() * 0.14,
      maxLife: 0.48,
      shape: i % 2 === 0 ? ParticleShape.PIXEL_SPARK : ParticleShape.PIXEL_SQUARE,
      gravityFactor: 0.45,
      drag: 3.2,
      expandRate: 0,
    });
  }
  trimToCap(out);
}

export function emitGlobeShatter(
  cx: number,
  cy: number,
  enemyKind: EnemyKind,
  isBoss: boolean,
  out: Particle[]
): void {
  out.push({
    x: cx,
    y: cy,
    vx: 0,
    vy: 0,
    colorArgb: isBoss ? 0xffffd600 : 0xff39e75f,
    size: 14,
    life: isBoss ? 0.44 : 0.32,
    maxLife: isBoss ? 0.44 : 0.32,
    shape: ParticleShape.PIXEL_RING,
    gravityFactor: 0,
    drag: 0,
    expandRate: isBoss ? 260 : 185,
  });
  if (isBoss) {
    out.push({
      x: cx,
      y: cy,
      vx: 0,
      vy: 0,
      colorArgb: 0xff00e5ff,
      size: 8,
      life: 0.38,
      maxLife: 0.38,
      shape: ParticleShape.PIXEL_RING,
      gravityFactor: 0,
      drag: 0,
      expandRate: 190,
    });
  }

  let specialAccent = 0xff0088ff;
  if (enemyKind === EnemyKind.SHOCK_GLOBER) specialAccent = 0xff9d4edd;
  else if (enemyKind === EnemyKind.CURVED_GLOBER) specialAccent = 0xffffd600;
  else if (enemyKind === EnemyKind.SKATER_GLOBER) specialAccent = 0xffa8e6ff;
  else if (enemyKind === EnemyKind.BOSS_SCORE_GLOBER) specialAccent = 0xffff6d00;
  else if (enemyKind === EnemyKind.BOSS_FIRMAMENT_EMPEROR) specialAccent = 0xffff2a85;

  const shardPalette = [0xff0088ff, 0xff39e75f, 0xfff4f8ff, specialAccent];
  const shardCount = isBoss ? 28 : 14;
  for (let i = 0; i < shardCount; i++) {
    const angle = (i / shardCount) * 6.283 + (Math.random() - 0.5) * 0.35;
    const speed = (isBoss ? 140 : 95) + Math.random() * 175;
    out.push({
      x: cx + (Math.random() - 0.5) * 10,
      y: cy + (Math.random() - 0.5) * 10,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (115 + Math.random() * 75),
      colorArgb: shardPalette[i % shardPalette.length],
      size: isBoss ? 8 : 6.5,
      life: 0.65 + Math.random() * 0.25,
      maxLife: 0.9,
      shape: ParticleShape.GLOBE_SHARD,
      gravityFactor: 1.25,
      drag: 0.8,
      expandRate: 0,
    });
  }

  const sparkCount = isBoss ? 16 : 8;
  for (let i = 0; i < sparkCount; i++) {
    const angle = (i / sparkCount) * 6.283;
    const speed = 180 + Math.random() * 140;
    out.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      colorArgb: i % 2 === 0 ? 0xffffd600 : 0xff00e5ff,
      size: 5,
      life: 0.32,
      maxLife: 0.32,
      shape: ParticleShape.PIXEL_SPARK,
      gravityFactor: 0.25,
      drag: 3.5,
      expandRate: 0,
    });
  }
  trimToCap(out);
}

export function emitShieldCrack(
  cx: number,
  cy: number,
  fullBreak: boolean,
  out: Particle[]
): void {
  out.push({
    x: cx,
    y: cy,
    vx: 0,
    vy: 0,
    colorArgb: fullBreak ? 0xff00e5ff : 0xffff2a85,
    size: 14,
    life: 0.36,
    maxLife: 0.36,
    shape: ParticleShape.PIXEL_RING,
    gravityFactor: 0,
    drag: 0,
    expandRate: fullBreak ? 235 : 170,
  });
  const count = fullBreak ? 18 : 12;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * 6.283;
    const speed = 130 + Math.random() * 165;
    out.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 75,
      colorArgb: i % 2 === 0 ? 0xff00e5ff : 0xffff2a85,
      size: 6.5,
      life: 0.55,
      maxLife: 0.55,
      shape: ParticleShape.GLOBE_SHARD,
      gravityFactor: 0.95,
      drag: 1.2,
      expandRate: 0,
    });
  }
  trimToCap(out);
}

export function emitCollectibleBurst(
  cx: number,
  cy: number,
  healed: boolean,
  out: Particle[]
): void {
  const primary = healed ? 0xff39e75f : 0xffffd600;
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * 6.283;
    const speed = 75 + Math.random() * 110;
    out.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 95,
      colorArgb: i % 3 === 0 ? 0xfff4f8ff : primary,
      size: i % 2 === 0 ? 5.5 : 4,
      life: 0.48,
      maxLife: 0.48,
      shape: i % 2 === 0 ? ParticleShape.PIXEL_SPARK : ParticleShape.PIXEL_SQUARE,
      gravityFactor: 0.55,
      drag: 2.0,
      expandRate: 0,
    });
  }
  trimToCap(out);
}

export function emitGravityShockActivation(cx: number, cy: number, out: Particle[]): void {
  out.push({
    x: cx,
    y: cy,
    vx: 0,
    vy: 0,
    colorArgb: 0xff9d4edd,
    size: 18,
    life: 0.45,
    maxLife: 0.45,
    shape: ParticleShape.PIXEL_RING,
    gravityFactor: 0,
    drag: 0,
    expandRate: 320,
  });
  out.push({
    x: cx,
    y: cy,
    vx: 0,
    vy: 0,
    colorArgb: 0xff00e5ff,
    size: 10,
    life: 0.36,
    maxLife: 0.36,
    shape: ParticleShape.PIXEL_RING,
    gravityFactor: 0,
    drag: 0,
    expandRate: 240,
  });
  trimToCap(out);
}

export function emitDustBurst(
  cx: number,
  bottomY: number,
  colorArgb = 0xffd9e6ff,
  count = 7,
  out: Particle[]
): void {
  for (let i = 0; i < count; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const speedX = side * (35 + Math.random() * 75);
    const speedY = -(25 + Math.random() * 65);
    out.push({
      x: cx + (Math.random() - 0.5) * 16,
      y: bottomY - 3,
      vx: speedX,
      vy: speedY,
      colorArgb,
      size: i % 2 === 0 ? 5 : 4,
      life: 0.28 + Math.random() * 0.12,
      maxLife: 0.4,
      shape: ParticleShape.PIXEL_SQUARE,
      gravityFactor: 0.22,
      drag: 3.0,
      expandRate: 0,
    });
  }
  trimToCap(out);
}

export function emitShieldBlock(cx: number, cy: number, out: Particle[]): void {
  emitSwatterImpact(cx, cy, 0xff00e5ff, 16, true, out);
}

export function emitSimpleBurst(
  cx: number,
  cy: number,
  colorArgb: number,
  count: number,
  out: Particle[]
): void {
  for (let i = 0; i < count; i++) {
    const angle = (i / Math.max(1, count)) * 6.283;
    const speed = 80 + Math.random() * 140;
    out.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 90,
      colorArgb,
      size: 5,
      life: 0.55,
      maxLife: 0.55,
      shape: ParticleShape.PIXEL_SQUARE,
      gravityFactor: 1.0,
      drag: 0,
      expandRate: 0,
    });
  }
  trimToCap(out);
}
